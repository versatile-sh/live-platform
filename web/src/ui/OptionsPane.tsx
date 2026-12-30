import { createContext, use, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal, flushSync } from "react-dom";

import { Icon } from "../kit";
import { button } from "./styles";

/** Where a page keeps a form's options: whether they are shown, how to change that, and the element they are drawn into (none draws them in place). */
export type OptionsPlace = { open: boolean; onOpen(open: boolean): void; target: HTMLElement | null };

/** Gives the forms below a page the place for their options. */
export const OptionsPlaceContext = createContext<OptionsPlace | undefined>(undefined);

/** A form's options: their place, a way to show them that moves focus to their first field, and a way to hide them that moves it back to the toggle. */
export type OptionsPaneControl = OptionsPlace & { show(): void; hide(): void; toggle: RefObject<HTMLButtonElement | null>; panel: RefObject<HTMLDivElement | null> };

/** The options of one form, held by the page around it when the page offers a place, and by the form otherwise. */
export function useOptionsPane(): OptionsPaneControl {
  const place = use(OptionsPlaceContext);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const held = place ?? { open, onOpen: setOpen, target: null };
  return {
    ...held,
    toggle,
    panel,
    show() {
      flushSync(() => held.onOpen(true));
      panel.current?.querySelector("input")?.focus({ preventScroll: true });
    },
    hide() {
      flushSync(() => held.onOpen(false));
      toggle.current?.focus({ preventScroll: true });
    },
  };
}

type OptionsPaneProps = { control: OptionsPaneControl; label: string; back: string; footer?: ReactNode; children: ReactNode };

/** Options one click away: a quiet toggle, and a pane drawn in the page's place for it, beside the form or over it on a phone. Hidden, nothing in the pane can be reached; Escape hides it. */
export function OptionsPane({ control, label, back, footer, children }: OptionsPaneProps) {
  const id = useId();
  const pane = (
    <div
      ref={control.panel}
      id={id}
      role="region"
      aria-label={label}
      inert={!control.open}
      aria-hidden={control.open ? undefined : true}
      className="live-options"
      onKeyDown={(event) => {
        if (event.key === "Escape") control.hide();
      }}
    >
      <div>
        <button type="button" {...button({ variant: "quiet", size: "sm" }, "live-options-back")} onClick={control.hide}>
          <Icon name="arrow-left" />
          {back}
        </button>
        {children}
        {footer ? <div className="live-options-foot">{footer}</div> : null}
      </div>
    </div>
  );
  return (
    <>
      <button ref={control.toggle} type="button" aria-expanded={control.open} aria-controls={id} {...button({ variant: "quiet" }, "live-more")} onClick={control.open ? control.hide : control.show}>
        {label}
        <Icon name="caret-down" />
      </button>
      {control.target ? createPortal(pane, control.target) : pane}
    </>
  );
}
