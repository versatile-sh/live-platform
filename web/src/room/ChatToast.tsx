import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useT } from "../i18n/I18nProvider";
import type { ChatLine } from "../session/session";
import { TAG, DOCK } from "../ui/styles";

/** How long a message stays in the balloon and how far apart two messages leave, in milliseconds. */
const MESSAGE_LIFE = 10_000;
const MESSAGE_GAP = 400;

/** One line of the balloon, in pixels; each message behind shows the golden ratio less of itself than the one in front. */
const LINE = 28;
const PHI = 1.618;
/** How much of the message `back` places behind the newest stays in view, and how high it sits, in pixels. */
const SHOWN = Array.from({ length: 9 }, (_, back) => (back === 0 ? LINE : LINE / PHI ** back));
const LIFT = SHOWN.map((_, back) => SHOWN.slice(1, back + 1).reduce((sum, shown) => sum + shown, 0));

/** Marks the balloon settled a frame after it appears, so its lines animate only when they arrive later, not with the balloon itself. */
function settle(balloon: HTMLDivElement | null) {
  if (balloon && balloon.dataset.settled === undefined) requestAnimationFrame(() => (balloon.dataset.settled = ""));
}

/** The messages I have not seen, stacked in a balloon that lets the oldest go in turn. `unseen` is empty while the chat is open. */
export function ChatToast({ unseen, onOpen }: { unseen: readonly ChatLine[]; onOpen(): void }) {
  const t = useT();
  const [closed, setClosed] = useState(0);
  const waiting = unseen.filter((line) => line.id > closed);
  const [kept, setKept] = useState(waiting.slice(-9));
  if (waiting.length > 0 && (kept.at(-1)?.id !== waiting.at(-1)?.id || kept.length !== Math.min(waiting.length, 9))) setKept(waiting.slice(-9));
  const leaving = waiting.length === 0 && kept.length > 0;
  const [holding, setHolding] = useState(false);
  const count = Math.min(kept.length, 8);
  const spread = holding && waiting.length > 2;
  const tall = spread ? count * LINE + (count - 1) * 6 : LIFT[Math.max(0, count - 1)]! + LINE;
  const [departing, setDeparting] = useState<readonly ChatLine[]>([]);
  const arrived = useRef(new Map<number, number>());
  const lastLeft = useRef(0);
  useEffect(function noteWhenEachArrived() {
    const now = Date.now();
    for (const line of waiting) if (!arrived.current.has(line.id)) arrived.current.set(line.id, now);
  });
  const oldest = waiting.slice(-8)[0];
  useEffect(
    function letTheOldestGo() {
      if (!oldest) return;
      const now = Date.now();
      const at = Math.max((arrived.current.get(oldest.id) ?? now) + MESSAGE_LIFE, lastLeft.current + MESSAGE_GAP);
      const timer = setTimeout(() => {
        lastLeft.current = Date.now();
        setDeparting((lines) => [...lines, oldest]);
        setClosed(oldest.id);
        setTimeout(() => setDeparting((lines) => lines.filter((line) => line.id !== oldest.id)), 300);
      }, Math.max(0, at - now));
      return () => clearTimeout(timer);
    },
    [oldest],
  );
  useEffect(
    function dropAfterTheExit() {
      if (!leaving) return;
      const timer = setTimeout(() => setKept([]), 200);
      return () => clearTimeout(timer);
    },
    [leaving],
  );
  const leavingRows = departing.filter((line) => !kept.some((row) => row.id === line.id));
  const rows = [...leavingRows, ...kept];
  if (kept.length === 0) return null;
  return (
    <div role="status" className="pointer-events-none absolute right-2 bottom-2 z-(--layer-raise) flex w-[min(22rem,calc(100%-1rem))]">
      <div ref={settle} data-leaving={leaving || undefined} onPointerEnter={() => setHolding(true)} onPointerLeave={() => setHolding(false)} onFocus={() => setHolding(true)} onBlur={() => setHolding(false)} className="chat-toast pointer-events-auto flex w-full min-w-0 p-2">
        <button type="button" title={t("chat.open")} className="chat-toast-lines relative min-w-0 flex-1 cursor-pointer overflow-clip text-left [overflow-clip-margin:0.5rem]" style={{ height: `${tall}px` }} onClick={onOpen}>
          {rows.map((line, index) => {
            const back = rows.length - 1 - index;
            const gone = back >= 8 || index < leavingRows.length;
            const place = Math.min(back, 8);
            const lift = spread ? Math.min(back, 7) * (LINE + 6) : LIFT[place]!;
            return (
              <span
                key={line.id}
                aria-hidden={gone || (!spread && back >= 2) || undefined}
                data-gone={gone || undefined}
                className="chat-row absolute bottom-0 left-0 flex h-7 w-full min-w-0 items-center gap-1.5 text-small"
                style={{ translate: `0 ${-lift}px`, scale: `${spread ? 1 : 1 - place * 0.035}`, zIndex: 20 - back, "--row-fade": `${spread ? (back > 0 && back === count - 1 ? 0.45 : 1) : 1 / PHI ** place}` } as CSSProperties}
              >
                <span className={`${TAG} max-w-28 shrink-0 truncate px-3 py-1 font-semibold opacity-(--row-fade)`} translate="no">{line.name}</span>
                <span className={`${TAG} ${DOCK.on} min-w-0 flex-1 truncate px-3 py-1 opacity-(--row-fade)`}>{line.text || t("chat.picture", { name: line.name })}</span>
              </span>
            );
          })}
        </button>
      </div>
    </div>
  );
}
