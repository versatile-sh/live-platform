import { useT } from "./i18n/I18nProvider";
import { Clay, Icon, cx } from "./kit";
import { clay } from "./kit/clay-pieces";
import { AppLink } from "./routing/Navigation";
import { button } from "./ui/styles";

/** What an address that is not a room says: a malformed room name or a path that leads nowhere. `alone`, it is the whole page. */
export function NotFoundPage({ kind, alone = false }: { kind: "invalid-room" | "not-found"; alone?: boolean }) {
  const t = useT();
  const key = kind === "invalid-room" ? "invalidRoom" : "notFound";
  const Title = alone ? "h1" : "h2";
  return (
    <div className={cx("live-center swap-in", alone ? "live-alone" : "w-full")}>
      <Clay piece={clay.unplugged} size="9rem" arrives />
      <Title className="live-title">{t(`${key}.title`)}</Title>
      <p className="k-lead">{t(`${key}.body`)}</p>
      <AppLink href="/" {...button({ variant: "main" })}>
        <Icon name="arrow-left" />
        {t("common.lobby")}
      </AppLink>
    </div>
  );
}
