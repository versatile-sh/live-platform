import { useState } from "react";

import type { ChatLine } from "../session/session";

/** Whom I am writing to in private, and how many of each person's private lines I have not read. `open` says the chat is on screen. */
export function usePrivateChat(chat: readonly ChatLine[], me: number | undefined, open: boolean) {
  const [peer, setPeer] = useState<number | undefined>();
  const [privately, setPrivately] = useState(false);
  const [readUpTo, setReadUpTo] = useState<Readonly<Record<number, number>>>({});
  const reading = open && privately ? peer : undefined;
  const lastFrom: Record<number, number> = {};
  const unread: Record<number, number> = {};
  for (const line of chat) {
    if (line.to === undefined || line.pid === me) continue;
    lastFrom[line.pid] = line.id;
    if (line.id > (readUpTo[line.pid] ?? 0) && line.pid !== reading) unread[line.pid] = (unread[line.pid] ?? 0) + 1;
  }
  if (reading !== undefined && (lastFrom[reading] ?? 0) > (readUpTo[reading] ?? 0)) setReadUpTo({ ...readUpTo, [reading]: lastFrom[reading]! });
  return { peer, setPeer, privately, setPrivately, unread };
}
