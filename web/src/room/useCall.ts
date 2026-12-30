import { useEffect, useState, useSyncExternalStore } from "react";

import { createBoardSync } from "../board/board-sync";
import { hasFlag } from "../domain/flags";
import { createLocalMedia } from "../media/local-media";
import { createRoomMedia, type Source } from "../media/room-media";
import { cameraShape, screenShape } from "../media/settings";
import { createSpeaking } from "../media/speaking";
import { useServices } from "../services";
import type { Session } from "../session/session";

/** The machinery of one call, kept while the room is on screen: my devices, the links to the others, the shared board and who is speaking. */
export function useCall(session: Session, myNumber: number | undefined) {
  const { mediaDevices, rtc, voiceCleaner, settingsMemory, cameraEffects } = useServices();
  const [media] = useState(() =>
    createLocalMedia(mediaDevices, (flags) => session.setMedia(flags), voiceCleaner, settingsMemory.read(), cameraEffects),
  );
  const local = useSyncExternalStore(media.subscribe, media.getSnapshot);
  const [roomMedia] = useState(() =>
    createRoomMedia(rtc, (signal) => void session.sendRtc(signal), (trouble) => void session.sendTrouble(trouble)),
  );
  const remote = useSyncExternalStore(roomMedia.subscribe, roomMedia.getSnapshot);
  const [board] = useState(() => createBoardSync((message, to) => session.sendBoard(message, to)));
  const [speaking] = useState(createSpeaking);

  useEffect(
    function followTheRoomSignals() {
      const stop = session.onRtc((event) => {
        if (event.kind === "signal") return roomMedia.signal(event.signal);
        roomMedia.restart();
        board.hello();
      });
      const stopBoard = session.onBoard((from, data) => {
        const { connection } = session.getSnapshot();
        if (connection.phase !== "joined" && connection.phase !== "reconnecting") return;
        const people = connection.roster.people;
        board.remote(
          from,
          data,
          connection.me,
          people.map((person) => person.pid).filter((pid) => pid !== connection.me),
          people.filter((person) => !hasFlag(person.flags, "noDraw")).map((person) => person.pid),
        );
      });
      return () => {
        stop();
        stopBoard();
        board.stop();
        roomMedia.dispose();
      };
    },
    [session, roomMedia, board],
  );
  useEffect(
    function publishMyTracks() {
      const tracks: Partial<Record<Source, MediaStreamTrack>> = {};
      const add = (source: Source, track: MediaStreamTrack | undefined) => {
        if (track) tracks[source] = track;
      };
      add("microphone", local.microphone?.getAudioTracks()[0]);
      add("camera", local.camera?.getVideoTracks()[0]);
      add("screen", local.screen?.getVideoTracks()[0]);
      add("screenAudio", local.screen?.getAudioTracks()[0]);
      roomMedia.publish(tracks);
    },
    [roomMedia, local.microphone, local.camera, local.screen],
  );
  useEffect(
    function closeTheListening() {
      return () => speaking.dispose();
    },
    [speaking],
  );
  useEffect(
    function listenToTheMicrophones() {
      const heard = new Map<number, MediaStream>();
      for (const [pid, sources] of Object.entries(remote)) if (sources.microphone && Number(pid) !== myNumber) heard.set(Number(pid), sources.microphone);
      if (local.microphone && myNumber !== undefined) heard.set(myNumber, local.microphone);
      speaking.watch(heard);
    },
    [speaking, remote, local.microphone, myNumber],
  );
  const { cameraQuality, screenQuality } = local.settings;
  useEffect(
    function capTheBitrates() {
      roomMedia.limit({ camera: cameraShape(cameraQuality).bitrate, screen: screenShape(screenQuality).bitrate });
    },
    [roomMedia, cameraQuality, screenQuality],
  );
  useEffect(
    function holdMyDevices() {
      media.revive();
      return () => media.dispose();
    },
    [media],
  );

  return { media, local, roomMedia, remote, board, speaking };
}
