import { useT } from "../i18n/I18nProvider";
import { Switch } from "../kit/form";
import { Segmented } from "../kit/segmented";
import type { LocalMedia, LocalMediaSnapshot } from "../media/local-media";
import { CAMERA_EFFECTS } from "../media/settings";
import { useServices } from "../services";
import { Choice } from "../ui/Choice";
import { Scrim } from "../ui/Scrim";
import { DeviceList } from "./DeviceList";
import { FLOATING } from "../ui/styles";

/** What the caret beside a call control opens: which device, and how it sends. */
export type DeviceKind = "microphone" | "camera" | "screen";

const NAMES = { microphone: "dock.micMenu", camera: "dock.cameraMenu", screen: "dock.screenMenu" } as const;

/** The quick options of one call control, above it; a click outside closes them. */
export function DeviceOptions({ kind, media, local, onClose }: { kind: DeviceKind; media: LocalMedia; local: LocalMediaSnapshot; onClose(): void }) {
  const t = useT();
  const { voiceCleaner, cameraEffects, settingsMemory } = useServices();
  return (
    <>
      <Scrim label={t("menu.close")} onClick={onClose} />
      <div
        role="dialog"
        aria-label={t(NAMES[kind])}
        className={`${FLOATING} swap-in absolute bottom-[calc(100%+0.75rem)] left-1/2 z-(--layer-pop) flex w-80 -translate-x-1/2 flex-col gap-4 p-4 text-left`}
      >
        {kind === "microphone" ? (
          <>
            <DeviceList label={t("menu.microphone")} devices={local.microphones} chosen={local.microphoneId} onChoose={(id) => void media.choose("microphone", id)} />
            <div>
              <p className="mb-1.5 text-small font-semibold">{t("menu.voiceFilter")}</p>
              <Segmented
                fill
                label={t("menu.voiceFilter")}
                value={local.voiceFilter}
                onChange={(filter) => void media.setVoiceFilter(filter)}
                choices={[
                  { value: "off", label: t("menu.filterOff") },
                  { value: "standard", label: t("menu.filterStandard") },
                  ...(voiceCleaner ? [{ value: "strong" as const, label: t("menu.filterStrong") }] : []),
                ]}
              />
            </div>
          </>
        ) : kind === "screen" ? (
          <Switch
            checked={local.settings.pcSound}
            note={t("pcSound.optionHint")}
            label={t("pcSound.option")}
            onChange={(pcSound) => {
              settingsMemory.write({ ...local.settings, pcSound });
              void media.setSettings({ pcSound });
            }}
          />
        ) : (
          <>
            <DeviceList label={t("menu.camera")} devices={local.cameras} chosen={local.cameraId} onChoose={(id) => void media.choose("camera", id)} />
            {cameraEffects ? (
              <Choice
                label={t("menu.cameraEffect")}
                value={local.settings.cameraEffect}
                onChange={(cameraEffect) => {
                  settingsMemory.write({ ...local.settings, cameraEffect });
                  void media.setSettings({ cameraEffect });
                }}
                options={CAMERA_EFFECTS.map((effect) => ({ value: effect, text: t(`settings.effect.${effect}`) }))}
              />
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
