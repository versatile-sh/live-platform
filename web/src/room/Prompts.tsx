import { useState, type ReactNode } from "react";

import { useT } from "../i18n/I18nProvider";
import { Button, Clay } from "../kit";
import { clay } from "../kit/clay-pieces";
import { soundRoute } from "../media/desktop-sound";
import type { LocalMedia, LocalMediaSnapshot } from "../media/local-media";
import type { Notice } from "../session/connection";
import type { Person } from "../signal/protocol";
import { Icon } from "../ui/icons";
import { DOCK, SURFACE, TAG } from "../ui/styles";
import { ScreenSoundGuide } from "./ScreenSoundGuide";

const PLAIN = `${SURFACE} arrive px-3.5 py-2 text-small`;

function NoticeLine({ notice }: { notice: Notice }) {
  const t = useT();
  const text =
    notice.kind === "arrived"
      ? t("notice.arrived", { name: notice.name })
      : notice.kind === "left"
        ? t(`notice.left.${notice.reason}`, { name: notice.name })
        : notice.kind === "access-failed"
          ? t(notice.private ? "notice.accessFailed.private" : "notice.accessFailed.public")
          : notice.kind === "remove-failed"
            ? t("notice.removeFailed", { name: notice.name })
            : t(`notice.refused.${notice.code}`);
  return <li className={PLAIN}>{text}</li>;
}

function Actionable({ className, children }: { className: string; children: ReactNode }) {
  return <li className={`${SURFACE} swap-in pointer-events-auto flex text-small ${className}`}>{children}</li>;
}

/** What the room has to ask of me now. */
export type Prompt = "may-speak" | "camera-hidden";

type PromptsProps = {
  notices: readonly Notice[];
  whispers: readonly { person: Person; count: number }[];
  onWhisper(pid: number): void;
  /** Set while the owner keeps me muted; `quiet` when the whole room is. */
  muted: { quiet: boolean } | undefined;
  prompt: Prompt | undefined;
  onAccept(prompt: Prompt): void;
  onDismiss(): void;
  media: LocalMedia;
  local: LocalMediaSnapshot;
};

function SoundHelp({ media, local }: { media: LocalMedia; local: LocalMediaSnapshot }) {
  const [dismissed, setDismissed] = useState<MediaStream | undefined>();
  const { screen, settings } = local;
  if (!screen || !settings.pcSound || screen.getAudioTracks().length > 0 || dismissed === screen) return null;
  return (
    <ScreenSoundGuide
      route={soundRoute()}
      origin={window.location.origin}
      onRetry={media.addScreenSound}
      onShareAgain={() => {
        void media.toggle("screen");
        void media.toggle("screen");
      }}
      onClose={() => setDismissed(screen)}
    />
  );
}

/** The corner of the stage where notices, private messages and the few questions of a room show up. */
export function Prompts({ notices, whispers, onWhisper, muted, prompt, onAccept, onDismiss, media, local }: PromptsProps) {
  const t = useT();
  return (
    <ul role="status" className="pointer-events-none absolute top-2 left-2 flex max-w-sm flex-col items-start gap-2">
      {notices.map((notice) => (
        <NoticeLine key={notice.id} notice={notice} />
      ))}
      {whispers.map(({ person, count }) => (
        <Actionable key={`whisper-${person.pid}`} className="items-center gap-3 py-2 pr-2 pl-4">
          <span className="min-w-0">
            <span className={`${TAG} ${DOCK.on} mr-2 px-2 py-0.5 font-mono text-meta`}>{t("chat.private")}</span>
            {t("chat.privateFrom", { name: person.name, count })}
          </span>
          <Button size="small" onClick={() => onWhisper(person.pid)}>
            {t("chat.open")}
          </Button>
        </Actionable>
      ))}
      {muted ? (
        <Actionable className="flex-wrap items-center gap-2.5 px-4 py-2.5">
          <Icon name="micOff" className="size-4 shrink-0 text-accent-ink" />
          <span>{t(muted.quiet ? "quiet.youRoom" : "quiet.youOne")}</span>
          <Button size="small" onClick={media.toggleHand}>
            {t(local.hand ? "dock.handDown" : "dock.handUp")}
          </Button>
        </Actionable>
      ) : null}
      {prompt ? (
        <Actionable className="flex-col gap-2.5 px-4 py-3">
          <span>{t(prompt === "may-speak" ? "quiet.maySpeak" : "prompt.cameraHidden")}</span>
          <span className="flex gap-2">
            <Button size="small" onClick={() => onAccept(prompt)}>
              {t(prompt === "may-speak" ? "dock.micOn" : "prompt.cameraShow")}
            </Button>
            <Button size="small" onClick={onDismiss}>
              {t(prompt === "may-speak" ? "prompt.notNow" : "prompt.cameraKeep")}
            </Button>
          </span>
        </Actionable>
      ) : null}
      <SoundHelp media={media} local={local} />
      {local.problem ? (
        <li className={`${PLAIN} flex items-center gap-3`}>
          <Clay piece={clay.unpluggedTiny} size="2rem" arrives className="pointer-events-auto" />
          {t(`media.${local.problem.why}.${local.problem.kind}`)}
        </li>
      ) : null}
    </ul>
  );
}
