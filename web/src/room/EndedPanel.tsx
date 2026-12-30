import type { MessageKey } from "../i18n";
import { Clay } from "../kit";
import { clay } from "../kit/clay-pieces";
import { useT } from "../i18n/I18nProvider";
import { AppLink } from "../routing/Navigation";
import type { EndReason } from "../session/connection";
import { button } from "../ui/styles";

/** The title and body that explain why I am no longer in the room. */
export function endedCopy(reason: EndReason): {
  title: MessageKey;
  body?: MessageKey;
} {
  switch (reason.kind) {
    case "left":
      return { title: "ended.left.title" };
    case "superseded":
      return { title: "ended.superseded.title", body: "ended.superseded.body" };
    case "removed":
      return { title: "ended.removed.title", body: "ended.removed.body" };
    case "banned":
      return { title: "ended.banned.title", body: "ended.banned.body" };
    case "dropped-by-server":
      return {
        title: "ended.dropped.title",
        body: `ended.dropped.${reason.reason}`,
      };
    case "server-closed":
      return {
        title: "ended.serverClosed.title",
        body: "ended.serverClosed.body",
      };
    case "expired":
      return { title: "ended.expired.title", body: "ended.expired.body" };
    case "disconnected":
      return {
        title: "ended.disconnected.title",
        body: "ended.disconnected.body",
      };
    case "unreachable":
    case "refused":
      return {
        title: "ended.unreachable.title",
        body: "ended.unreachable.body",
      };
    case "flood":
      return { title: "ended.flood.title", body: "ended.flood.body" };
    case "bad-frame":
      return { title: "ended.badFrame.title", body: "ended.badFrame.body" };
  }
}

function focus(heading: HTMLElement | null) {
  heading?.focus();
}

type EndedPanelProps = {
  reason: EndReason;
  canRejoin: boolean;
  onRejoin: () => void;
  onEnterAgain: () => void;
  onHome: () => void;
};

/** What replaces the room when my connection has ended: the reason in plain words and the way back. */
export function EndedPanel({
  reason,
  canRejoin,
  onRejoin,
  onEnterAgain,
  onHome,
}: EndedPanelProps) {
  const t = useT();
  const copy = endedCopy(reason);
  return (
    <section
      aria-labelledby="ended-title"
      className="live-form live-ended swap-in"
    >
      <Clay piece={clay.unplugged} size="9rem" arrives />
      <h2
        id="ended-title"
        tabIndex={-1}
        ref={focus}
        className="live-form-title"
      >
        {t(copy.title)}
      </h2>
      {copy.body ? <p className="live-form-intro">{t(copy.body)}</p> : null}
      <div className="flex flex-wrap gap-3">
        {reason.kind === "left" ? null : canRejoin ? (
          <button type="button" {...button({ variant: "main" })} onClick={onRejoin}>
            {t("ended.rejoin")}
          </button>
        ) : (
          <button type="button" {...button({ variant: "main" })} onClick={onEnterAgain}>
            {t("ended.enterAgain")}
          </button>
        )}
        <AppLink
          href="/"
          {...button()}
          onClick={(event) => {
            if (
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            onHome();
          }}
        >
          {t("common.lobby")}
        </AppLink>
      </div>
    </section>
  );
}
