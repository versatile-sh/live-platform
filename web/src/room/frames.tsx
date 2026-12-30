import { lazy, Suspense } from "react";

import type { BoardSync } from "../board/board-sync";
import { useLocale, useT } from "../i18n/I18nProvider";
import { attach } from "../media/attach";
import { Icon } from "../ui/icons";
import { CHIP, ICON_BUTTON, SURFACE, TAG } from "../ui/styles";
import { useDark } from "../ui/useDark";
import { FrameTag } from "./FrameTag";
import { ScreenVolume, type Loudness } from "./ScreenVolume";
import { StageFrame, type StageMode } from "./StageFrame";

const Whiteboard = lazy(() => import("../board/Whiteboard"));
const BoardPreview = lazy(() => import("../board/BoardPreview"));

type BoardFrameProps = {
  mode: StageMode;
  sync: BoardSync;
  /** Who is showing the board, when it is not me. */
  presenter: string | undefined;
  mayDraw: boolean;
  /** The owner's lock on the board; none for anyone else. */
  lock: { locked: boolean; toggle(): void } | undefined;
  onFront(): void;
  onClose(): void;
};

/** The shared whiteboard on the stage: drawn on when in front, a small picture of it otherwise. */
export function BoardFrame({ mode, sync, presenter, mayDraw, lock, onFront, onClose }: BoardFrameProps) {
  const t = useT();
  const locale = useLocale();
  const dark = useDark();
  return (
    <StageFrame mode={mode} name={t("board.label")} onFront={onFront} clickable={mode !== "front"} data-board aria-label={t("board.label")} className={`${SURFACE} swap-in flex-col`}>
      {mode === "front" ? (
        <>
          <div className="flex h-11 w-full shrink-0 items-center justify-between gap-3 border-b border-line pr-2 pl-24">
            <h2 className="flex min-w-0 items-center gap-2 truncate text-small font-semibold">
              <span className="truncate">{presenter ? t("board.of", { name: presenter }) : t("board.label")}</span>
              {mayDraw ? null : <span className={`${TAG} shrink-0 px-2 py-0.5 font-mono text-meta font-normal`}>{t("board.viewOnly")}</span>}
            </h2>
            {lock ? (
              <button type="button" aria-pressed={lock.locked} className={`${CHIP} ml-auto`} onClick={lock.toggle}>
                {t("board.lock")}
              </button>
            ) : null}
            <button type="button" aria-label={t("board.close")} title={t("board.close")} className={ICON_BUTTON} onClick={onClose}>
              <Icon name="close" className="size-4" />
            </button>
          </div>
          <div className="min-h-0 w-full flex-1">
            <Suspense fallback={<p role="status" className="grid h-full place-items-center text-muted">{t("board.loading")}</p>}>
              <Whiteboard key={`${mayDraw ? "draw" : "view"}-${dark ? "dark" : "light"}`} light={!dark} sync={sync} langCode={locale === "pt-BR" ? "pt-BR" : "en"} readOnly={!mayDraw} />
            </Suspense>
          </div>
        </>
      ) : (
        <>
          <Icon name="board" className="size-10 text-accent-ink" />
          <Suspense fallback={null}>
            <BoardPreview sync={sync} />
          </Suspense>
          <FrameTag>{t("board.label")}</FrameTag>
        </>
      )}
    </StageFrame>
  );
}

type ScreenFrameProps = {
  mode: StageMode;
  name: string;
  stream: MediaStream | undefined;
  /** The volume of the screen's own sound; none when it has none. */
  volume?: { loudness: Loudness; onChange(loudness: Loudness): void } | undefined;
  onFront(): void;
  onFloat(video: HTMLVideoElement | null): void;
};

/** One shared screen on the stage, with its sound's volume when it brings sound. */
export function ScreenFrame({ mode, name, stream, volume, onFront, onFloat }: ScreenFrameProps) {
  return (
    <StageFrame mode={mode} name={name} onFront={onFront} onFloat={onFloat} className={`${SURFACE} bg-sunken`}>
      <video ref={attach(stream)} autoPlay muted playsInline className="absolute inset-0 -z-10 size-full object-contain" />
      {volume ? <ScreenVolume name={name} loudness={volume.loudness} onChange={volume.onChange} /> : null}
      <FrameTag>{name}</FrameTag>
    </StageFrame>
  );
}
