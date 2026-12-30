import { useT } from "../i18n/I18nProvider";
import type { LocalMedia, LocalMediaSnapshot } from "../media/local-media";
import { useServices } from "../services";
import type { Session } from "../session/session";
import type { Person } from "../signal/protocol";
import { Sheet } from "../ui/Sheet";
import { LookPicker } from "./LookPicker";
import { MediaSettings } from "./MediaSettings";
import { ShortcutList } from "./ShortcutList";
import { VisibilityList } from "./VisibilityList";
import type { Seeing } from "./useSeeing";

/** The windows a call can open over itself. */
export type RoomSheet = "shortcuts" | "look" | "visibility" | "media";

type RoomSheetsProps = {
  sheet: RoomSheet | undefined;
  onClose(): void;
  session: Session;
  media: LocalMedia;
  local: LocalMediaSnapshot;
  me: Person | undefined;
  people: readonly Person[];
  photos: Readonly<Record<number, string>>;
  sees(pid: number): Seeing;
  see(pid: number, change: Partial<Seeing>): void;
};

function DeviceSettings({ media, local }: { media: LocalMedia; local: LocalMediaSnapshot }) {
  const { voiceCleaner, cameraEffects, settingsMemory } = useServices();
  return (
    <MediaSettings
      settings={local.settings}
      filter={local.voiceFilter}
      strongAvailable={voiceCleaner !== undefined}
      effectsAvailable={cameraEffects !== undefined}
      devices={local}
      onDevice={(kind, id) => void media.choose(kind, id)}
      onFilter={(filter) => void media.setVoiceFilter(filter)}
      onChange={(change) => {
        settingsMemory.write({ ...local.settings, ...change });
        void media.setSettings(change);
      }}
    />
  );
}

/** The one window that is open over the call, if any. */
export function RoomSheets({ sheet, onClose, session, media, local, me, people, photos, sees, see }: RoomSheetsProps) {
  const t = useT();
  const { lookMemory, faceMemory } = useServices();
  const close = t("more.close");
  if (sheet === "media") {
    return (
      <Sheet title={t("more.media")} closeLabel={close} onClose={onClose} wide>
        <DeviceSettings media={media} local={local} />
      </Sheet>
    );
  }
  if (sheet === "shortcuts") {
    return (
      <Sheet title={t("more.shortcuts")} closeLabel={close} onClose={onClose}>
        <ShortcutList />
      </Sheet>
    );
  }
  if (sheet === "visibility") {
    return (
      <Sheet title={t("more.visibility")} closeLabel={close} onClose={onClose}>
        <VisibilityList people={people} photos={photos} sees={sees} see={see} />
      </Sheet>
    );
  }
  if (sheet !== "look" || !me) return null;
  return (
    <Sheet title={t("look.heading")} closeLabel={close} onClose={onClose} wide>
      <LookPicker
        look={me.look}
        face={me.face}
        name={me.name}
        photo={photos[me.pid]}
        onSave={(look, face) => {
          lookMemory.write(look);
          faceMemory.write(face);
          session.setLook(look, face);
          onClose();
        }}
        onCancel={onClose}
        onPhoto={session.setPhoto}
      />
    </Sheet>
  );
}
