import type { CSSProperties } from "react";

import { useChooseLocale, useLocale, useT } from "../i18n/I18nProvider";

const TONGUES = [
  { locale: "en", short: "EN" },
  { locale: "pt-BR", short: "PT" },
] as const;

/** The languages of the site side by side; the thumb stands under the one in use. */
export function Languages() {
  const t = useT();
  const locale = useLocale();
  const choose = useChooseLocale();
  return (
    <div role="group" aria-label={t("social.language")} className="k-turner live-turn" style={{ "--at": locale === "en" ? 0 : 1 } as CSSProperties}>
      <span className="k-turner-thumb" aria-hidden="true" />
      {TONGUES.map((tongue) => (
        <button key={tongue.locale} type="button" lang={tongue.locale} aria-pressed={locale === tongue.locale} onClick={() => choose(tongue.locale)}>
          {tongue.short}
        </button>
      ))}
    </div>
  );
}
