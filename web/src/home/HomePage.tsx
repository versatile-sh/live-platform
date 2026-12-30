import { useRef, useState, type AnimationEvent, type ReactNode } from "react";

import { useT } from "../i18n/I18nProvider";
import { cx, Icon } from "../kit";
import { LobbyPage } from "../lobby/LobbyPage";
import { AppLink } from "../routing/Navigation";
import { OptionsPlaceContext, type OptionsPlace } from "../ui/OptionsPane";
import { Social } from "../ui/Social";
import { button } from "../ui/styles";
import { EnterRoom } from "./EnterRoom";
import { FrontPalette } from "./FrontPalette";
import { Pitch, type Prop } from "./Pitch";

type View = "home" | "lobby" | "entry";
type Track = { view: View; from?: View; stop: 0 | 1 | 2 };
type HomePageProps = { view?: View; panel?: ReactNode; prop?: Prop | undefined };

function next(track: Track, view: View): Track {
  return { view, from: track.view, stop: view === "lobby" ? 1 : view === "entry" && track.view === "lobby" ? 2 : 0 };
}

/** Everything before a call, in two halves: what the product is, and a panel with the form that leads into a room, the open rooms (the lime half slides across and they arrive on it) or what a room asks at its door. A form's options take the left half while the form stays where it is. */
export function HomePage({ view = "home", panel, prop }: HomePageProps) {
  const t = useT();
  const [track, setTrack] = useState<Track>({ view, stop: view === "lobby" ? 1 : 0 });
  const [leaving, setLeaving] = useState<"lobby" | "entry" | undefined>();
  const [more, setMore] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const doorway = useRef<ReactNode>(null);
  if (view === "entry") doorway.current = panel;
  if (track.view !== view) {
    setTrack(next(track, view));
    setLeaving(track.view === "entry" || (track.view === "lobby" && view === "home") ? track.view : undefined);
    setMore(false);
  }
  const lobby = view === "lobby";
  const fromLobby = view === "entry" && track.stop === 2;
  const place = (shown: boolean): OptionsPlace => ({ open: shown && more, onOpen: shown ? setMore : () => undefined, target: slot });
  const gone = (which: "lobby" | "entry") => (event: AnimationEvent) => {
    if (event.target === event.currentTarget && leaving === which) setLeaving(undefined);
  };

  return (
    <main id="main" tabIndex={-1} className="live-front" data-view={view} data-stop={track.stop} data-more={more ? "" : undefined}>
      <div aria-hidden="true" className="live-belt">
        {[0, 1].map((pair) => (
          <div key={pair}>
            <div className="live-lime">
              <div />
              <div />
            </div>
          </div>
        ))}
      </div>
      <FrontPalette />
      <Pitch prop={prop} />
      <div className="live-side">
        <Social />
        <div className="live-place">
          {view === "entry" ? null : (
            <div inert={view !== "home"} className={cx("live-panel", view === "home" ? track.from && "slide-in-left" : "live-aside")}>
              <OptionsPlaceContext value={place(view === "home")}>
                <EnterRoom />
              </OptionsPlaceContext>
            </div>
          )}
          {lobby || fromLobby || leaving === "lobby" ? (
            <div inert={!lobby} className={cx("live-panel live-over live-over-top", leaving === "lobby" ? "slide-out-right" : "ride-in", fromLobby && "live-aside")} onAnimationEnd={gone("lobby")}>
              <LobbyPage active={lobby} />
            </div>
          ) : null}
          {view === "entry" || leaving === "entry" ? (
            <div inert={view !== "entry"} className={cx("live-panel live-over", leaving === "entry" ? "slide-out-right" : "ride-in")} onAnimationEnd={gone("entry")}>
              <OptionsPlaceContext value={place(view === "entry")}>
                <div>{view === "entry" ? panel : doorway.current}</div>
              </OptionsPlaceContext>
            </div>
          ) : null}
        </div>
        <AppLink href={view === "home" || fromLobby ? "/lobby" : "/"} {...button({ size: "sm" }, "live-next")}>
          {view === "home" ? null : <Icon name="arrow-left" />}
          {t(lobby ? "lobby.back" : view === "entry" ? "home.back" : "home.seeRooms")}
          {view === "home" ? <Icon name="arrow-right" /> : null}
        </AppLink>
      </div>
      <div className="live-cover">
        <div ref={setSlot} />
      </div>
    </main>
  );
}
