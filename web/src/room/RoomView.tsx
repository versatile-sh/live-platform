import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { hasFlag } from "../domain/flags";
import { shareLink } from "../domain/share-link";
import { useChooseLocale, useT } from "../i18n/I18nProvider";
import { useAutoFloat } from "../media/auto-float";
import { canFloatPage, useFloatingWindow } from "../media/floating-window";
import { useNavigate } from "../routing/Navigation";
import { useServices } from "../services";
import type { Session, SessionSnapshot } from "../session/session";
import { CommandPalette } from "../ui/CommandPalette";
import { turnTheme, withMotion } from "../ui/motion";
import { Sheet } from "../ui/Sheet";
import { SiteHead } from "../ui/SiteHead";
import { useCopy } from "../ui/useCopy";
import { CallDock } from "./CallDock";
import { ChatToast } from "./ChatToast";
import { ConnectionCard } from "./ConnectionCard";
import { EndedPanel } from "./EndedPanel";
import { FloatingRoom } from "./FloatingRoom";
import { InviteCard } from "./InviteCard";
import type { MoreItem } from "./MoreMenu";
import { PersonMenu } from "./PersonMenu";
import { Prompts, type Prompt } from "./Prompts";
import { RoomHeader } from "./RoomHeader";
import { RoomAudio } from "./RoomAudio";
import { roomCommands } from "./roomCommands";
import { RoomSheets, type RoomSheet } from "./RoomSheets";
import { FULL, type Loudness } from "./ScreenVolume";
import { SidePanel, type Side } from "./SidePanel";
import { Stage } from "./Stage";
import { stageFrames } from "./stageFrames";
import { personActions } from "./personActions";
import { RoomPanel } from "./RoomPanel";
import { useCall } from "./useCall";
import { usePrivateChat } from "./usePrivateChat";
import { usePrompt } from "./usePrompt";
import { useRoomChimes } from "./useRoomChimes";
import { useRoomKeys } from "./useRoomKeys";
import { useSeeing } from "./useSeeing";
import "./room.css";

type RoomViewProps = {
  slug: string;
  session: Session;
  snapshot: SessionSnapshot;
  onEnterAgain: () => void;
};
const PHONE = "(max-width: 47.99rem)";

