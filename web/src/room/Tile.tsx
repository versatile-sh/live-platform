import { useSyncExternalStore } from "react";

import { attach } from "../media/attach";
import type { Speaking } from "../media/speaking";
import type { Person } from "../signal/protocol";
import { useT } from "../i18n/I18nProvider";
import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/icons";
import { DOCK, SURFACE, TAG } from "../ui/styles";
import { describePerson } from "./person";
import { SCALE, StageFrame, type StageMode } from "./StageFrame";

type TileProps = { person: Person; isMe: boolean; video?: MediaStream | undefined; photo?: string | undefined; mode?: StageMode; speaking?: Speaking; onFront?(): void; onMenu?(at: { x: number; y: number }): void };

const NOBODY = () => () => undefined;

/** One participant on the stage: their camera when there is one to show, otherwise their initial; always their name and, in words, any trouble. */
export function Tile({ person, isMe, video, photo, mode = "grid", speaking: voices, onFront = () => undefined, onMenu }: TileProps) {
  const t = useT();
  const speaking = useSyncExternalStore(voices?.subscribe ?? NOBODY, () => voices?.getSnapshot().has(person.pid) ?? false);
  const view = describePerson(person);
  const muted = !view.flags.includes("microphone");
  const hand = view.flags.includes("hand");

  return (
    <StageFrame
      mode={mode}
      name={person.name}
      onFront={onFront}
      data-tone={view.tone}
      aria-label={t("room.tile", { name: person.name, state: t(view.stateKey) })}
      onContextMenu={(event) => {
        event.preventDefault();
        onMenu?.({ x: event.clientX, y: event.clientY });
      }}
      className={`${SURFACE} arrive outline-2 -outline-offset-1 transition-[outline-color] duration-(--fade) ${speaking ? "outline-accent-stroke" : "outline-transparent"}`}
      data-speaking={speaking || undefined}
    >
      {video ? (
        <video ref={attach(video)} autoPlay muted playsInline className={`absolute inset-0 -z-10 size-full ${mode === "front" ? "object-contain" : "object-cover"} ${isMe ? "-scale-x-100" : ""}`} />
      ) : (
        <Avatar look={person.look} face={person.face} name={person.name} photo={photo} className={`text-[clamp(1.5rem,28cqmin,12rem)] ${view.trouble ? "opacity-50" : ""}`} />
      )}

      <div className="absolute top-(--edge) right-(--edge) flex items-center gap-1.5">
        {hand ? (
          <span className={`${TAG} ${DOCK.on} grid ${SCALE.control} place-items-center rounded-full`} title={t("flag.hand")}>
            <Icon name="hand" className={SCALE.icon} />
            <span className="sr-only">{t("flag.hand")}</span>
          </span>
        ) : null}
        {muted ? (
          <span className={`${TAG} grid ${SCALE.control} place-items-center rounded-full`}>
            <Icon name="micOff" className={SCALE.icon} />
            <span className="sr-only">{t("tile.muted")}</span>
          </span>
        ) : null}
      </div>

      <div className="absolute inset-x-(--edge) bottom-(--edge) flex items-center gap-1.5">
        <span className={`${TAG} min-w-0 truncate px-[1.2em] py-[0.35em] ${SCALE.text} font-semibold ${view.trouble ? "opacity-70" : ""}`} translate="no">
          {person.name}
        </span>
        {isMe ? <span className={`${SCALE.tag} ${SCALE.small} ${DOCK.on}`}>{t("room.you")}</span> : null}
        {view.isOwner ? <span className={`${SCALE.tag} ${SCALE.small} text-accent-ink`}>{t("room.owner")}</span> : null}
        {view.trouble || view.tone === "dashed" ? (
          <span className={`${SCALE.tag} ${SCALE.small} flex items-center gap-1.5`}>
            {view.tone === "dashed" ? <span aria-hidden="true" className="pulse inline-block size-1.5 rounded-full bg-accent" /> : null}
            {t(view.stateKey)}
          </span>
        ) : null}
      </div>
    </StageFrame>
  );
}
