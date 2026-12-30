import { TAG } from "../ui/styles";

/** Whose picture a frame of the stage shows, on its lower corner. */
export function FrameTag({ children }: { children: string }) {
  return (
    <span className={`${TAG} absolute bottom-2.5 left-2.5 px-2.5 py-1 text-small font-semibold`} translate="no">
      {children}
    </span>
  );
}
