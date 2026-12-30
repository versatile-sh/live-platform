import { attach } from "../media/attach";
import type { Remote } from "../media/room-media";
import { heard, type Loudness } from "./ScreenVolume";

/** Plays a stream like attach, at the given volume, on the given output when the browser can choose one. */
function play(stream: MediaStream | undefined, speaker: string | undefined, volume = 1) {
  const show = attach(stream);
  return (element: HTMLMediaElement | null) => {
    show(element);
    if (element && element.volume !== volume) element.volume = volume;
    if (element && speaker && typeof element.setSinkId === "function" && element.sinkId !== speaker) element.setSinkId(speaker).catch(() => undefined);
  };
}

/** What I hear of the others: their microphones and the sound of the screens they share. */
export function RoomAudio({ remote, me, speaker, loudnessOf }: { remote: Remote; me: number | undefined; speaker: string | undefined; loudnessOf(pid: number): Loudness }) {
  return Object.entries(remote).flatMap(([pid, sources]) =>
    Number(pid) === me
      ? []
      : (["microphone", "screenAudio"] as const).flatMap((source) =>
          sources[source] ? [<audio key={`${pid}-${source}`} ref={play(sources[source], speaker, source === "screenAudio" ? heard(loudnessOf(Number(pid))) : 1)} autoPlay />] : [],
        ),
  );
}
