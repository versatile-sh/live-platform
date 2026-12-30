import { useEffect, useEffectEvent } from "react";

import type { LocalMedia } from "../media/local-media";

function typing(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.closest("[data-board]") !== null);
}

type RoomKeys = {
  pushToTalk: boolean;
  talkKey: string;
  onPalette(): void;
  onSide(side: "chat" | "people"): void;
  onOthers(): void;
};

/** The keyboard of a call: holding the talk key when push to talk is on, and the Ctrl shortcuts. */
export function useRoomKeys(media: LocalMedia, { pushToTalk, talkKey, onPalette, onSide, onOthers }: RoomKeys) {
  useEffect(
    function holdToTalk() {
      if (!pushToTalk) return;
      const down = (event: KeyboardEvent) => {
        if (event.code !== talkKey || typing(event.target)) return;
        event.preventDefault();
        media.talk(true);
      };
      const up = (event: KeyboardEvent) => {
        if (event.code === talkKey) media.talk(false);
      };
      const drop = () => media.talk(false);
      window.addEventListener("keydown", down);
      window.addEventListener("keyup", up);
      window.addEventListener("blur", drop);
      return () => {
        window.removeEventListener("keydown", down);
        window.removeEventListener("keyup", up);
        window.removeEventListener("blur", drop);
        media.talk(false);
      };
    },
    [media, pushToTalk, talkKey],
  );

  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if (!event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element && event.target.closest("[data-board]")) return;
    const key = event.key.toLowerCase();
    const mayToggleMedia = !typing(event.target);
    const act =
      !event.altKey && !event.shiftKey && key === "k"
        ? onPalette
        : !event.altKey && !event.shiftKey && key === "d" && mayToggleMedia
          ? () => void media.toggle("microphone")
          : !event.altKey && !event.shiftKey && key === "e" && mayToggleMedia
            ? () => void media.toggle("camera")
            : !event.altKey && event.shiftKey && key === "e" && mayToggleMedia
              ? () => void media.toggle("screen")
              : event.altKey && key === "h"
                ? media.toggleHand
                : event.altKey && key === "c"
                  ? () => onSide("chat")
                  : event.altKey && key === "p"
                    ? () => onSide("people")
                    : event.altKey && key === "o"
                      ? onOthers
                      : undefined;
    if (!act) return;
    event.preventDefault();
    act();
  });
  useEffect(function listenForShortcuts() {
    const onKey = (event: KeyboardEvent) => shortcut(event);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
