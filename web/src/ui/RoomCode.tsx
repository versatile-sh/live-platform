import { useState } from "react";

import { useT } from "../i18n/I18nProvider";
import { useServices } from "../services";
import { WELL, button } from "./styles";

const SMALL = button({ size: "sm" });

/** A room code shown large in an ink bubble, to be read aloud or copied, with a way to draw another. */
export function RoomCode({ code, onRenew, disabled = false }: { code: string; onRenew(): void; disabled?: boolean }) {
  const t = useT();
  const { clipboard } = useServices();
  const [copied, setCopied] = useState(false);
  return (
    <div className={`${WELL} flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 pr-3 pl-5`}>
      <output aria-label={t("entry.passwordLabel")} className="font-mono text-lead tracking-(--track-code) whitespace-nowrap" translate="no">
        {code}
      </output>
      <span className="flex gap-1.5">
        <button
          type="button"
          {...SMALL}
          disabled={disabled}
          onClick={() => {
            setCopied(false);
            onRenew();
          }}
        >
          {t("home.newCode")}
        </button>
        <button type="button" {...button({ size: "sm" }, "w-[5.5rem]")} onClick={() => void clipboard.write(code).then((done) => setCopied(done))}>
          {copied ? t("entry.copied") : t("entry.copy")}
        </button>
      </span>
    </div>
  );
}
