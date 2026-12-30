import { useRef, useState } from "react";

import { useT } from "../i18n/I18nProvider";
import { Icon, type IconName } from "../ui/icons";
import { Keys } from "../ui/Keys";
import { Scrim } from "../ui/Scrim";
import { DOCK } from "../ui/styles";

/** One thing the room's menu offers: its words, its icon, the keys that do the same, whether it is on, and what it does. */
export type MoreItem = { id: string; label: string; icon: IconName; keys?: string; checked?: boolean; run(): void };

function focusFirst(menu: HTMLUListElement | null) {
  menu?.querySelector<HTMLButtonElement>("button")?.focus();
}

/** Everything a call needs now and then, behind one round button: groups of things split by a line. It closes on a choice, a click outside or Escape. */
export function MoreMenu({ groups }: { groups: readonly (readonly MoreItem[])[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="relative">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("more.label")}
        title={t("more.label")}
        className={`${DOCK.top} ${open ? DOCK.open : DOCK.quiet}`}
        onClick={() => setOpen(!open)}
      >
        <Icon name="more" className="size-6 [stroke-width:3.2]" />
      </button>
      {open ? (
        <>
          <Scrim label={t("menu.close")} onClick={() => setOpen(false)} />
          <ul
            ref={focusFirst}
            role="menu"
            aria-label={t("more.label")}
            className="k-popup swap-in absolute top-[calc(100%+0.5rem)] right-0 z-(--layer-pop) flex w-72 flex-col text-start"
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              setOpen(false);
              trigger.current?.focus();
            }}
          >
            {groups.flatMap((group, index) => [
              ...(index > 0 ? [<li key={`line-${index}`} role="separator" className="my-1.5 h-px bg-line" />] : []),
              ...group.map((item) => (
                <li key={item.id} role="none">
                  <button
                    type="button"
                    role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
                    aria-checked={item.checked}
                    className="k-popup-item"
                    onClick={() => {
                      setOpen(false);
                      item.run();
                    }}
                  >
                    <Icon name={item.icon} className="size-4 shrink-0 text-muted" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.checked ? <span aria-hidden="true" className="size-2 rounded-full bg-accent" /> : null}
                    {item.keys ? <Keys>{item.keys}</Keys> : null}
                  </button>
                </li>
              )),
            ])}
          </ul>
        </>
      ) : null}
    </div>
  );
}
