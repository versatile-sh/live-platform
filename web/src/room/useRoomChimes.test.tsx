import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { chime } from "../media/chime";
import { useRoomChimes } from "./useRoomChimes";

vi.mock("../media/chime", () => ({ chime: vi.fn() }));

type Heard = Parameters<typeof useRoomChimes>[0];

const start: Heard = { sounds: true, headcount: 2, newest: undefined, me: 1, asking: 0 };

function room() {
  return renderHook((heard: Heard) => useRoomChimes(heard), { initialProps: start, reactStrictMode: true });
}

describe("useRoomChimes", () => {
  beforeEach(() => {
    vi.mocked(chime).mockClear();
    vi.spyOn(document, "hasFocus").mockReturnValue(false);
  });

  describe("when the room first appears", () => {
    it("stays quiet", () => {
      room();

      expect(chime).not.toHaveBeenCalled();
    });
  });

  describe("when somebody arrives and then leaves", () => {
    it("rings once for each", () => {
      const { rerender } = room();

      rerender({ ...start, headcount: 3 });
      rerender({ ...start, headcount: 2 });

      expect(vi.mocked(chime).mock.calls).toEqual([["arrive"], ["leave"]]);
    });
  });

  describe("when the connection drops and comes back with another headcount", () => {
    it("stays quiet", () => {
      const { rerender } = room();

      rerender({ ...start, headcount: undefined });
      rerender({ ...start, headcount: 4 });

      expect(chime).not.toHaveBeenCalled();
    });
  });

  describe("with a message from somebody else while the page is not looked at", () => {
    it("rings for it once", () => {
      const { rerender } = room();

      rerender({ ...start, newest: { id: 7, pid: 2 } });
      rerender({ ...start, newest: { id: 7, pid: 2 } });

      expect(vi.mocked(chime).mock.calls).toEqual([["message"]]);
    });
  });

  describe("when somebody asks to speak", () => {
    it("rings", () => {
      const { rerender } = room();

      rerender({ ...start, asking: 1 });

      expect(vi.mocked(chime).mock.calls).toEqual([["ask"]]);
    });
  });
});
