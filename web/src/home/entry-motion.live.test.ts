import { existsSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

const BROWSERS = [process.env.CHROME_BIN, "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"];

const ROOMS = [
  { slug: "first", exists: true, private: false, country: "BR", count: 3, capacity: 10 },
  { slug: "second", exists: true, private: false, country: "FR", count: 1, capacity: 10 },
];

const EASINGS = {
  glide: "cubic-bezier(0.65, 0, 0.2, 1)",
  settle: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  iris: "cubic-bezier(0.45, 0, 0.15, 1)",
  pop: "cubic-bezier(0.2, 1.4, 0.4, 1)",
};

type Step = { name: string; act(page: Page, base: string): Promise<unknown>; moves: string[] };

const link = (page: Page, href: string) => page.locator(`a[href="${href}"]:visible`).last();
const theme = (page: Page) => page.getByRole("switch", { name: "Dark theme" });
const more = (page: Page) => page.locator("form button[aria-expanded]").first();

const STEPS: Step[] = [
  {
    name: "the first load",
    act: async (page, base) => {
      await page.goto(base);
      await page.waitForTimeout(1500);
    },
    moves: [
      ".live-lime::before: scale 0 to 1, 950 ms after 100, iris",
      ".live-lime > div: opacity 0 to 1, 600 ms after 600, ease",
      ".live-home-link: translate 0px 16px to none, 700 ms after 150, settle",
      ".live-typed: opacity 0 to 1, 550 ms after 300, settle",
      ".live-typed: opacity 0 to 1, 550 ms after 550, settle",
      ".live-answer: scale 0.82 to none, 500 ms after 850, pop",
      ".live-social: opacity 0 to 1, 800 ms after 400, ease",
      ".live-place: translate 0px 16px to none, 700 ms after 600, settle",
      ".live-chat > li: translate 0px 16px to none, 700 ms after 1000, settle",
      ".live-chat > li: translate 0px 16px to none, 700 ms after 1360, settle",
      ".live-next: opacity 0 to 1, 800 ms after 1400, ease",
    ],
  },
  {
    name: "home to the open rooms",
    act: (page) => link(page, "/lobby").click(),
    moves: [
      ".live-belt: translate none to -25%, 700 ms, glide",
      ".live-lime: borderTopLeftRadius 0px to 28px, 700 ms, glide",
      ".live-lime: borderTopRightRadius 28px to 0px, 700 ms, glide",
      ".live-aside: translate none to -96px, 500 ms, glide",
      ".live-aside: opacity 1 to 0, 500 ms, glide",
      ".ride-in: translate 60% to none, 700 ms, glide",
      ".ride-in: opacity 0 to 1, 700 ms, glide",
    ],
  },
  {
    name: "the list to the map",
    act: (page) => page.getByText("Map", { exact: true }).first().click(),
    moves: [".live-lobby-views > div: translate none to calc(-100% - 32px), 500 ms, glide"],
  },
  {
    name: "the open rooms to a door",
    act: async (page) => {
      await page.getByText("List", { exact: true }).first().click();
      await page.waitForTimeout(700);
      await page.locator('a[href="/first"]').first().click();
    },
    moves: [
      ".live-belt: translate -25% to -50%, 700 ms, glide",
      ".live-aside: translate none to -96px, 500 ms, glide",
      ".ride-in: translate 60% to none, 700 ms, glide",
    ],
  },
  {
    name: "the door back to the open rooms",
    act: (page) => link(page, "/lobby").click(),
    moves: [
      ".live-belt: translate -50% to -25%, 700 ms, glide",
      ".live-panel: translate -96px to none, 500 ms, glide",
      ".slide-out-right: translate none to 96px, 500 ms, glide",
      ".slide-out-right: opacity 1 to 0, 500 ms, glide",
    ],
  },
  {
    name: "the open rooms back to home",
    act: (page) => link(page, "/").click(),
    moves: [
      ".live-belt: translate -25% to none, 700 ms, glide",
      ".slide-in-left: translate -96px to none, 600 ms, glide",
      ".slide-in-left: opacity 0 to 1, 600 ms, glide",
      ".slide-out-right: translate none to 96px, 500 ms, glide",
    ],
  },
  {
    name: "the options of a new room",
    act: (page) => more(page).click(),
    moves: [
      ".live-cover > div: translate 100% to 0px, 700 ms, glide",
      ".live-words: translate none to -100%, 700 ms, glide",
      ".live-more > .k-icon: rotate 270deg to 90deg, 700 ms, glide",
    ],
  },
  {
    name: "the options put away",
    act: (page) => more(page).click(),
    moves: [
      ".live-cover > div: translate 0px to 100%, 700 ms, glide",
      ".live-words: translate -100% to none, 700 ms, glide",
    ],
  },
  {
    name: "the other theme",
    act: (page) => theme(page).click(),
    moves: ["html::view-transition-new(root): clipPath, 650 ms, glide"],
  },
  {
    name: "the other language",
    act: async (page) => {
      await page.locator('button[lang="pt-BR"]').first().click();
      await page.waitForTimeout(700);
      await page.locator('button[lang="en"]').first().click();
    },
    moves: [
      "html::view-transition-old(root): opacity 1 to 0, 280 ms, ease-in",
      "html::view-transition-new(root): opacity 0 to 1, 420 ms, settle",
    ],
  },
  {
    name: "a door into its room",
    act: async (page, base) => {
      await page.goto(`${base}moving`);
      await page.waitForFunction(() => !document.documentElement.hasAttribute("data-enter"));
      await page.getByLabel("Your name").fill("Ana");
      await page.locator("button[type=submit]:visible").first().click();
      await page.getByRole("toolbar").waitFor();
    },
    moves: [
      "html::view-transition-old(root): translate none to -96px, 420 ms, glide",
      "html::view-transition-new(root): translate 96px to none, 550 ms, glide",
      ".page-forward: translate 40px to none, 500 ms, settle",
      "aside .swap-from-right: translate 64px to none, 550 ms, settle",
      "li[data-mode]: transform translateY(8px) scale(0.98) to none, 450 ms, settle",
    ],
  },
  {
    name: "the chat to the people",
    act: (page) => page.getByRole("group", { name: "Side panels" }).getByRole("button", { name: "People" }).click(),
    moves: [
      "aside .swap-from-left: translate -64px to none, 550 ms, settle",
      "aside h2: translate 0px 12px to none, 450 ms, settle",
    ],
  },
  {
    name: "a side panel put away",
    act: (page) => page.getByRole("button", { name: "Minimize the panel" }).click(),
    moves: ["aside: width 360px to 0px, 500 ms, glide", "aside: opacity 1 to 0, 500 ms, glide"],
  },
  {
    name: "a menu of the room",
    act: (page) => page.getByRole("button", { name: "More options" }).click(),
    moves: [".k-popup: translate 0px 12px to none, 450 ms, settle"],
  },
  {
    name: "a window of the room",
    act: (page) => page.getByRole("menuitem", { name: "Keyboard shortcuts" }).click(),
    moves: [".live-sheet: translate 0px 12px to none, 450 ms, settle", ".live-sheet: opacity 0 to 1, 450 ms, settle"],
  },
  {
    name: "the way out of the room",
    act: async (page) => {
      await page.keyboard.press("Escape");
      await page.getByRole("toolbar").getByRole("button", { name: "Leave" }).click();
    },
    moves: [
      "html::view-transition-old(root): translate none to 96px, 420 ms, glide",
      "html::view-transition-new(root): translate -96px to none, 550 ms, glide",
    ],
  },
];

const WATCHED = [...new Set(STEPS.flatMap((step) => step.moves.map((move) => move.slice(0, move.indexOf(": ")))))];

function watch({ watched, easings }: { watched: string[]; easings: Record<string, string> }) {
  const heard = new WeakSet<Animation>();
  const moves = new Set<string>();
  Object.assign(window, { __moves: moves });
  const named = (easing: string) => Object.keys(easings).find((name) => easings[name] === easing) ?? easing;
  const hear = (one: Animation) => {
    const effect = one.effect;
    if (heard.has(one) || !(effect instanceof KeyframeEffect) || !effect.target) return;
    heard.add(one);
    const { target, pseudoElement } = effect;
    const { duration, delay, easing } = effect.getTiming();
    const frames = effect.getKeyframes();
    const curve = named(one instanceof CSSAnimation ? (frames[0]?.easing ?? "") : (easing ?? ""));
    const lasts = `${Math.round(Number(duration))} ms${delay ? ` after ${Math.round(delay)}` : ""}, ${curve}`;
    const names = watched.filter((name) => {
      const [selector = "", pseudo] = name.split(/(?=::)/);
      return pseudo === (pseudoElement ?? undefined) && target.matches(selector);
    });
    const properties = new Set(frames.flatMap((frame) => Object.keys(frame)));
    for (const property of properties) {
      const values = frames.filter((frame) => property in frame).map((frame) => String(frame[property]));
      for (const name of names) {
        moves.add(`${name}: ${property}, ${lasts}`);
        moves.add(`${name}: ${property} ${values[0]} to ${values.at(-1)}, ${lasts}`);
      }
    }
  };
  const look = () => {
    document.getAnimations().forEach(hear);
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

const heard = (page: Page) => page.evaluate(() => [...(window as unknown as { __moves: Set<string> }).__moves]);
const forget = (page: Page) => page.evaluate(() => (window as unknown as { __moves?: Set<string> }).__moves?.clear());

let vite: ViteDevServer;
let browser: Browser;
let base: string;

async function open(options: Parameters<Browser["newPage"]>[0]): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: "en-US", ...options });
  page.setDefaultTimeout(30000);
  await page.route("**/api/lobby", (route) => route.fulfill({ json: { rooms: ROOMS } }));
  await page.addInitScript(watch, { watched: WATCHED, easings: EASINGS });
  return page;
}

