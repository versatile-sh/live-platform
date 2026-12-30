import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Speaking } from "../media/speaking";
import { renderWithApp } from "../test-support/render";
import { Tile } from "./Tile";

function voices() {
  let speaking: ReadonlySet<number> = new Set();
  const listeners = new Set<() => void>();
  const store: Speaking = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    getSnapshot: () => speaking,
    watch: () => undefined,
    dispose: () => undefined,
  };
  return {
    store,
    say(...pids: number[]) {
      speaking = new Set(pids);
      listeners.forEach((listener) => listener());
    },
  };
}

const bia = { pid: 2, name: "Bia", flags: [], state: "active", look: undefined, face: undefined } as unknown as Parameters<typeof Tile>[0]["person"];

describe("Tile", () => {
  describe("when its person starts and stops speaking", () => {
    it("is marked only while they speak", () => {
      const room = voices();
      renderWithApp(<ul><Tile person={bia} isMe={false} speaking={room.store} /></ul>);
      const tile = screen.getByRole("listitem");

      act(() => room.say(2));
      expect(tile).toHaveAttribute("data-speaking");

      act(() => room.say(3));
      expect(tile).not.toHaveAttribute("data-speaking");
    });
  });
});
