import { useT } from "../i18n/I18nProvider";
import { Scrim } from "../ui/Scrim";

/** One thing the menu of a person offers. */
export type PersonAction = { label: string; run(): void };

const WIDTH = 272;
const HEIGHT = 260;

/** The menu of one person, opened where their tile was right-clicked and kept inside the window. */
export function PersonMenu({ at, name, actions, onClose }: { at: { x: number; y: number }; name: string; actions: readonly PersonAction[]; onClose(): void }) {
  const t = useT();
  return (
    <>
      <Scrim
        label={t("menu.close")}
        className="z-(--layer-pop)"
        onClick={onClose}
        onContextMenu={(event) => {
          event.preventDefault();
          onClose();
        }}
      />
      <ul role="menu" aria-label={t("person.menu", { name })} style={{ left: Math.min(at.x, window.innerWidth - WIDTH), top: Math.min(at.y, window.innerHeight - HEIGHT) }} className="k-popup swap-in fixed z-(--layer-veil) flex w-64 flex-col">
        {actions.map(({ label, run }) => (
          <li key={label} role="none">
            <button
              type="button"
              role="menuitem"
              className="k-popup-item"
              onClick={() => {
                onClose();
                run();
              }}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
