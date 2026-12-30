import { Suspense, lazy, useId, useState } from "react";

import type { RoomSummary } from "../api/rooms";
import { useLocale, useT } from "../i18n/I18nProvider";
import { Clay } from "../kit";
import { clay } from "../kit/clay-pieces";
import { Segmented } from "../kit/segmented";
import { Sheet } from "../ui/Sheet";
import { CHIP } from "../ui/styles";
import { RoomRow } from "./RoomRow";

const WorldMap = lazy(() => import("../map/WorldMap"));

type RoomsDialogProps = { rooms: readonly RoomSummary[]; start: "list" | "map"; onClose(): void };

/** Every open room in one window, with a search, and the map beside the rooms of the country picked on it. */
export function RoomsDialog({ rooms, start, onClose }: RoomsDialogProps) {
  const t = useT();
  const id = useId();
  const [view, setView] = useState(start);
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState<string | undefined>();
  const names = new Intl.DisplayNames([useLocale()], { type: "region" });

  const counts = new Map<string, number>();
  for (const room of rooms) if (room.country) counts.set(room.country, (counts.get(room.country) ?? 0) + 1);
  const picked = country && counts.has(country) ? country : undefined;
  const needle = query.trim().toLowerCase();
  const found = rooms.filter((room) => room.slug.includes(needle) && (view === "list" || !picked || room.country === picked));
  const none = (
    <div role="status" className="grid justify-items-center gap-4 py-4 text-center">
      <p className="m-0">{t(rooms.length === 0 ? "lobby.emptyTitle" : "lobby.noMatch")}</p>
      <Clay piece={clay.magnifier} size="5rem" arrives />
    </div>
  );
  const list = (
    <ul className="live-rows m-0 flex list-none flex-col gap-3 p-0">
      {found.map((room) => (
        <RoomRow key={room.slug} room={room} />
      ))}
    </ul>
  );

  return (
    <Sheet title={t("lobby.heading")} closeLabel={t("lobby.close")} onClose={onClose} wide className="live-sheet-rooms">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          fill
          label={t("lobby.viewLabel")}
          className="w-48"
          value={view}
          onChange={setView}
          choices={[
            { value: "list", label: t("lobby.viewList") },
            { value: "map", label: t("lobby.viewMap") },
          ]}
        />
        <label htmlFor={`${id}-search`} className="sr-only">
          {t("lobby.search")}
        </label>
        <input id={`${id}-search`} type="search" value={query} placeholder={t("lobby.searchPlaceholder")} autoComplete="off" spellCheck={false} className="k-input min-w-48 flex-1 font-mono!" onChange={(event) => setQuery(event.target.value)} />
      </div>

      {view === "list" ? (
        <div key="list" className="swap-from-left min-h-64">
          {found.length > 0 ? list : none}
        </div>
      ) : (
        <div key="map" className="swap-from-right grid min-h-64 items-start gap-5 lg:grid-cols-[3fr_2fr]">
          <div className="max-lg:hidden">
            <Suspense fallback={null}>
              <WorldMap counts={counts} selected={picked} onSelect={setCountry} />
            </Suspense>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={!picked} className={CHIP} onClick={() => setCountry(undefined)}>
                {t("lobby.all")}
              </button>
              {[...counts.keys()].sort().map((code) => (
                <button key={code} type="button" aria-pressed={picked === code} className={CHIP} onClick={() => setCountry(code)}>
                  {names.of(code) ?? code}
                </button>
              ))}
            </div>
            {found.length > 0 ? list : none}
          </div>
        </div>
      )}
    </Sheet>
  );
}
