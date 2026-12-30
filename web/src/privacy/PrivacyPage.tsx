import { useT } from "../i18n/I18nProvider";
import type { MessageKey } from "../i18n";
import { Clay } from "../kit";
import { clay } from "../kit/clay-pieces";

const SECTIONS = ["record", "public", "private", "why", "keep", "access", "rights"] as const;

/** The privacy policy: what the audit log holds, why, for how long and who can read it. */
export function PrivacyPage() {
  const t = useT();
  return (
    <article className="swap-in k-page max-w-measure! pt-8 pb-20">
      <header className="live-center relative pb-6">
        <h1 className="live-title">{t("privacy.title")}</h1>
        <p className="m-0 text-small text-muted">{t("privacy.updated")}</p>
        <Clay piece={clay.padlock} size="4.5rem" first arrives className="absolute right-0 bottom-6 max-md:hidden" />
      </header>
      <p className="k-lead">{t("privacy.intro")}</p>
      {SECTIONS.map((section) => (
        <section key={section} className="mt-10">
          <h2 className="text-h3">{t(`privacy.${section}.title` satisfies MessageKey)}</h2>
          <p className="mt-3 max-w-[68ch]">{t(`privacy.${section}.body` satisfies MessageKey)}</p>
        </section>
      ))}
    </article>
  );
}
