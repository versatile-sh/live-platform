import type { ReactNode } from "react";

import { Clay, type ClayPiece } from "../kit";

/** A line for a place with nothing in it yet. The clay piece stands on the line, which keeps the place it would have alone. */
export function Empty({ piece, children }: { piece: ClayPiece; children: ReactNode }) {
  return (
    <div className="relative m-auto max-w-56 text-center text-small text-muted">
      <Clay piece={piece} size="5rem" arrives className="live-on-line" />
      <p>{children}</p>
    </div>
  );
}
