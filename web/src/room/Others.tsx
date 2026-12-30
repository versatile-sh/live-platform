import type { ReactNode } from "react";

import { useT } from "../i18n/I18nProvider";
import { Icon } from "../ui/icons";

type OthersProps = {
  hidden: boolean;
  count: number;
  onToggle(): void;
  children: ReactNode;
};

/** The strip of everyone beside the one in front: open, a handle on its inner edge folds it; folded, it is a thin rail with an arrow and how many are there, which opens it again. */
export function Others({ hidden, count, onToggle, children }: OthersProps) {
  const t = useT();
  const label = t(hidden ? "stage.showOthers" : "stage.hideOthers", { count });
  const toggle = { type: "button" as const, "aria-expanded": !hidden, "aria-controls": "stage-others", "aria-keyshortcuts": "Control+Alt+O", title: `${label} (Ctrl+Alt+O)`, onClick: onToggle };
  const fade = "absolute transition-opacity duration-(--open) ease-glide motion-reduce:transition-none";
  return (
    <div className={`relative flex min-h-0 min-w-0 shrink-0 transition-[width,height] duration-(--aside) ease-glide motion-reduce:transition-none ${hidden ? "max-lg:h-9 lg:w-9" : "max-lg:h-28 lg:w-52"}`}>
      {hidden ? null : (
        <button
          {...toggle}
          className={`k-button absolute z-(--layer-raise) min-h-0 p-0 max-lg:-top-2.5 max-lg:left-1/2 max-lg:h-5 max-lg:w-14 max-lg:-translate-x-1/2 lg:top-1/2 lg:-left-2.5 lg:h-14 lg:w-5 lg:-translate-y-1/2`}
        >
          <span className="sr-only">{label}</span>
          <Icon name="chevron" className="size-4 max-lg:rotate-90" />
        </button>
      )}
      <div className="relative min-h-0 min-w-0 flex-1 overflow-clip [overflow-clip-margin:0.75rem]">
        <ul
          id="stage-others"
          aria-label={t("stage.others")}
          aria-hidden={hidden}
          inert={hidden}
          className={`no-scrollbar -inset-2 flex gap-3 overflow-auto p-2 max-lg:top-auto max-lg:h-32 max-lg:[&>li]:h-full max-lg:[&>li]:w-auto lg:left-auto lg:w-56 lg:flex-col ${fade} ${hidden ? "opacity-0" : "opacity-100"}`}
        >
          {children}
        </ul>
        <button
          {...toggle}
          inert={!hidden}
          aria-hidden={!hidden}
          className={`k-button inset-0 min-h-0 gap-1.5 p-0 lg:flex-col ${fade} ${hidden ? "opacity-100 delay-(--hover)" : "opacity-0"}`}
        >
          <span className="sr-only">{label}</span>
          <Icon name="chevron" className="size-4 rotate-180 max-lg:rotate-90" />
          <span aria-hidden="true" className="font-mono text-meta font-semibold">
            {count}
          </span>
        </button>
      </div>
    </div>
  );
}
