import { flushSync } from "react-dom";

/** The ways one screen gives place to another: words changing where they stand, a step back to where one came from, and a step forward. */
export type Motion = "words" | "back" | "forward";

type Point = { x: number; y: number };

type TransitionPage = Document & { startViewTransition?: (update: () => void) => { ready: Promise<unknown>; finished: Promise<unknown> } };

/** Applies a change to the screen as one movement of the kind named, where the browser can; elsewhere the change is simply made. */
export function withMotion(kind: Motion, update: () => void): void {
  const page = document as TransitionPage;
  if (!page.startViewTransition) {
    update();
    return;
  }
  const root = document.documentElement;
  root.dataset.motion = kind;
  const clear = () => {
    if (root.dataset.motion === kind) delete root.dataset.motion;
  };
  page.startViewTransition(() => flushSync(update)).finished.then(clear, clear);
}

/** The iris as circles in shares of the screen: Chromium draws the snapshot of a view transition without the page zoom, so pixels would put it off the point on a zoomed page. */
export function irisFrames(at: Point, view: { width: number; height: number }): [string, string] {
  const center = `${(at.x / view.width) * 100}% ${(at.y / view.height) * 100}%`;
  const reach = Math.hypot(Math.max(at.x, view.width - at.x), Math.max(at.y, view.height - at.y)) / (Math.hypot(view.width, view.height) / Math.SQRT2);
  return [`circle(0% at ${center})`, `circle(${reach * 100}% at ${center})`];
}

function turn(): void {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    return;
  }
  dispatchEvent(new Event("storage"));
}

/** Turns the page to its other theme, which opens as a circle from the point given, or from the middle of the window, until it covers everything. */
export function turnTheme(at: Point = { x: innerWidth / 2, y: innerHeight / 2 }): void {
  const page = document as TransitionPage;
  const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!page.startViewTransition || still) {
    turn();
    return;
  }
  const root = document.documentElement;
  root.dataset.turning = "";
  const clear = () => delete root.dataset.turning;
  const clipPath = irisFrames(at, { width: innerWidth, height: innerHeight });
  const passage = page.startViewTransition(turn);
  passage.ready.then(
    () => root.animate({ clipPath }, { duration: 650, easing: "cubic-bezier(0.65, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }),
    () => undefined,
  );
  passage.finished.then(clear, clear);
}
