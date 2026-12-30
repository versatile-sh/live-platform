import { useSyncExternalStore } from "react";

import { useT } from "../i18n/I18nProvider";
import { Button, RoundButton, SiteHeader } from "../kit";
import { clay } from "../kit/clay-pieces";
import { COMMUNITY_LINKS, compactCount } from "../project/project-store";
import { AppLink } from "../routing/Navigation";
import { useServices } from "../services";
import { Languages } from "./Languages";

/** The header of a page on its own: the mark that leads home, where the project lives, the language and the theme. */
export function SiteHead() {
  const t = useT();
  const { project } = useServices();
  const { repo, x, stars } = useSyncExternalStore(project.subscribe, project.getSnapshot);
  const out = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <>
      <a href="#main" className="k-skip">
        {t("app.skip")}
      </a>
      <SiteHeader
        className="live-header"
        brand={
          <AppLink className="k-brand" href="/" aria-label={t("app.home")}>
            <img src={clay.cameraTiny.src} width={36} height={Math.round((36 * clay.cameraTiny.height) / clay.cameraTiny.width)} alt="" draggable={false} />
            <span translate="no">live</span>
          </AppLink>
        }
        ways={[
          { href: "/lobby", label: t("app.rooms") },
          { href: repo, label: "GitHub" },
          { href: COMMUNITY_LINKS.discord, label: t("community.discord") },
          { href: COMMUNITY_LINKS.bot, label: t("community.bot") },
          { href: x, label: "X" },
        ]}
        words={{ menu: t("app.menu"), close: t("app.closeMenu"), theme: t("theme.dark") }}
        tools={
          <>
            <Button {...out} size="small" quiet icon="github-logo" className="live-wide" href={repo} aria-label={t("social.githubStars", { count: stars })}>
              <span aria-hidden="true">{compactCount(stars)}</span>
            </Button>
            <RoundButton {...out} quiet className="live-wide" icon="discord-logo" label={t("community.discordFull")} href={COMMUNITY_LINKS.discord} />
            <RoundButton {...out} quiet className="live-wide" icon="puzzle-piece" label={t("community.botFull")} href={COMMUNITY_LINKS.bot} />
            <Languages />
          </>
        }
      />
    </>
  );
}
