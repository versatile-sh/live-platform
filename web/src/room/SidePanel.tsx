import type { ReactNode } from "react";

import { useT } from "../i18n/I18nProvider";
import { Icon } from "../ui/icons";
import { ICON_BUTTON, SURFACE } from "../ui/styles";

/** What the panel beside the stage can hold. */
export type Side = "chat" | "people" | "settings";

/** The panel beside the stage on a wide screen. It stays on `shown` while it slides shut. */
export function SidePanel({ shown, open, onClose, children }: { shown: Side; open: boolean; onClose(): void; children: ReactNode }) {
  const t = useT();
  return (
    <aside
      aria-label={t(`side.${shown}`)}
      inert={!open}
      className={`relative z-(--layer-raise) flex shrink-0 justify-end overflow-clip [overflow-clip-margin:0.75rem] transition-[width,opacity,margin] duration-(--aside) ease-glide ${open ? "w-(--side-panel) opacity-100" : "-ml-3 w-0 opacity-0"}`}
    >
      <div className={`${SURFACE} flex w-(--side-panel) shrink-0 flex-col overflow-hidden`}>
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line pr-2 pl-4">
          <h2 key={shown} className="swap-in m-0 font-title text-lead font-light">
            {t(`side.${shown}`)}
          </h2>
          <button type="button" aria-label={t("side.close")} className={ICON_BUTTON} onClick={onClose}>
            <Icon name="minimize" className="size-4" />
          </button>
        </div>
        <div key={shown} className={`flex min-h-0 flex-1 flex-col ${shown === "chat" ? "swap-from-right" : "swap-from-left"}`}>
          {children}
        </div>
      </div>
    </aside>
  );
}
