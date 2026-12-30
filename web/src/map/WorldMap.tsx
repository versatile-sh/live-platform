import type { KeyboardEvent } from "react";

import { useLocale, useT } from "../i18n/I18nProvider";
import { COUNTRIES, UNCODED, WORLD_SIZE } from "./world";

type WorldMapProps = {
  counts: ReadonlyMap<string, number>;
  selected: string | undefined;
  onSelect(code: string | undefined): void;
};

/** The world in quiet outline: countries with open rooms are solid and can be picked, the rest is a faint outline of land. */
export default function WorldMap({ counts, selected, onSelect }: WorldMapProps) {
  const t = useT();
  const names = new Intl.DisplayNames([useLocale()], { type: "region" });
  const open = Object.keys(COUNTRIES).filter((code) => counts.has(code));
  const quiet = Object.keys(COUNTRIES).filter((code) => !counts.has(code));

  function onKey(event: KeyboardEvent, code: string) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect(selected === code ? undefined : code);
  }

  return (
    <svg viewBox={`0 0 ${WORLD_SIZE.width} ${WORLD_SIZE.height}`} role="group" aria-label={t("lobby.mapLabel")} className="h-auto w-full">
      <path d={UNCODED} className="fill-wash-strong" />
      {quiet.map((code) => (
        <path key={code} d={COUNTRIES[code]} className="fill-wash-strong" />
      ))}
      {open.map((code) => (
        <path
          key={code}
          d={COUNTRIES[code]}
          role="button"
          tabIndex={0}
          aria-pressed={selected === code}
          aria-label={t("lobby.mapCountry", { country: names.of(code) ?? code, count: counts.get(code) ?? 0 })}
          className={`country ${selected && selected !== code ? "fill-accent/45 hover:fill-accent" : "fill-accent"}`}
          onClick={() => onSelect(selected === code ? undefined : code)}
          onKeyDown={(event) => onKey(event, code)}
        />
      ))}
    </svg>
  );
}
