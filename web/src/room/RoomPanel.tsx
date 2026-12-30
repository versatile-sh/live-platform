import type { Session, SessionSnapshot } from "../session/session";
import type { Person } from "../signal/protocol";
import { ChatPanel } from "./ChatPanel";
import { OwnerPanel } from "./OwnerPanel";
import { PeoplePanel } from "./PeoplePanel";
import type { Side } from "./SidePanel";
import type { usePrivateChat } from "./usePrivateChat";

type RoomPanelProps = {
  shown: Side;
  slug: string;
  session: Session;
  snapshot: SessionSnapshot;
  people: readonly Person[];
  me: number | undefined;
  iAmOwner: boolean;
  chat: ReturnType<typeof usePrivateChat>;
  onEditLook(): void;
};

/** The content of the side panel: the conversation, the people or, for the owner, the room. */
export function RoomPanel({ shown, slug, session, snapshot, people, me, iAmOwner, chat, onEditLook }: RoomPanelProps) {
  const { connection } = snapshot;
  const roster = connection.phase === "joined" || connection.phase === "reconnecting" ? connection.roster : undefined;
  if (shown === "chat") {
    return (
      <ChatPanel
        lines={snapshot.chat}
        me={me}
        people={people}
        photos={snapshot.photos}
        canSend={connection.phase === "joined"}
        peer={chat.peer}
        onPeer={chat.setPeer}
        privately={chat.privately}
        onPrivately={chat.setPrivately}
        unread={chat.unread}
        onSay={session.say}
      />
    );
  }
  if (shown === "people") {
    return (
      <PeoplePanel
        people={people}
        me={me}
        canModerate={iAmOwner}
        quiet={roster?.quiet === true}
        locked={roster?.locked === true}
        onDraw={(pid, op) => session.owner({ op, pid })}
        onRemove={(pid) => session.owner({ op: "remove", pid })}
        onBan={(pid) => session.owner({ op: "ban", pid })}
        onQuiet={(op) => session.owner({ op })}
        onVoice={(pid, op) => session.owner({ op, pid })}
        onTransfer={(pid) => session.owner({ op: "transfer", pid })}
        photos={snapshot.photos}
        onEditLook={onEditLook}
      />
    );
  }
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <OwnerPanel slug={slug} session={session} snapshot={snapshot} />
    </div>
  );
}
