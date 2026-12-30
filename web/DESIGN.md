# Design system: live

The web client stands on the shared UI kit of the Versatile sites (`src/kit`, a delivered copy checked by `node src/kit/verify.mjs`). Colours, type, corners and parts are the kit's. The layout and the movement are this product's own. Code is the source: the kit's tokens, `src/styles.css` and `src/ui/`.

## North star

One page that moves like a conveyor. The left half says what the product is and stays; the right half is where things happen, and each step pushes everything one stop to the left.

| Stop | Left | Right |
|---|---|---|
| Home | the pitch on lime | the form on the page's ground |
| Open rooms | the pitch on the page's ground | the rooms on lime |
| Doorway | the pitch on lime | a room's questions on the page's ground |
| More options (from the home or a doorway) | the options on a card, the logo kept | the form, unmoved |

More options changes only the left half: the title and the chat leave to the left and the options come in from the middle, past a hairline. The form, its toggle (a second click closes), the link row and the link at the foot stay where they are. On a phone there are no halves, so the options cover the whole page with a Back at the top and the form's own button at the foot.

A page with little on it never scrolls. From 64rem wide the halves stand side by side and nothing scrolls at a height of 768 or more. Below 64rem the pitch and the panel stack, and the page is the only thing that scrolls. Options belong in a pane that slides in, never in a section that makes the page longer.

What stands on lime takes its colours from one scope in `src/styles.css` that names the kit's tokens again (`--fg`, `--line`, `--accent`…); everything made of clay keeps its own, on lime and off it.

## Movement

The movement is part of the layout. A new look may change colours and shapes, never these.

| What | Moves | How long |
|---|---|---|
| The conveyor, its corners and the colour of both halves | a quarter of its width a stop | 0.7s glide |
| What arrives on the right | from 60% of its width | 0.7s glide |
| What is pushed aside | 6rem to the left, fading | 0.5s glide, back in 0.6s |
| What goes back where it came from | 6rem to the right, fading | 0.5s glide |
| More options, the words it replaces and its arrow | the whole width, half a turn | 0.7s glide |
| Into a room, out of it | 6rem forward or back, as one page | out 0.42s, in 0.55s, glide |
| Words, the board and the tile in front changing | fade | out 0.28s, in 0.42s |
| Theme | the other theme opens as a circle from the pointer | 0.65s glide |
| Tiles, notices, chat lines (`arrive`) | 8px up, from 0.98 | 0.45s settle |
| Menus, windows, titles (`swap-in`) | 0.75rem up | 0.45s settle |
| The inside of a side panel (`swap-from-right`, `swap-from-left`) | 4rem | 0.55s settle |
| Side panels, the strip of tiles, settings that open | their width or height | 0.5s glide |
| A control pointed at, pressed | 2px up, squashed, by the kit's spring | 0.5s back, 0.08s in |
| First load | the lime opens as a circle, the title writes itself, the chat arrives line by line | over in 2.4s |

`--glide` is for things that travel, `--settle` for things that arrive, `--plain` for colours. Pointing, focusing or pressing never starts a scene again and never blinks: a control that rises keeps its place under the pointer. Reduced motion turns all of it off. The first load holds nothing back: the page is whole and can be used from the first frame, and nothing shifts.

## Clay

One piece a place, and it says what the place is: the camera at the foot of the pitch, the microphone or the key at a room's door, the unplugged cable when a call has ended or the camera is missing, the binoculars where nobody is, the envelope in an empty chat, the chain when a link is copied, the magnifier when a search finds nothing, the padlock on the privacy page. A piece stands in room that is already there and never moves what is beside it.

Every control and every surface is clay too, out of the kit's tokens: raised (`--slab` for what is pressed, `--sheet` for what holds something, with `--up`), pressed in (`--dip` with `--down`, for what is written or copied and for a toggle held down), lit (`--pigment`, for what is on or mine) or dark (`--block`, for what sends). The site never paints over a part of the kit; its own parts wear the kit's class first and add only size. Clay is never cut: whatever clips it leaves 4px at its sides and 7px at its foot for the shadow.

## Tokens

The site adds three fixed colours for surfaces over video (`--color-stage`, `--color-stage-raised`, `--color-on-stage`), the fixed pair for what stands on lime (`--ink`, `--paper`) and the Leave red (`--leave`, with white, the same in both themes). The accent is the kit's lime, used as a mark or a fill, never as text on white (`accent-ink` for that). Dark theme is the class `dark` on the document; the choice is stored under `theme` (`public/assets/theme.js` moves an old `live.theme` choice over before the first paint).

## Parts

| Need | Use |
|---|---|
| Button with words | `button({ variant: "main" \| "plain" \| "quiet", size })` from `ui/styles.ts`, or the kit's `Button` |
| Icon alone | `ICON_BUTTON`, `ICON_BUTTON_SOLID` for what sends, or the kit's `RoundButton` |
| A panel, a tile, a notice, a row | `SURFACE`; `FLOATING` when it floats over the page |
| A link or a code to copy | `WELL` |
| A name or a count on a picture or a button | `TAG` |
| Small choice that stays pressed | `CHIP` |
| Call controls | `DOCK.*`: round, or a button with a caret for devices; on is lime, off shows a crossed icon, `open` is pressed in |
| Two or three choices | the kit's `Segmented` |
| On or off | the kit's `Switch` |
| Modal window | `ui/Sheet` (the kit's `Dialog`) |
| Links, theme and language of the front page | `ui/Social` |
| Page header, for the privacy page and an address with no page | `ui/SiteHead`; the footer (`site/SiteFoot`) stands under the privacy page only |
| Options behind a toggle | `ui/OptionsPane`, drawn into the place the page offers |
| A place with nothing in it yet | `ui/Empty` |

The room's icons are in `ui/icons.tsx` until the kit carries them.

## Rules

- One main button per view. Every button has a drawing or an arrow.
- Fixed boxes: a control keeps its size when its state changes.
- Trouble is said in words, never by colour alone.
- No inline `<style>` or remote file: the server's content security policy refuses them. Scripts are same-origin files.
- Nothing wider than the screen from 360 to 1920 wide.

## Guards

`npm run test:live` opens the pages in headless Chromium (`CHROME_BIN` when it is not at `/usr/bin/chromium`):

| Guard | What it holds |
|---|---|
| `home/entry-layout.live.test.ts` | nothing overlaps, no clay is cut, no page with little on it scrolls, the main button can be reached, at eight sizes |
| `home/entry-motion.live.test.ts` | the distance, time and easing of the movements above, no blink on an edge, no scene started again, and stillness under reduced motion |
| `home/entry-contrast.live.test.ts` | the contrast of every word in both themes |

## Known gaps

- The whiteboard (Excalidraw) asks a remote host for some fonts and the content security policy refuses them.
- The kit's Menu has no checkbox items, so the room keeps its own menu. The volume on a tile and the colour of the look are plain ranges in their own small places.
- A room's door still scrolls inside its half in a window under 768 high, and as a page on a phone.
