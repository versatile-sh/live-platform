import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { renderWithApp } from "../test-support/render";
import { ChatPanel } from "./ChatPanel";

function Panel({ onSay }: { onSay(text: string): boolean }) {
  const [privately, setPrivately] = useState(false);
  return <ChatPanel lines={[]} me={1} people={[]} photos={{}} canSend peer={undefined} onPeer={vi.fn()} privately={privately} onPrivately={setPrivately} unread={{}} onSay={onSay} />;
}

describe("ChatPanel", () => {
  describe("when I change tab and come back with a message half written", () => {
    it("still holds it", async () => {
      renderWithApp(<Panel onSay={() => true} />);
      await userEvent.type(screen.getByRole("textbox"), "half a thought");

      await userEvent.click(screen.getByRole("radio", { name: "Private" }));
      await userEvent.click(screen.getByRole("radio", { name: "Chat" }));

      expect(screen.getByRole("textbox")).toHaveValue("half a thought");
    });
  });

  describe("when the message is sent", () => {
    it("empties the box", async () => {
      const onSay = vi.fn(() => true);
      renderWithApp(<Panel onSay={onSay} />);

      await userEvent.type(screen.getByRole("textbox"), "hello{Enter}");

      expect(onSay).toHaveBeenCalledWith("hello", undefined);
      expect(screen.getByRole("textbox")).toHaveValue("");
    });
  });
});
