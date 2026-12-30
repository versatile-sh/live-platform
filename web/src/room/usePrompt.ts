import { useState } from "react";

import type { Prompt } from "./Prompts";

/** The question the room has for me: speak now that the owner let me, or show the camera I turned on while hiding it from myself. */
export function usePrompt(muted: boolean, cameraOn: boolean, cameraHidden: boolean) {
  const [prompt, setPrompt] = useState<Prompt | undefined>();
  const [wasMuted, setWasMuted] = useState(muted);
  if (wasMuted !== muted) {
    setWasMuted(muted);
    setPrompt(muted ? undefined : "may-speak");
  }
  const [hadCamera, setHadCamera] = useState(cameraOn);
  if (hadCamera !== cameraOn) {
    setHadCamera(cameraOn);
    if (cameraOn && cameraHidden) setPrompt("camera-hidden");
    else if (prompt === "camera-hidden") setPrompt(undefined);
  }
  return [prompt, () => setPrompt(undefined)] as const;
}
