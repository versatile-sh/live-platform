import { Suspense, lazy, useState, useSyncExternalStore } from "react";

import { useLocale, useT } from "../i18n/I18nProvider";
import { Clay, cx, Icon } from "../kit";
import { clay } from "../kit/clay-pieces";
import { Segmented } from "../kit/segmented";
import { AppLink } from "../routing/Navigation";
import { useServices } from "../services";
import { ICON_BUTTON, SURFACE, button } from "../ui/styles";
import { RoomRow } from "./RoomRow";
import { RoomsDialog } from "./RoomsDialog";

const WorldMap = lazy(() => import("../map/WorldMap"));

const PREVIEW = 4;

function Nobody({ over }: { over?: boolean }) {
  const t = useT();
  return (
    <div className={cx(SURFACE, "live-nobody", over && "live-over-map arrive")}>
      <h3>{t("lobby.emptyTitle")}</h3>
      <p>{t("lobby.emptyBody")}</p>
      <AppLink href="/" {...button({ variant: "main" })}>
        <Icon name="video-camera" />
        {t("lobby.emptyAction")}
      </AppLink>
      <Clay piece={clay.binoculars} arrives />
    </div>
  );
}

/** The open rooms, drawn for the lime half: a short list or the map, each of which opens into a window with every room. They are asked of the server only when someone comes to see them. */
export function LobbyPage({ active = true }: { active?: boolean }) {
  const t = useT();
  const { lobby } = useServices();
  const state = useSyncExternalStore(lobby.subscribe, lobby.getSnapshot);
  const rooms = state.status === "loading" ? [] : state.rooms;
  const [view, setView] = useState<"list" | "map">("list");
  const [seenMap, setSeenMap] = useState(false);
  const [country, setCountry] = useState<string | undefined>();
  const [dialog, setDialog] = useState<"list" | "map" | undefined>();
  const names = new Intl.DisplayNames([useLocale()], { type: "region" });
  if (!active && dialog) setDialog(undefined);

  const counts = new Map<string, number>();
  for (const room of rooms) if (room.country) counts.set(room.country, (counts.get(room.country) ?? 0) + 1);
  const picked = country && counts.has(country) ? country : undefined;
  const empty = state.status === "ready" && rooms.length === 0;
  const note =
    state.status === "loading"
      ? t("lobby.loading")
      : state.status === "failed"
        ? t("lobby.error")
        : view === "map"
          ? counts.size > 0
            ? t("lobby.mapHint")
            : rooms.length > 0
              ? t("lobby.mapNone")
              : ""
          : rooms.length > 0
            ? t("lobby.intro")
            : "";

  return (
    <section aria-labelledby="listed" className="live-lobby">
      <div className="live-tint">
        <div className="live-lobby-head">
          <h2 id="listed">{t("lobby.heading")}</h2>
          <Segmented
            label={t("lobby.viewLabel")}
            value={view}
            onChange={(chosen) => {
              setView(chosen);
              if (chosen === "map") setSeenMap(true);
            }}
            choices={[
              { value: "list", label: t("lobby.viewList") },
              { value: "map", label: t("lobby.viewMap") },
            ]}
          />
        </div>
        <p role="status" className="live-lobby-note">
          {note}
        </p>
      </div>

      <div className="live-lobby-views">
        <div data-view={view}>
          <div role="group" aria-label={t("lobby.viewList")} inert={view !== "list"}>
            {empty ? (
              <Nobody />
            ) : (
              <>
                <ul className="live-rows">
                  {rooms.slice(0, PREVIEW).map((room) => (
                    <RoomRow key={room.slug} room={room} />
                  ))}
                </ul>
                {rooms.length > 0 ? (
                  <button type="button" {...button({}, "mt-4")} onClick={() => setDialog("list")}>
                    <Icon name="list" />
                    {t("lobby.viewAll", { count: rooms.length })}
                  </button>
                ) : null}
              </>
            )}
          </div>
          <div role="group" aria-label={t("lobby.viewMap")} inert={view !== "map"}>
            {seenMap ? (
              <>
                <div className="live-map">
                  <div className="live-tint">
                    <Suspense fallback={null}>
                      <WorldMap counts={counts} selected={picked} onSelect={setCountry} />
                    </Suspense>
                  </div>
                  {empty ? <Nobody over /> : null}
                  {picked ? (
                    <div role="dialog" aria-label={t("lobby.mapPicked", { country: names.of(picked) ?? picked })} className={`${SURFACE} live-country arrive`}>
                      <div>
                        <h3>{names.of(picked) ?? picked}</h3>
                        <button type="button" aria-label={t("lobby.mapClose")} className={ICON_BUTTON} onClick={() => setCountry(undefined)}>
                          <Icon name="x" />
                        </button>
                      </div>
                      <ul className="live-rows">
                        {rooms
                          .filter((room) => room.country === picked)
                          .map((room) => (
                            <RoomRow key={room.slug} room={room} />
                          ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
                {rooms.length > 0 ? (
                  <button type="button" {...button({}, "mt-4")} onClick={() => setDialog("map")}>
                    <Icon name="globe" />
                    {t("lobby.expandMap")}
                  </button>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </div>

      {dialog && active ? <RoomsDialog rooms={rooms} start={dialog} onClose={() => setDialog(undefined)} /> : null}
    </section>
  );
}
