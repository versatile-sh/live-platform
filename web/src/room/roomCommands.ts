import type { Translate } from "../i18n";
import type { LocalMedia, LocalMediaSnapshot } from "../media/local-media";
import type { Person } from "../signal/protocol";
import type { Command } from "../ui/CommandPalette";

type RoomCommands = {
  t: Translate;
  media: LocalMedia;
  local: LocalMediaSnapshot;
  others: readonly Person[];
  owner: { quiet: boolean; toggleQuiet(): void } | undefined;
  /** The strip beside the frame in front, when there is one to fold. */
  strip: { hidden: boolean; count: number; toggle(): void } | undefined;
  dark: boolean;
  onSide(side: "chat" | "people" | "settings"): void;
  onSheet(sheet: "look" | "visibility" | "shortcuts"): void;
  onMedia(): void;
  onBoard(): void;
  onStats(): void;
  onTheme(): void;
  onInvite(): void;
  onWhisper(pid: number): void;
  onLanguage(locale: "en" | "pt-BR"): void;
  onLeave(): void;
};

/** Everything the command palette of a call offers, in its groups. */
export function roomCommands({ t, media, local, others, owner, strip, dark, ...on }: RoomCommands): Command[] {
  const call = t("palette.group.call");
  const panels = t("palette.group.panels");
  const room = t("palette.group.room");
  const people = t("palette.group.people");
  const language = t("palette.group.language");
  return [
    { id: "mic", group: call, label: t(local.microphone ? "dock.micOff" : "dock.micOn"), keys: "Ctrl+D", run: () => void media.toggle("microphone") },
    { id: "camera", group: call, label: t(local.camera ? "dock.cameraOff" : "dock.cameraOn"), keys: "Ctrl+E", run: () => void media.toggle("camera") },
    { id: "screen", group: call, label: t(local.screen ? "dock.screenOff" : "dock.screenOn"), keys: "Ctrl+Shift+E", run: () => void media.toggle("screen") },
    { id: "hand", group: call, label: t(local.hand ? "dock.handDown" : "dock.handUp"), keys: "Ctrl+Alt+H", run: media.toggleHand },
    { id: "leave", group: call, label: t("room.leave"), run: on.onLeave },
    { id: "chat", group: panels, label: t("side.chat"), keys: "Ctrl+Alt+C", run: () => on.onSide("chat") },
    { id: "people", group: panels, label: t("side.people"), keys: "Ctrl+Alt+P", run: () => on.onSide("people") },
    ...(strip ? [{ id: "others", group: panels, label: t(strip.hidden ? "stage.showOthers" : "stage.hideOthers", { count: strip.count }), keys: "Ctrl+Alt+O", run: strip.toggle }] : []),
    ...(owner ? [{ id: "settings", group: panels, label: t("side.settings"), run: () => on.onSide("settings") }] : []),
    { id: "board", group: room, label: t("more.board"), run: on.onBoard },
    ...(owner ? [{ id: "quiet", group: people, label: t(owner.quiet ? "quiet.unmuteAll" : "quiet.muteAll"), run: owner.toggleQuiet }] : []),
    { id: "theme", group: t("palette.group.site"), label: t(dark ? "theme.toLight" : "theme.toDark"), run: on.onTheme },
    { id: "media", group: room, label: t("more.media"), run: on.onMedia },
    { id: "look", group: room, label: t("more.look"), run: () => on.onSheet("look") },
    { id: "visibility", group: room, label: t("more.visibility"), run: () => on.onSheet("visibility") },
    { id: "connection", group: room, label: t("more.connection"), run: on.onStats },
    { id: "shortcuts", group: room, label: t("more.shortcuts"), run: () => on.onSheet("shortcuts") },
    { id: "link", group: room, label: t("palette.copyLink"), run: on.onInvite },
    ...others.map((person) => ({ id: `dm-${person.pid}`, group: people, label: t("palette.dm", { name: person.name }), run: () => on.onWhisper(person.pid) })),
    { id: "en", group: language, label: "English", run: () => on.onLanguage("en") },
    { id: "pt", group: language, label: "Português", run: () => on.onLanguage("pt-BR") },
  ];
}
