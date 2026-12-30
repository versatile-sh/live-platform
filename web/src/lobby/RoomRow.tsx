import type { RoomSummary } from "../api/rooms";
import { useT } from "../i18n/I18nProvider";
import { Badge, Icon } from "../kit";
import { AppLink } from "../routing/Navigation";
import { SURFACE } from "../ui/styles";

/** One open room as a row that leads into it: its name, where it is, and how many seats are taken. */
export function RoomRow({ room }: { room: RoomSummary }) {
  const t = useT();
  const full = room.count >= room.capacity;
  return (
    <li>
      <AppLink href={`/${room.slug}`} aria-label={t("lobby.roomEnter", { slug: room.slug })} className={SURFACE}>
        <span className="min-w-0 flex-1 truncate font-title text-lead font-light" translate="no">
          {room.slug}
        </span>
        {room.private ? (
          <span className="flex shrink-0 items-center text-muted" title={t("lobby.roomPrivate")}>
            <Icon name="lock-simple" />
            <span className="sr-only">{t("lobby.roomPrivate")}</span>
          </span>
        ) : null}
        {full ? <Badge tone="wait">{t("lobby.roomFull")}</Badge> : null}
        {room.country ? (
          <span className="font-mono text-meta text-muted">
            <span translate="no">{room.country}</span>
            <span className="sr-only">{t("lobby.country", { code: room.country })}</span>
          </span>
        ) : null}
        <span className="shrink-0 text-end font-mono text-meta whitespace-nowrap text-muted tabular-nums">{t("lobby.roomPeople", { count: room.count, capacity: room.capacity })}</span>
        <Icon name="arrow-right" />
      </AppLink>
    </li>
  );
}
