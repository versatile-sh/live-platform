import { memo, useSyncExternalStore } from "react";

import { useT } from "../i18n/I18nProvider";
import { Button } from "../kit";
import { COMMUNITY_LINKS, compactCount } from "../project/project-store";
import { useServices } from "../services";
import { Languages } from "./Languages";
import { ThemeSwitch } from "./ThemeSwitch";

const OUT = { target: "_blank", rel: "noopener noreferrer", size: "small" } as const;

/** The project in public, its repository with the star count and where to follow it, then the theme and the language. */
export const Social = memo(function Social() {
  const t = useT();
  const { project } = useServices();
  const { repo, x, stars } = useSyncExternalStore(project.subscribe, project.getSnapshot);
  return (
    <nav aria-label={t("social.label")} className="live-social live-tint">
      <Button {...OUT} icon="github-logo" href={repo} aria-label={t("social.githubStars", { count: stars })}>
        <span aria-hidden="true">{compactCount(stars)}</span>
      </Button>
      <Button {...OUT} icon="x-logo" href={x} aria-label={t("social.x")}>
        <span aria-hidden="true" className="live-social-spare">
          {t("social.follow")}
        </span>
      </Button>
      <Button {...OUT} icon="discord-logo" href={COMMUNITY_LINKS.discord} aria-label={t("community.discordFull")}>
        <span aria-hidden="true">{t("community.discord")}</span>
      </Button>
      <Button {...OUT} icon="puzzle-piece" href={COMMUNITY_LINKS.bot} aria-label={t("community.botFull")}>
        <span aria-hidden="true">{t("community.bot")}</span>
      </Button>
      <ThemeSwitch />
      <Languages />
    </nav>
  );
});
