import { useSyncExternalStore } from "react";

import { useLocale, useT } from "../i18n/I18nProvider";
import { Family, SiteFooter } from "../kit";
import { clay } from "../kit/clay-pieces";
import { COMMUNITY_LINKS } from "../project/project-store";
import { useServices } from "../services";
import { PHRASE } from "./phrase";

/** The foot of a long page: who makes the site, where everything is, the other products and the phrase of the site. */
export function SiteFoot() {
  const t = useT();
  const locale = useLocale();
  const { project } = useServices();
  const { repo, x } = useSyncExternalStore(project.subscribe, project.getSnapshot);
  return (
    <SiteFooter
      say={
        <p>
          {t("footer.by")} <a href="https://versatile.sh">versatile.sh</a>
        </p>
      }
      round={[
        { href: repo, icon: "github-logo", label: t("palette.github") },
        { href: COMMUNITY_LINKS.discord, icon: "discord-logo", label: t("palette.discord") },
        { href: x, icon: "x-logo", label: t("social.x") },
      ]}
      columns={[
        {
          title: "live",
          ways: [
            { href: "/lobby", label: t("app.rooms") },
            { href: "/privacy", label: t("entry.privacyLink") },
          ],
        },
        {
          title: t("footer.project"),
          ways: [
            { href: repo, label: "GitHub" },
            { href: COMMUNITY_LINKS.discord, label: t("community.discord") },
            { href: COMMUNITY_LINKS.bot, label: t("community.bot") },
          ],
        },
      ]}
      outline={PHRASE.site}
    >
      <Family lang={locale === "en" ? "en" : "pt"} pieces={{ versatile: clay.ballTiny, vxc: clay.platypusTiny, mitoshi: clay.binocularsTiny }} />
    </SiteFooter>
  );
}
