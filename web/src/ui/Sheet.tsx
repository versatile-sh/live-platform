import { useState, type ReactNode } from "react";

import { cx } from "../kit";
import { Dialog } from "../kit/popups";

/**
 * The one modal window: the kit's dialog, filling the screen on a phone. It closes on its button, Escape or a click outside, and gives focus back to what opened it.
 * A `bare` sheet leaves padding and scrolling to its content, for a panel that brings its own.
 */
export function Sheet({ title, closeLabel, onClose, children, wide = false, bare = false, className }: { title: string; closeLabel: string; onClose(): void; children: ReactNode; wide?: boolean; bare?: boolean; className?: string }) {
  const [opener] = useState(() => document.activeElement);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (open) return;
        onClose();
        if (opener instanceof HTMLElement) setTimeout(() => opener.focus());
      }}
      title={title}
      close={closeLabel}
      className={cx("live-sheet", wide && "live-sheet-wide", bare && "live-sheet-bare", className)}
    >
      {children}
    </Dialog>
  );
}
