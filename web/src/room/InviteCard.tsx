import { useId } from "react";

import { useT } from "../i18n/I18nProvider";
import { Clay, Icon } from "../kit";
import { clay } from "../kit/clay-pieces";
import { SURFACE, WELL, button } from "../ui/styles";
import type { CopyResult } from "../ui/useCopy";

/** What the stage shows beside me while nobody else is in the room: the link to send, and a button that copies it and says so. */
export function InviteCard({ link, copied, onCopy, withoutCode = false }: { link: string; copied: CopyResult; onCopy(): void; withoutCode?: boolean }) {
  const t = useT();
  const id = useId();
  return (
    <li aria-labelledby={id} className={`${SURFACE} arrive @container-size flex size-full min-w-0 flex-col items-center justify-center-safe gap-3 overflow-auto p-5 text-center *:shrink-0 sm:p-8`}>
      <div className="[@container(height<24rem)]:hidden">
        <Clay piece={clay.camera} size="clamp(4.5rem, 24cqmin, 8rem)" />
      </div>
      <p className="m-0 font-mono text-meta text-muted">{t("room.waiting")}</p>
      <h2 id={id} className="m-0 font-title text-h3 font-light">
        {t("invite.aloneTitle")}
      </h2>
      <p className="m-0 text-muted [@container(height<18rem)]:hidden">{t("invite.aloneBody")}</p>
      <p className={`${WELL} m-0 w-full truncate px-3.5 py-2.5 font-mono text-small`} translate="no">
        {link}
      </p>
      {withoutCode ? <p className="text-small text-muted">{t("invite.noCode")}</p> : null}
      <button type="button" {...button({ variant: "main" }, "min-w-40")} onClick={onCopy}>
        <Icon name="link" />
        {copied === "copied" ? t("invite.copied") : t("invite.copy")}
      </button>
    </li>
  );
}
