import type { MouseEvent } from "react";

import { useT } from "../i18n/I18nProvider";
import { Icon } from "../kit";
import { turnTheme } from "./motion";
import { useDark } from "./useDark";

function press({ currentTarget, clientX, clientY }: MouseEvent<HTMLButtonElement>) {
  const box = currentTarget.getBoundingClientRect();
  const keyboard = clientX === 0 && clientY === 0;
  turnTheme(keyboard ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: clientX, y: clientY });
}

/** The kit's switch between light and dark, whose other theme opens as a circle from where it was pressed. */
export function ThemeSwitch() {
  const t = useT();
  const label = t("theme.dark");
  return (
    <button type="button" role="switch" aria-checked={useDark()} aria-label={label} title={label} className="k-turner k-theme" onClick={press}>
      <span className="k-turner-thumb" aria-hidden="true" />
      <span>
        <Icon name="sun" />
      </span>
      <span>
        <Icon name="moon" />
      </span>
    </button>
  );
}
