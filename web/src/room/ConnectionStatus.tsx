import { useT } from "../i18n/I18nProvider";
import type { Connection } from "../session/connection";
import { TAG } from "../ui/styles";

/**
 * My connection in words, always mounted so that a change is announced. A dropped connection is stated at once on a tag of its own, not just by a colour change.
 * On a phone the sentence is left to screen readers: joining shows a pulsing dot, trouble keeps its one word, and the room's name keeps the room.
 */
export function ConnectionStatus({ connection }: { connection: Connection }) {
  const t = useT();
  const trouble = connection.phase === "reconnecting";
  const text =
    connection.phase === "joining"
      ? t(connection.resuming ? "connection.resuming" : "connection.joining")
      : connection.phase === "joined"
        ? t("connection.joined")
        : connection.phase === "reconnecting"
          ? `${t("connection.reconnecting")} ${t(`connection.cause.${connection.cause}`)}`
          : "";
  return (
    <p role="status" aria-label={t("connection.label")} className={`m-0 min-h-9 max-w-full items-center gap-2 px-3 py-1 text-small max-sm:shrink-0 max-sm:px-0 ${connection.phase === "joined" ? "sr-only" : "flex"} ${trouble ? "" : "text-muted"}`}>
      {trouble ? <span className={`${TAG} px-2 py-0.5 font-mono text-meta`}>{t("person.reconnecting")}</span> : <span aria-hidden="true" className="pulse size-2 shrink-0 rounded-full bg-muted sm:hidden" />}
      <span className="max-sm:sr-only">{text}</span>
    </p>
  );
}
