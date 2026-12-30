/** Raised clay that holds something: a panel, a tile, a notice. */
export const SURFACE = "k-slab live-card";

/** Raised clay that floats over the page. */
export const FLOATING = `${SURFACE} live-floating`;

/** Clay pressed in: where something is written, or lies to be copied. */
export const WELL = "live-well";

/** A small chip of clay with a word or a drawing on it. Lit, it also wears `DOCK.on`. */
export const TAG = "live-tag";

/** Quiet underlined text link. */
export const QUIET_LINK = "cursor-pointer underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg hover:decoration-fg";

type ButtonOptions = { variant?: "main" | "plain" | "quiet"; size?: "sm" | "md" | "lg" };

/** Attributes that draw a link or a button as the kit's button; `className` is added to them. */
export function button({ variant = "plain", size = "md" }: ButtonOptions = {}, className = "") {
  return {
    className: className === "" ? "k-button" : `k-button ${className}`,
    "data-kind": variant === "plain" ? undefined : variant,
    "data-size": size === "sm" ? "small" : size === "lg" ? "large" : undefined,
  } as const;
}

/** Visible keyboard focus for a control drawn without a skin of its own. */
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg";


/** Class string of a button that is only an icon. Everything with words is a `button()`. */
export const ICON_BUTTON = "k-round live-icon";

/** Class string of a small choice that stays pressed (`aria-pressed` or `aria-checked`). */
export const CHIP = "k-button live-chip";

/** The controls of the call: a dock toggle is `round`, or a `split` box holding its `main` button and a `caret` for its options; either may wear `on`. The toggles at the top are `top`, and stay pressed in while what they show is `open`. */
export const DOCK = {
  round: "k-round live-dock",
  split: "k-slab live-split",
  main: "live-split-main",
  caret: "live-split-caret",
  on: "live-on",
  off: "",
  leave: "k-round live-dock live-leave",
  top: "k-round",
  topLabeled: "k-button max-sm:w-11 max-sm:px-0",
  quiet: "",
  open: "live-held",
} as const;

/** The icon button that sends or confirms: the dark clay. */
export const ICON_BUTTON_SOLID = "k-round live-icon live-solid";

/** A colour to pick: a round swatch ringed when chosen (`aria-checked`). */
export const SWATCH = "live-face size-7 outline-2 outline-offset-2 outline-transparent transition-[scale,outline-color] duration-(--hover) hover:scale-110 aria-checked:outline-fg";
