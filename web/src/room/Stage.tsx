import type { ReactNode } from "react";

import { fitStage, rowWidth } from "../domain/stage-fit";
import { useT } from "../i18n/I18nProvider";
import { vars } from "../kit";
import { clay } from "../kit/clay-pieces";
import { Empty } from "../ui/Empty";
import { useBox } from "../ui/useBox";
import { Others } from "./Others";
import type { StageMode } from "./StageFrame";

/** One thing the stage can show: a person, a shared screen or the whiteboard. */
export type Frame = { key: string; render(mode: StageMode): ReactNode };

type StageProps = {
  frames: readonly Frame[];
  front: Frame | undefined;
  /** What stands beside me while I am the only one here. */
  invite: ReactNode;
  othersHidden: boolean;
  onToggleOthers(): void;
};

/** The frames of a call: one in front with the others in a strip, or all of them in a grid that fills the room there is. */
export function Stage({ frames, front, invite, othersHidden, onToggleOthers }: StageProps) {
  const t = useT();
  const [box, measure] = useBox();
  if (frames.length === 0) return <Empty piece={clay.binoculars}>{t("visibility.none")}</Empty>;
  if (front) {
    return (
      <div className="swap-in flex size-full min-h-0 gap-3 overflow-clip [overflow-clip-margin:0.75rem] max-lg:flex-col">
        <ul className="flex min-h-0 min-w-0 flex-1">{front.render("front")}</ul>
        {frames.length > 1 ? (
          <Others hidden={othersHidden} count={frames.length - 1} onToggle={onToggleOthers}>
            {frames.filter((frame) => frame !== front).map((frame) => frame.render("strip"))}
          </Others>
        ) : null}
      </div>
    );
  }
  const fit = box && fitStage(box, frames.length + (invite ? 1 : 0));
  return (
    <div ref={measure} className="no-scrollbar absolute -inset-x-2 -top-1 -bottom-2 flex overflow-x-hidden overflow-y-auto px-2 pt-1 pb-2">
      <ul
        className={`m-auto gap-3 ${fit ? "flex flex-wrap justify-center *:h-(--tile-height) *:w-(--tile-width) *:shrink-0" : "grid w-full grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]"}`}
        style={fit ? vars({ width: `${rowWidth(fit)}px`, "--tile-width": `${fit.tile.width}px`, "--tile-height": `${fit.tile.height}px` }) : undefined}
      >
        {frames.map((frame) => frame.render("grid"))}
        {invite}
      </ul>
    </div>
  );
}
