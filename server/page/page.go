// Package page serves the built web client and the headers that confine it.
package page

import (
	"io/fs"
	"net/http"
	"regexp"
	"strings"
	"time"
)

const contentSecurityPolicy = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; font-src 'self'; " +
	"img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; worker-src 'self'; " +
	"base-uri 'none'; form-action 'none'; frame-ancestors 'none'"

var (
	hashed    = regexp.MustCompile(`-[A-Za-z0-9_-]{8}\.[a-z0-9]+$`)
	webOrigin = regexp.MustCompile(`^https?://[A-Za-z0-9.:\[\]-]+$`)
)

const previewImage = "/assets/og.png"

// Handler serves the client's files and, for every other path, the page itself, never cached.
// Search engines are told about the first of origins, and to index only the home and privacy pages.
func Handler(files fs.FS, origins []string) (http.Handler, error) {
	sub, err := fs.Sub(files, "assets")
	if err != nil {
		return nil, err
	}
	assets := http.StripPrefix("/assets/", http.FileServerFS(sub))
	origin := publicOrigin(origins)
	robots, sitemap := searchFiles(origin)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Content-Security-Policy", contentSecurityPolicy)
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("Cross-Origin-Opener-Policy", "same-origin")
		h.Set("Cross-Origin-Resource-Policy", "same-origin")
		if r.URL.Path == previewImage {
			h.Set("Cross-Origin-Resource-Policy", "cross-origin")
		}
		if strings.HasPrefix(r.URL.Path, "/assets/") {
			if hashed.MatchString(r.URL.Path) {
				h.Set("Cache-Control", "public, max-age=31536000, immutable")
			} else {
				h.Set("Cache-Control", "public, max-age=3600")
			}
			assets.ServeHTTP(w, r)
			return
		}
		if strings.HasPrefix(r.URL.Path, "/.well-known/") {
			http.NotFound(w, r)
			return
		}
		switch r.URL.Path {
		case "/robots.txt":
			serveText(w, r, "text/plain; charset=utf-8", robots)
			return
		case "/sitemap.xml":
			if sitemap == "" {
				http.NotFound(w, r)
				return
			}
			serveText(w, r, "application/xml; charset=utf-8", sitemap)
			return
		case "/llms.txt":
			h.Set("Cache-Control", "public, max-age=3600")
			http.ServeFileFS(w, r, files, "llms.txt")
			return
		case "/", "/privacy":
			if origin != "" {
				h.Set("Link", "<"+origin+r.URL.Path+`>; rel="canonical"`)
			}
		default:
			h.Set("X-Robots-Tag", "noindex")
		}
		h.Set("Cache-Control", "no-store")
		http.ServeFileFS(w, r, files, "index.html")
	}), nil
}

func publicOrigin(origins []string) string {
	if len(origins) == 0 {
		return ""
	}
	origin := strings.TrimSuffix(strings.TrimSpace(origins[0]), "/")
	if !webOrigin.MatchString(origin) {
		return ""
	}
	return origin
}

func searchFiles(origin string) (robots, sitemap string) {
	robots = "User-agent: *\nDisallow: /api/\n"
	if origin == "" {
		return robots, ""
	}
	robots += "Sitemap: " + origin + "/sitemap.xml\n"
	sitemap = `<?xml version="1.0" encoding="UTF-8"?>` + "\n" +
		`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` + "\n" +
		"<url><loc>" + origin + "/</loc></url>\n" +
		"<url><loc>" + origin + "/privacy</loc></url>\n" +
		"</urlset>\n"
	return robots, sitemap
}

func serveText(w http.ResponseWriter, r *http.Request, contentType, body string) {
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "public, max-age=3600")
	http.ServeContent(w, r, "", time.Time{}, strings.NewReader(body))
}
