/** The keys of a shortcut, drawn as a key cap. */
export function Keys({ children }: { children: string }) {
  return <kbd className="live-key shrink-0 px-1.5 py-0.5 font-mono text-meta">{children}</kbd>;
}
