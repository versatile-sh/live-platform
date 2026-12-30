import { useT } from "../i18n/I18nProvider";
import { Clay } from "../kit";
import { clay } from "../kit/clay-pieces";
import type { Connection } from "../session/connection";
import { Icon, type IconName } from "../ui/icons";
import { DOCK, FLOATING, TAG } from "../ui/styles";
import type { CopyResult } from "../ui/useCopy";
import { ConnectionStatus } from "./ConnectionStatus";
import { MoreMenu, type MoreItem } from "./MoreMenu";
import type { Side } from "./SidePanel";

type PanelToggleProps = { icon: IconName; label: string; pressed: boolean; badge: number; quiet?: boolean; onToggle(): void };

function PanelToggle({ icon, label, pressed, badge, quiet = false, onToggle }: PanelToggleProps) {
  return (
    <button type="button" aria-pressed={pressed} aria-label={label} title={label} className={`${DOCK.top} ${pressed ? DOCK.open : DOCK.quiet}`} onClick={onToggle}>
      <Icon name={icon} />
      {badge ? (
        <span className={`${TAG} absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full px-1 font-mono text-meta leading-5 font-semibold ${quiet ? "" : DOCK.on}`}>
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </button>
  );
}

type RoomHeaderProps = {
  slug: string;
  connection: Connection;
  invited: CopyResult;
  link: string;
  withoutCode: boolean;
  onInvite(): void;
  side: Side | undefined;
  onSide(side: Side | undefined): void;
  headcount: number;
  unread: number;
  more: readonly (readonly MoreItem[])[];
};

/** The slim header of a call: the room's name and my connection, the invitation, the side panels and the rest of the menu. */
export function RoomHeader({ slug, connection, invited, link, withoutCode, onInvite, side, onSide, headcount, unread, more }: RoomHeaderProps) {
  const t = useT();
  const copied = withoutCode ? `${t("invite.copied")}. ${t("invite.noCode")}` : t("invite.copied");
  return (
    <header className="grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-5">
      <span className="flex items-center gap-2 font-title text-lead text-fg max-sm:hidden" translate="no">
        <img src={clay.cameraTiny.src} width={32} height={Math.round((32 * clay.cameraTiny.height) / clay.cameraTiny.width)} alt="" draggable={false} />
        live
      </span>
      <div className="flex min-w-0 items-center gap-2 sm:max-w-[60vw] sm:gap-3">
        <h1 className="min-w-0 truncate font-title text-lead font-light" translate="no">
          {slug}
        </h1>
        <ConnectionStatus connection={connection} />
      </div>
      <div className="flex items-center gap-1 justify-self-end">
        <span className="relative">
          <button type="button" className={`${DOCK.topLabeled} ${DOCK.quiet}`} onClick={onInvite}>
            <Icon name="invite" />
            <span className="max-sm:sr-only">{t("invite.button")}</span>
          </button>
          <p role="status" className={`pointer-events-none absolute top-full right-0 z-(--layer-scrim) mt-2 w-max max-w-[calc(100vw-1.5rem)] text-small break-all ${invited === "idle" ? "" : `${FLOATING} arrive flex items-center gap-2 px-4 py-2`}`}>
            {invited === "copied" ? <Clay piece={clay.chainTiny} size="1.25rem" arrives lies className="pointer-events-auto" /> : null}
            {invited === "copied" ? copied : invited === "failed" ? t("invite.failed", { link }) : ""}
          </p>
        </span>
        <div role="group" aria-label={t("dock.panels")} className="flex items-center gap-1">
          <PanelToggle icon="people" label={t("side.people")} pressed={side === "people"} badge={headcount} quiet onToggle={() => onSide(side === "people" ? undefined : "people")} />
          <PanelToggle icon="chat" label={t("side.chat")} pressed={side === "chat"} badge={unread} onToggle={() => onSide(side === "chat" ? undefined : "chat")} />
        </div>
        <MoreMenu groups={more} />
      </div>
    </header>
  );
}
