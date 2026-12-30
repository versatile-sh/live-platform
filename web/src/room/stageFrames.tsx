import type { BoardSync } from "../board/board-sync";
import { hasFlag } from "../domain/flags";
import type { Translate } from "../i18n";
import type { Remote } from "../media/room-media";
import type { LocalMediaSnapshot } from "../media/local-media";
import type { Speaking } from "../media/speaking";
import type { Person } from "../signal/protocol";
import { BoardFrame, ScreenFrame } from "./frames";
import type { Loudness } from "./ScreenVolume";
import type { Frame } from "./Stage";
import { Tile } from "./Tile";
import type { Seeing } from "./useSeeing";

type StageFrames = {
  t: Translate;
  me: number | undefined;
  local: LocalMediaSnapshot;
  remote: Remote;
  speaking: Speaking;
  photos: Readonly<Record<number, string>>;
  /** The whiteboard, when it is on the stage. */
  board: { sync: BoardSync; presenter: string | undefined; mayDraw: boolean; lock: { locked: boolean; toggle(): void } | undefined; close(): void } | undefined;
  screens: readonly Person[];
  people: readonly Person[];
  sees(pid: number): Seeing;
  loudnessOf(pid: number): Loudness;
  onLoudness(pid: number, loudness: Loudness): void;
  onFront(key: string): void;
  onFloat(key: string, video: HTMLVideoElement | null): void;
  onMenu(pid: number, at: { x: number; y: number }): void;
};

/** What the stage holds, in order: the whiteboard, my screen, the screens of others and then the people. */
export function stageFrames({ t, me, local, remote, speaking, photos, board, screens, people, sees, loudnessOf, onLoudness, onFront, onFloat, onMenu }: StageFrames): Frame[] {
  const screen = (key: string, name: string, stream: MediaStream | undefined, pid?: number): Frame => ({
    key,
    render: (mode) => (
      <ScreenFrame
        key={key}
        mode={mode}
        name={name}
        stream={stream}
        volume={pid !== undefined && remote[pid]?.screenAudio ? { loudness: loudnessOf(pid), onChange: (next) => onLoudness(pid, next) } : undefined}
        onFront={() => onFront(key)}
        onFloat={(video) => onFloat(key, video)}
      />
    ),
  });
  return [
    ...(board
      ? [
          {
            key: "board",
            render: (mode) => (
              <BoardFrame key="board" mode={mode} sync={board.sync} presenter={board.presenter} mayDraw={board.mayDraw} lock={board.lock} onFront={() => onFront("board")} onClose={board.close} />
            ),
          } satisfies Frame,
        ]
      : []),
    ...(local.screen ? [screen("screen-me", t("room.yourScreen"), local.screen)] : []),
    ...screens.map((person) => screen(`screen-${person.pid}`, t("room.screenOf", { name: person.name }), remote[person.pid]?.screen, person.pid)),
    ...people.map(
      (person): Frame => ({
        key: `person-${person.pid}`,
        render: (mode) => (
          <Tile
            key={person.pid}
            person={person}
            isMe={person.pid === me}
            video={!sees(person.pid).camera ? undefined : person.pid === me ? local.camera : hasFlag(person.flags, "camera") ? remote[person.pid]?.camera : undefined}
            photo={photos[person.pid]}
            mode={mode}
            speaking={speaking}
            onFront={() => onFront(`person-${person.pid}`)}
            onMenu={(at) => onMenu(person.pid, at)}
          />
        ),
      }),
    ),
  ];
}
