import { useState } from "react";

import { useT } from "../i18n/I18nProvider";
import type { LocalMedia, LocalMediaSnapshot } from "../media/local-media";
import { Icon, type IconName } from "../ui/icons";
import { DOCK } from "../ui/styles";
import { DeviceOptions, type DeviceKind } from "./DeviceOptions";

type ControlProps = {
  kind: DeviceKind;
  media: LocalMedia;
  local: LocalMediaSnapshot;
  on: IconName;
  off: IconName;
  labels: { on: string; off: string; options: string };
};

function CallControl({ kind, media, local, on, off, labels }: ControlProps) {
  const [open, setOpen] = useState(false);
  const active = local[kind] !== undefined;
  const label = active ? labels.off : labels.on;
  return (
    <div className="relative">
      <div className={`${DOCK.split} ${active ? DOCK.on : DOCK.off}`}>
        <button type="button" aria-pressed={active} aria-label={label} title={label} disabled={local.busy !== undefined} className={DOCK.main} onClick={() => void media.toggle(kind)}>
          <Icon name={active ? on : off} />
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-label={labels.options}
          title={labels.options}
          className={DOCK.caret}
          onClick={() => {
            void media.refreshDevices();
            setOpen(!open);
          }}
        >
          <Icon name="caretUp" className="size-3.5" />
        </button>
      </div>
      {open ? <DeviceOptions kind={kind} media={media} local={local} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}

type CallDockProps = { media: LocalMedia; local: LocalMediaSnapshot; choosingSight: boolean; onSight(): void; onLeave(): void };

/** The bar of what I can do in the call: microphone, camera, screen, hand, what I see of the others, and leaving. */
export function CallDock({ media, local, choosingSight, onSight, onLeave }: CallDockProps) {
  const t = useT();
  const hand = t(local.hand ? "dock.handDown" : "dock.handUp");
  return (
    <footer className="relative flex h-20 shrink-0 items-center justify-center px-3 sm:px-5">
      <div role="toolbar" aria-label={t("dock.label")} className="flex items-center gap-2 sm:gap-2.5">
        <CallControl kind="microphone" media={media} local={local} on="mic" off="micOff" labels={{ on: t("dock.micOn"), off: t("dock.micOff"), options: t("dock.micMenu") }} />
        <CallControl kind="camera" media={media} local={local} on="camera" off="cameraOff" labels={{ on: t("dock.cameraOn"), off: t("dock.cameraOff"), options: t("dock.cameraMenu") }} />
        <CallControl kind="screen" media={media} local={local} on="screen" off="screen" labels={{ on: t("dock.screenOn"), off: t("dock.screenOff"), options: t("dock.screenMenu") }} />
        <button type="button" aria-pressed={local.hand} aria-label={hand} title={hand} className={`${DOCK.round} ${local.hand ? DOCK.on : DOCK.off}`} onClick={media.toggleHand}>
          <Icon name="hand" />
        </button>
        <button type="button" aria-pressed={choosingSight} aria-label={t("more.visibility")} title={t("more.visibility")} className={`${DOCK.round} ${choosingSight ? DOCK.on : DOCK.off}`} onClick={onSight}>
          <Icon name="eye" />
        </button>
        <button type="button" aria-label={t("room.leave")} title={t("room.leave")} className={DOCK.leave} onClick={onLeave}>
          <Icon name="leave" />
        </button>
      </div>
    </footer>
  );
}
