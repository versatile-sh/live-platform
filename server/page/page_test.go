package page

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"testing/fstest"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestHandler(t *testing.T) {
	h, err := Handler(fstest.MapFS{
		"index.html":             {Data: []byte("<!doctype html>page")},
		"assets/app-Ab3dE_9z.js": {Data: []byte("console.log(1)")},
		"assets/og.png":          {Data: []byte("png")},
		"secret.txt":             {Data: []byte("not served by name")},
	}, nil)
	require.NoError(t, err)
	cases := []struct {
		path, body, cache string
		status            int
	}{
		{"/", "<!doctype html>page", "no-store", 200},
		{"/bk", "<!doctype html>page", "no-store", 200},
		{"/a/b/c", "<!doctype html>page", "no-store", 200},
		{"/secret.txt", "<!doctype html>page", "no-store", 200},
		{"/assets/app-Ab3dE_9z.js", "console.log(1)", "public, max-age=31536000, immutable", 200},
		{"/assets/og.png", "png", "public, max-age=3600", 200},
		{"/assets/missing.js", "404 page not found\n", "", 404},
		{"/.well-known/ai-catalog.json", "404 page not found\n", "", 404},
		{"/assets/../secret.txt", "404 page not found\n", "", 404},
	}
	for _, c := range cases {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, c.path, nil))
		assert.Equal(t, c.status, rec.Code, c.path)
		assert.Equal(t, c.body, rec.Body.String(), c.path)
		assert.Equal(t, c.cache, rec.Header().Get("Cache-Control"), c.path)
		assert.Contains(t, rec.Header().Get("Content-Security-Policy"), "default-src 'none'", c.path)
		assert.Equal(t, "nosniff", rec.Header().Get("X-Content-Type-Options"), c.path)
	}
}

func TestLayered(t *testing.T) {
	under := fstest.MapFS{"index.html": {Data: []byte("old page")}, "assets/app-Ab3dE_9z.js": {Data: []byte("old script")}}
	over := fstest.MapFS{"index.html": {Data: []byte("new page")}, "assets/app-Zz9yX8wV.js": {Data: []byte("new script")}}
	h, err := Handler(Layered(over, under), nil)
	require.NoError(t, err)
	for path, want := range map[string]string{"/": "new page", "/assets/app-Zz9yX8wV.js": "new script", "/assets/app-Ab3dE_9z.js": "old script"} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		assert.Equal(t, want, rec.Body.String(), path)
	}
	empty, err := Handler(Layered(fstest.MapFS{}, under), nil)
	require.NoError(t, err)
	rec := httptest.NewRecorder()
	empty.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	assert.Equal(t, "old page", rec.Body.String(), "with nothing laid over, the built-in client is served")
}

func get(t *testing.T, files fstest.MapFS, origins []string, path string) *httptest.ResponseRecorder {
	t.Helper()
	h, err := Handler(files, origins)
	require.NoError(t, err)
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
	return rec
}

func TestSearchFiles(t *testing.T) {
	files := fstest.MapFS{"index.html": {Data: []byte("page")}, "llms.txt": {Data: []byte("# live\n")}}
	origins := []string{"https://live.example/", "https://other.example"}
	cases := []struct{ path, kind, body string }{
		{"/robots.txt", "text/plain; charset=utf-8", "User-agent: *\nDisallow: /api/\nSitemap: https://live.example/sitemap.xml\n"},
		{"/sitemap.xml", "application/xml; charset=utf-8", `<?xml version="1.0" encoding="UTF-8"?>` + "\n" +
			`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` + "\n" +
			"<url><loc>https://live.example/</loc></url>\n<url><loc>https://live.example/privacy</loc></url>\n</urlset>\n"},
		{"/llms.txt", "text/plain; charset=utf-8", "# live\n"},
	}
	for _, c := range cases {
		rec := get(t, files, origins, c.path)
		assert.Equal(t, http.StatusOK, rec.Code, c.path)
		assert.Equal(t, c.kind, rec.Header().Get("Content-Type"), c.path)
		assert.Equal(t, c.body, rec.Body.String(), c.path)
		assert.Equal(t, "public, max-age=3600", rec.Header().Get("Cache-Control"), c.path)
		assert.Equal(t, "nosniff", rec.Header().Get("X-Content-Type-Options"), c.path)
		assert.Contains(t, rec.Header().Get("Content-Security-Policy"), "default-src 'none'", c.path)
	}
}

func TestSearchFilesWithoutAPublicOrigin(t *testing.T) {
	files := fstest.MapFS{"index.html": {Data: []byte("page")}}
	for name, origins := range map[string][]string{"unset": nil, "empty": {""}, "no scheme": {"live.example"}, "a pattern": {"https://*.example"}, "markup": {"https://a<b>"}} {
		robots := get(t, files, origins, "/robots.txt")
		assert.Equal(t, "User-agent: *\nDisallow: /api/\n", robots.Body.String(), name)
		assert.Equal(t, http.StatusNotFound, get(t, files, origins, "/sitemap.xml").Code, name)
		assert.Empty(t, get(t, files, origins, "/").Header().Get("Link"), name)
	}
}

func TestAClientWithoutLLMSFileAnswersNotFound(t *testing.T) {
	rec := get(t, fstest.MapFS{"index.html": {Data: []byte("page")}}, nil, "/llms.txt")
	assert.Equal(t, http.StatusNotFound, rec.Code)
	assert.Equal(t, "404 page not found\n", rec.Body.String())
	assert.Empty(t, rec.Header().Get("Cache-Control"))
}

func TestPagesSayWhatMayBeIndexed(t *testing.T) {
	files := fstest.MapFS{"index.html": {Data: []byte("page")}}
	cases := []struct{ path, link, robots string }{
		{"/", `<https://live.example/>; rel="canonical"`, ""},
		{"/?from=x", `<https://live.example/>; rel="canonical"`, ""},
		{"/privacy", `<https://live.example/privacy>; rel="canonical"`, ""},
		{"/lobby", "", "noindex"},
		{"/some-room", "", "noindex"},
		{"/a/b", "", "noindex"},
		{"/privacy/", "", "noindex"},
	}
	for _, c := range cases {
		rec := get(t, files, []string{"https://live.example"}, c.path)
		assert.Equal(t, "page", rec.Body.String(), c.path)
		assert.Equal(t, "no-store", rec.Header().Get("Cache-Control"), c.path)
		assert.Equal(t, c.link, rec.Header().Get("Link"), c.path)
		assert.Equal(t, c.robots, rec.Header().Get("X-Robots-Tag"), c.path)
	}
}
