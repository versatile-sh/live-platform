import type { ComponentProps } from "react";

/** The unseen surface behind something open: a click on it closes what is in front. */
export function Scrim({ label, className = "z-(--layer-scrim)", ...rest }: ComponentProps<"button"> & { label: string }) {
  return <button type="button" aria-label={label} className={`fixed inset-0 cursor-default ${className}`} {...rest} />;
}