function onPhoneChange(change: () => void) {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

function isPhone() {
  return typeof window.matchMedia === "function" && window.matchMedia(PHONE).matches;
}

/** The room as a call: the stage of people, the bar of what I can do, and a side panel for the conversation, the people and, for the owner, the room. */
export function RoomView({
  slug,
  session,
  snapshot,
  onEnterAgain,
}: RoomViewProps) {
  const t = useT();
  const navigate = useNavigate();
  const { origin } = useServices();
  const myNumber = snapshot.connection.phase === "joined" || snapshot.connection.phase === "reconnecting" ? snapshot.connection.me : undefined;
  const { media, local, roomMedia, remote, board, speaking } = useCall(session, myNumber);
  const [boardGone, setBoardGone] = useState(false);
  const [pinned, setPinned] = useState<string | null | undefined>();
  const [floated, setFloated] = useState<string | null>(null);
  const [loudness, setLoudness] = useState<Readonly<Record<number, Loudness>>>({});
  const loudnessOf = (pid: number) => loudness[pid] ?? FULL;
  const floater = useFloatingWindow();
  const phone = useSyncExternalStore(onPhoneChange, isPhone);
  const [side, setSide] = useState<Side | undefined>(phone ? undefined : "chat");
  const [wasPhone, setWasPhone] = useState(phone);
  if (wasPhone !== phone) {
    setWasPhone(phone);
    if (phone) setSide(undefined);
  }
  const [shown, setShown] = useState<Side>("chat");
  const [sheet, setSheet] = useState<RoomSheet | undefined>();
  const { sees, see } = useSeeing();
  const [personMenu, setPersonMenu] = useState<{ pid: number; x: number; y: number } | undefined>();
  const [palette, setPalette] = useState(false);
  const choose = useChooseLocale();
  const link = shareLink(origin, slug, snapshot.private ? snapshot.password : undefined);
  const withoutCode = snapshot.private && snapshot.password === undefined;
  const { result: invited, copy } = useCopy();
  const invite = () => void copy(link);
  const [stats, setStats] = useState(false);
  const [seen, setSeen] = useState(0);
  const [othersHidden, setOthersHidden] = useState(false);
  if (side && side !== shown) setShown(side);
  const toggleSide = (next: Side) => setSide((current) => (current === next ? undefined : next));
  useRoomKeys(media, {
    pushToTalk: local.settings.pushToTalk,
    talkKey: local.settings.talkKey,
    onPalette: () => setPalette((open) => !open),
    onSide: toggleSide,
    onOthers: () => setOthersHidden((hidden) => !hidden),
  });

  const { connection, chat } = snapshot;
  const inRoom =
    connection.phase === "joined" || connection.phase === "reconnecting";
  const people = inRoom ? connection.roster.people : [];
  const myPid = inRoom ? connection.me : undefined;
  const me = people.find((person) => person.pid === myPid);
  const iAmOwner =
    me !== undefined &&
    hasFlag(me.flags, "owner") &&
    connection.phase === "joined";
  const newest = chat.at(-1);
  const newestId = newest?.id ?? 0;
  if (side === "chat" && seen !== newestId) setSeen(newestId);
  if (side === "settings" && !iAmOwner) setSide("people");
  if (shown === "settings" && !iAmOwner) setShown("people");
  const unread = side === "chat" ? 0 : chat.filter((line) => line.id > seen).length;
  const unseen = side === "chat" ? [] : chat.filter((line) => line.to === undefined && line.pid !== myPid && line.id > seen);
  const privateChat = usePrivateChat(chat, myPid, side === "chat");
  const { setPeer, setPrivately, unread: unreadFrom } = privateChat;
  const whisper = (pid: number) => {
    setPeer(pid);
    setPrivately(true);
    setSide("chat");
  };
  const alone = me !== undefined && people.length === 1;
  const whispers = people.filter((person) => (unreadFrom[person.pid] ?? 0) > 0);
  const shownPeople = people.filter((person) => sees(person.pid).tile);
  const screens = people.filter(
    (person) =>
      person.pid !== myPid &&
      hasFlag(person.flags, "screen") &&
      remote[person.pid]?.screen &&
      sees(person.pid).screen,
  );
  const roomQuiet = inRoom && connection.roster.quiet === true;
  const boardLocked = inRoom && connection.roster.locked === true;
  const iMayDraw = me === undefined || !hasFlag(me.flags, "noDraw");
  const iAmMuted = me !== undefined && hasFlag(me.flags, "muted");
  const mineHidden = myPid !== undefined && (!sees(myPid).tile || !sees(myPid).camera);
  const [prompt, dismissPrompt] = usePrompt(iAmMuted, local.camera !== undefined, mineHidden);
  useEffect(
    function holdMyMicrophoneShut() {
      media.silence(iAmMuted);
    },
    [media, iAmMuted],
  );
  const asking = iAmOwner ? people.filter((person) => hasFlag(person.flags, "muted") && hasFlag(person.flags, "hand")).length : 0;
  useRoomChimes({ sounds: local.settings.sounds, headcount: connection.phase === "joined" ? people.length : undefined, newest, me: myPid, asking });
  const accept = (accepted: Prompt) => {
    if (accepted === "may-speak") void media.toggle("microphone");
    else if (myPid !== undefined) see(myPid, { tile: true, camera: true });
    dismissPrompt();
  };
  const presenter = people.find((person) => hasFlag(person.flags, "board"));
  if (!presenter && boardGone) setBoardGone(false);
  const boardShown = local.board || (presenter !== undefined && !boardGone);
  const toggleBoard = () =>
    withMotion("words", () => {
      if (boardShown) {
        media.setBoard(false);
        setBoardGone(presenter !== undefined && presenter.pid !== myPid);
      } else {
        setBoardGone(false);
        media.setBoard(true);
      }
    });
  const frames = stageFrames({
    t,
    me: myPid,
    local,
    remote,
    speaking,
    photos: snapshot.photos,
    board: boardShown
      ? {
          sync: board,
          presenter: presenter && presenter.pid !== myPid ? presenter.name : undefined,
          mayDraw: iMayDraw,
          lock: iAmOwner ? { locked: boardLocked, toggle: () => void session.owner({ op: boardLocked ? "unlock-board" : "lock-board" }) } : undefined,
          close: toggleBoard,
        }
      : undefined,
    screens,
    people: shownPeople,
    sees,
    loudnessOf,
    onLoudness: (pid, next) => setLoudness({ ...loudness, [pid]: next }),
    onFront: (key) => bring(key),
    onFloat: (key, video) => float(key, video),
    onMenu: (pid, at) => setPersonMenu({ pid, ...at }),
  });
  const chosen = frames.find((frame) => frame.key === pinned);
  const front = pinned === null ? undefined : (chosen ?? frames.find((frame) => frame.key === "board" || frame.key.startsWith("screen-")));
  const bring = (key: string) => withMotion("words", () => setPinned(front?.key === key ? null : key));

  const screenOf = (key: string | undefined) => {
    if (key === "screen-me") return local.screen ? { stream: local.screen, name: t("room.yourScreen") } : undefined;
    const person = screens.find((p) => `screen-${p.pid}` === key);
    const stream = person && remote[person.pid]?.screen;
    return person && stream ? { stream, name: t("room.screenOf", { name: person.name }) } : undefined;
  };
  const bestScreen = front?.key.startsWith("screen-") ? front.key : (screens[0] ? `screen-${screens[0].pid}` : local.screen ? "screen-me" : undefined);
  function float(key: string | undefined, video: HTMLVideoElement | null) {
    if (canFloatPage()) {
      if (floater.floating) return floater.close();
      setFloated(key ?? null);
      return void floater.open();
    }
    if (!video) return;
    if (document.pictureInPictureElement === video) void document.exitPictureInPicture().catch(() => undefined);
    else void video.requestPictureInPicture().catch(() => undefined);
  }
  useAutoFloat(bestScreen !== undefined, () => float(bestScreen, null));

  function leave() {
    withMotion("back", () => {
      media.dispose();
      session.leave();
      navigate("/");
    });
  }

  const openSettings = () => {
    void media.refreshDevices();
    setSheet("media");
  };
  const moreGroups: readonly (readonly MoreItem[])[] = [
    [
      { id: "board", label: t("more.board"), icon: "board", checked: boardShown, run: toggleBoard },
      ...(iAmOwner ? [{ id: "settings", label: t("side.settings"), icon: "settings" as const, run: () => setSide("settings") }] : []),
    ],
    [
      { id: "media", label: t("more.media"), icon: "settings", run: openSettings },
      { id: "look", label: t("more.look"), icon: "face", run: () => setSheet("look") },
      { id: "visibility", label: t("more.visibility"), icon: "eye", run: () => setSheet("visibility") },
      { id: "connection", label: t("more.connection"), icon: "signal", run: () => setStats((open) => !open) },
      { id: "shortcuts", label: t("more.shortcuts"), icon: "keyboard", run: () => setSheet("shortcuts") },
      { id: "palette", label: t("more.palette"), icon: "search", keys: "Ctrl+K", run: () => setPalette(true) },
    ],
  ];

  const menuPerson = people.find((person) => person.pid === personMenu?.pid);

  const commands = palette
    ? roomCommands({
        t,
        media,
        local,
        others: people.filter((person) => person.pid !== myPid),
        owner: iAmOwner ? { quiet: roomQuiet, toggleQuiet: () => void session.owner({ op: roomQuiet ? "unmute-all" : "mute-all" }) } : undefined,
        strip: front && frames.length > 1 ? { hidden: othersHidden, count: frames.length - 1, toggle: () => setOthersHidden(!othersHidden) } : undefined,
        dark: document.documentElement.classList.contains("dark"),
        onSide: (next) => {
          if (next === "chat") setPrivately(false);
          setSide(next);
        },
        onSheet: setSheet,
        onMedia: openSettings,
        onBoard: toggleBoard,
        onStats: () => setStats(true),
        onTheme: () => turnTheme(),
        onInvite: invite,
        onWhisper: whisper,
        onLanguage: choose,
        onLeave: leave,
      })
    : [];

  const panel = (
    <RoomPanel
      shown={shown}
      slug={slug}
      session={session}
      snapshot={snapshot}
      people={people}
      me={myPid}
      iAmOwner={iAmOwner}
      chat={privateChat}
      onEditLook={() => setSheet("look")}
    />
  );

  if (connection.phase === "ended") {
    return (
      <>
        <SiteHead />
        <div className="live-center live-alone">
          <h1 className="m-0 font-mono text-lead text-muted" translate="no">
            {slug}
          </h1>
          <EndedPanel
            reason={connection.reason}
            canRejoin={session.canRejoin()}
            onRejoin={session.rejoin}
            onEnterAgain={() => withMotion("back", onEnterAgain)}
            onHome={() => withMotion("back", () => navigate("/"))}
          />
        </div>
      </>
    );
  }

  return (
    <div className="page-forward flex h-dvh min-h-0 flex-col bg-ground">
      <RoomHeader
        slug={slug}
        connection={connection}
        invited={invited}
        link={link}
        withoutCode={withoutCode}
        onInvite={invite}
        side={side}
        onSide={setSide}
        headcount={people.length}
        unread={unread}
        more={moreGroups}
      />

      <div className="flex min-h-0 flex-1 gap-3 px-3">
        <section
          aria-label={t("room.peopleHeading", { slug })}
          className="relative flex min-w-0 flex-1 items-center justify-center"
        >
          {people.length === 0 ? (
            <p className="text-muted">{t("room.gettingReady")}</p>
          ) : (
            <Stage
              frames={frames}
              front={front}
              invite={alone ? <InviteCard link={link} copied={invited} onCopy={invite} withoutCode={withoutCode} /> : null}
              othersHidden={othersHidden}
              onToggleOthers={() => setOthersHidden(!othersHidden)}
            />
          )}
          <RoomAudio remote={remote} me={myPid} speaker={local.speaker} loudnessOf={loudnessOf} />
          <ChatToast
            unseen={unseen}
            onOpen={() => {
              setPrivately(false);
              setSide("chat");
            }}
          />
          <Prompts
            notices={inRoom ? connection.notices : []}
            whispers={whispers.map((person) => ({ person, count: unreadFrom[person.pid] ?? 0 }))}
            onWhisper={whisper}
            muted={iAmMuted ? { quiet: roomQuiet } : undefined}
            prompt={prompt}
            onAccept={accept}
            onDismiss={dismissPrompt}
            media={media}
            local={local}
          />
        </section>

        {phone ? null : (
          <SidePanel shown={shown} open={side !== undefined} onClose={() => setSide(undefined)}>
            {panel}
          </SidePanel>
        )}
      </div>

      {phone && side ? (
        <Sheet title={t(`side.${side}`)} closeLabel={t("more.close")} onClose={() => setSide(undefined)} bare>
          {panel}
        </Sheet>
      ) : null}

      {palette ? (
        <CommandPalette
          onClose={() => setPalette(false)}
          commands={commands}
        />
      ) : null}

      {personMenu && menuPerson ? <PersonMenu
          at={personMenu}
          name={menuPerson.name}
          actions={personActions({
            t,
            pid: menuPerson.pid,
            isMe: menuPerson.pid === myPid,
            owner: iAmOwner ? session : undefined,
            sees,
            see,
            onLook: () => setSheet("look"),
            onWhisper: whisper,
          })}
          onClose={() => setPersonMenu(undefined)}
        /> : null}

      {stats ? (
        <ConnectionCard snapshot={snapshot} slug={slug} report={roomMedia.report} onClose={() => setStats(false)} />
      ) : null}

      <RoomSheets sheet={sheet} onClose={() => setSheet(undefined)} session={session} media={media} local={local} me={me} people={people} photos={snapshot.photos} sees={sees} see={see} />

      <CallDock media={media} local={local} choosingSight={sheet === "visibility"} onSight={() => setSheet(sheet === "visibility" ? undefined : "visibility")} onLeave={leave} />
      {floater.floating
        ? createPortal(
            <FloatingRoom
              screen={screenOf(floated ?? bestScreen) ?? screenOf(bestScreen)}
              microphone={{ on: local.microphone !== undefined, busy: local.busy !== undefined, toggle: () => void media.toggle("microphone") }}
              camera={{ on: local.camera !== undefined, busy: local.busy !== undefined, toggle: () => void media.toggle("camera") }}
              onBack={floater.close}
              onLeave={leave}
            />,
            floater.floating.document.body,
          )
        : null}
    </div>
  );
}