beforeAll(async () => {
  const executablePath = BROWSERS.find((path) => path !== undefined && existsSync(path));
  if (executablePath === undefined) throw new Error("no Chromium found: set CHROME_BIN to a Chrome or Chromium binary");
  vite = await createServer({ server: { port: 0, host: "127.0.0.1" }, logLevel: "error" });
  await vite.listen();
  base = vite.resolvedUrls?.local[0] ?? "";
  browser = await chromium.launch({ executablePath });
  const first = await browser.newPage();
  await first.goto(base, { timeout: 60000 });
  await first.close();
}, 120000);

afterAll(async () => {
  await browser?.close();
  await vite?.close();
});

describe("the movement of the page", () => {
  const seen = new Map<string, string[]>();

  beforeAll(async () => {
    const page = await open({});
    for (const { name, act } of STEPS) {
      await forget(page);
      await act(page, base);
      await page.waitForTimeout(1200);
      seen.set(name, await heard(page));
    }
    await page.close();
  }, 180000);

  test.each(STEPS)("$name moves as far, as long and as softly as it was drawn", ({ name, moves }) => {
    expect(seen.get(name)).toEqual(expect.arrayContaining(moves));
  });

  test("on a phone the options cover the page while the words leave", async () => {
    const page = await open({ viewport: { width: 390, height: 844 } });
    await page.goto(base);
    await page.waitForFunction(() => !document.documentElement.hasAttribute("data-enter"));
    await more(page).click();
    await page.waitForTimeout(300);
    expect(await heard(page)).toEqual(
      expect.arrayContaining([".live-cover > div: translate 100% to 0px, 700 ms, glide", ".live-words: translate none to -100%, 700 ms, glide"]),
    );
    await page.close();
  });

  test.each([".live-social > .k-button", ".live-next", ".k-button[data-kind=main]"])("%s holds still under a pointer that trembles on its edge", async (selector) => {
    const page = await open({});
    await page.goto(base);
    await page.waitForFunction(() => !document.documentElement.hasAttribute("data-enter"));
    const control = page.locator(selector).first();
    const box = await control.boundingBox();
    if (!box) throw new Error(`${selector} is not on the page`);
    const turns = await control.evaluateHandle((element) => {
      const seen: string[] = [];
      for (const turn of ["pointerenter", "pointerleave"]) element.addEventListener(turn, () => seen.push(turn));
      return seen;
    });
    for (let tremble = 0; tremble < 10; tremble += 1) {
      await page.mouse.move(box.x + box.width / 2 + (tremble % 2), box.y + box.height - 1);
      await page.waitForTimeout(100);
    }
    expect(await turns.jsonValue()).toEqual(["pointerenter"]);
    await page.close();
  });

  test("pointing at things and pressing the clay starts no scene again", async () => {
    const page = await open({});
    await page.goto(base);
    await page.waitForFunction(() => !document.documentElement.hasAttribute("data-enter"));
    await page.waitForTimeout(1200);
    const started = await page.evaluateHandle(() => {
      const names: string[] = [];
      addEventListener("animationstart", (event) => names.push(event.animationName), true);
      return names;
    });
    for (const thing of await page.locator(".k-clay:visible, button:visible, a:visible").all()) await thing.hover({ force: true });
    for (let press = 0; press < 3; press += 1) await page.locator(".k-clay:visible").first().click({ force: true });
    await page.waitForTimeout(300);
    expect(await started.jsonValue()).toEqual([]);
    await page.close();
  });

  test("nothing moves for whoever asked for less motion", async () => {
    const page = await open({ reducedMotion: "reduce" });
    await page.goto(base);
    await page.waitForTimeout(600);
    await link(page, "/lobby").click();
    await page.waitForTimeout(300);
    await theme(page).click();
    await link(page, "/").click();
    await more(page).click();
    await page.waitForTimeout(300);
    expect((await heard(page)).filter((move) => !move.includes(" 1 ms"))).toEqual([]);
    await page.close();
  });
});
