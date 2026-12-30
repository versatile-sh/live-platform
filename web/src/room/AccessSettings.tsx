import { useId } from "react";

import { useT } from "../i18n/I18nProvider";
import { RoomCode } from "../ui/RoomCode";
import { WELL, button } from "../ui/styles";
import { Switch } from "../kit/form";

export type Access = "public" | "private";

type AccessSettingsProps = {
  access: Access;
  onAccess(access: Access): void;
  listed: boolean;
  onListed(listed: boolean): void;
  code: string | undefined;
  onRenew(): void;
  disabled?: boolean;
};

const CHOICE =
  "relative z-(--layer-raise) flex cursor-pointer flex-col gap-1 rounded-control px-4 py-3 text-start text-fg transition-colors duration-(--open) has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-fg";

/** A room's two settings: who may enter, as one sliding choice (public, or private behind a room code), and whether it shows in the open rooms. */
export function AccessSettings({ access, onAccess, listed, onListed, code, onRenew, disabled = false }: AccessSettingsProps) {
  const t = useT();
  const id = useId();
  return (
    <>
      <fieldset>
        <legend className="mb-1.5 text-small text-fg">{t("entry.accessLegend")}</legend>
        <div data-access={access} className={`${WELL} live-choice group/access relative grid grid-cols-2 p-1`}>
          <span aria-hidden="true" data-tone="pigment" className="k-slab absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] transition-transform duration-(--aside) ease-glide group-data-[access=private]/access:translate-x-full" />
          {(["public", "private"] as const).map((option) => (
            <label key={option} className={`${CHOICE} has-disabled:cursor-not-allowed has-disabled:opacity-60`}>
              <input type="radio" name={`${id}-access`} className="sr-only" checked={access === option} disabled={disabled} onChange={() => onAccess(option)} />
              <span className="font-title text-lead leading-none">{t(option === "public" ? "entry.accessPublic" : "entry.accessPrivate")}</span>
              <span className="text-meta">{t(option === "public" ? "home.publicHint" : "home.privateHint")}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`grid transition-[grid-template-rows,opacity] duration-(--aside) ease-glide ${access === "private" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div inert={access !== "private"} className="overflow-hidden">
          <div className="pt-4">
            {code === undefined ? (
              <div className={`${WELL} flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 pr-3 pl-5`}>
                <p role="status" className="m-0 min-w-0 flex-1 text-small">
                  {t("owner.codeUnknown")}
                </p>
                <button type="button" {...button({ size: "sm" })} disabled={disabled} onClick={onRenew}>
                  {t("home.newCode")}
                </button>
              </div>
            ) : (
              <RoomCode code={code} onRenew={onRenew} disabled={disabled} />
            )}
          </div>
        </div>
      </div>
      <div className={`grid transition-[grid-template-rows,opacity] duration-(--aside) ease-glide ${access === "public" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="m-0 pt-4 text-small text-muted">{t("home.publicNote")}</p>
        </div>
      </div>

      <div className="mt-4">
        <Switch checked={listed} onChange={onListed} disabled={disabled} label={t("entry.listed")} note={t(access === "private" ? "home.listedPrivateHint" : "home.listedHint")} />
      </div>
    </>
  );
}
