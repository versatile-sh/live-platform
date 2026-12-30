import type { Translate } from "../i18n";
import type { Session } from "../session/session";
import type { PersonAction } from "./PersonMenu";
import { PARTS, type Seeing } from "./useSeeing";

type PersonActions = {
  t: Translate;
  pid: number;
  isMe: boolean;
  /** The session, for the owner only. */
  owner: Session | undefined;
  sees(pid: number): Seeing;
  see(pid: number, change: Partial<Seeing>): void;
  onLook(): void;
  onWhisper(pid: number): void;
};

const OWNER = [
  ["owner.transferShort", "transfer"],
  ["owner.removeShort", "remove"],
  ["owner.banShort", "ban"],
] as const;

/** What the menu of one person offers me. */
export function personActions({ t, pid, isMe, owner, sees, see, onLook, onWhisper }: PersonActions): PersonAction[] {
  return [
    isMe ? { label: t("more.look"), run: onLook } : { label: t("person.dm"), run: () => onWhisper(pid) },
    ...PARTS.map((part) => ({ label: t(sees(pid)[part] ? `person.hide.${part}` : `person.show.${part}`), run: () => see(pid, { [part]: !sees(pid)[part] }) })),
    ...(owner && !isMe ? OWNER.map(([label, op]) => ({ label: t(label), run: () => void owner.owner({ op, pid }) })) : []),
  ];
}
