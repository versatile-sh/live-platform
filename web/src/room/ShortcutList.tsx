import { useT } from "../i18n/I18nProvider";
import { Keys } from "../ui/Keys";

const SHORTCUTS = [
  ["shortcut.palette", "Ctrl+K"],
  ["shortcut.mic", "Ctrl+D"],
  ["shortcut.camera", "Ctrl+E"],
  ["shortcut.screen", "Ctrl+Shift+E"],
  ["shortcut.hand", "Ctrl+Alt+H"],
  ["shortcut.chat", "Ctrl+Alt+C"],
  ["shortcut.people", "Ctrl+Alt+P"],
  ["shortcut.others", "Ctrl+Alt+O"],
] as const;

/** The keys of a call and what each one does. */
export function ShortcutList() {
  const t = useT();
  return (
    <dl className="m-0 flex flex-col text-small">
      {SHORTCUTS.map(([term, keys]) => (
        <div key={term} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
          <dt>{t(term)}</dt>
          <dd className="m-0">
            <Keys>{keys}</Keys>
          </dd>
        </div>
      ))}
    </dl>
  );
}
