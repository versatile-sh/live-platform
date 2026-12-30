import { useState } from "react";

/** What I chose to see of one person: their tile at all, their camera on it, and their screen. */
export type Seeing = { tile: boolean; camera: boolean; screen: boolean };

export const PARTS = ["tile", "camera", "screen"] as const;

const SEE_ALL: Seeing = { tile: true, camera: true, screen: true };

/** My own choice of what to see of each person; it changes nothing for the others. */
export function useSeeing() {
  const [seeing, setSeeing] = useState<Readonly<Record<number, Seeing>>>({});
  const sees = (pid: number): Seeing => seeing[pid] ?? SEE_ALL;
  const see = (pid: number, change: Partial<Seeing>) => setSeeing((all) => ({ ...all, [pid]: { ...(all[pid] ?? SEE_ALL), ...change } }));
  return { sees, see };
}
