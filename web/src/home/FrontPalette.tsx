import { useEffect, useState } from "react";

import { useChooseLocale, useT } from "../i18n/I18nProvider";
import { COMMUNITY_LINKS, PROJECT_LINKS } from "../project/project-store";
import { useNavigate } from "../routing/Navigation";
import { CommandPalette } from "../ui/CommandPalette";
import { turnTheme } from "../ui/motion";
import { useDark } from "../ui/useDark";

const outside = (url: string) => () => void window.open(url, "_blank", "noopener,noreferrer");

function Commands({ onClose }: { onClose(): void }) {
  const t = useT();
  const dark = useDark();
  const navigate = useNavigate();
  const choose = useChooseLocale();
  return (
    <CommandPalette
      onClose={onClose}
      commands={[
        { id: "home", group: t("palette.group.site"), label: t("palette.home"), run: () => navigate("/") },
        { id: "rooms", group: t("palette.group.site"), label: t("palette.rooms"), run: () => navigate("/lobby") },
        { id: "github", group: t("palette.group.site"), label: t("palette.github"), run: outside(PROJECT_LINKS.repo) },
        { id: "x", group: t("palette.group.site"), label: t("palette.x"), run: outside(PROJECT_LINKS.x) },
        { id: "discord", group: t("palette.group.site"), label: t("palette.discord"), run: outside(COMMUNITY_LINKS.discord) },
        { id: "bot", group: t("palette.group.site"), label: t("palette.bot"), run: outside(COMMUNITY_LINKS.bot) },
        { id: "theme", group: t("palette.group.site"), label: t(dark ? "theme.toLight" : "theme.toDark"), run: () => turnTheme() },
        { id: "en", group: t("palette.group.language"), label: "English", run: () => choose("en") },
        { id: "pt", group: t("palette.group.language"), label: "Português", run: () => choose("pt-BR") },
      ]}
    />
  );
}

/** The commands of the pages before a call, in a window that Ctrl+K opens and closes. */
export function FrontPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setOpen((shown) => !shown);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return open ? <Commands onClose={() => setOpen(false)} /> : null;
}
