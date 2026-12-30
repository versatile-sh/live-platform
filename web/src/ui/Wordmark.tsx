import { Wordmark as Versatile } from "../kit";

/** The logotype on its plate of ink: `live` speaks from a lime bubble, then versatile.sh as the company writes it. */
export function Wordmark() {
  return (
    <span className="live-logo" translate="no" aria-hidden="true">
      <span className="live-logo-says">live</span>
      <span>
        <Versatile decorative />
        <span>.sh</span>
      </span>
    </span>
  );
}
