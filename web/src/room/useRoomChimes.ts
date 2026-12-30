import { useEffect, useRef } from "react";

import { chime } from "../media/chime";

type Heard = {
  sounds: boolean;
  /** How many are in the room; unknown while the connection is not up, so coming back never rings. */
  headcount: number | undefined;
  newest: { id: number; pid: number } | undefined;
  me: number | undefined;
  /** How many muted people are asking to speak, for the owner. */
  asking: number;
};

/** The sounds of a room: somebody arriving or leaving, a message while the page is not looked at, a hand asking to speak. */
export function useRoomChimes({ sounds, headcount, newest, me, asking }: Heard) {
  const counted = useRef(headcount);
  useEffect(
    function ringWhenPeopleComeOrGo() {
      const before = counted.current;
      counted.current = headcount;
      if (sounds && headcount !== undefined && before !== undefined && headcount !== before) chime(headcount > before ? "arrive" : "leave");
    },
    [headcount, sounds],
  );
  const newestId = newest?.id ?? 0;
  const newestFrom = newest?.pid;
  const rung = useRef(newestId);
  useEffect(
    function ringForAnUnseenMessage() {
      const before = rung.current;
      rung.current = newestId;
      if (sounds && newestId !== before && newestFrom !== undefined && newestFrom !== me && !document.hasFocus()) chime("message");
    },
    [newestId, newestFrom, me, sounds],
  );
  const asked = useRef(asking);
  useEffect(
    function ringWhenSomebodyAsks() {
      const before = asked.current;
      asked.current = asking;
      if (sounds && asking > before) chime("ask");
    },
    [asking, sounds],
  );
}
