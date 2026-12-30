import { Fragment, memo, type ReactNode } from "react";

import { useT } from "../i18n/I18nProvider";
import { Clay, vars } from "../kit";
import { clay } from "../kit/clay-pieces";
import { AppLink } from "../routing/Navigation";
import { useServices } from "../services";
import { Typed } from "../ui/Typed";
import { Wordmark } from "../ui/Wordmark";

function Said({ order, mine, live, children }: { order: number; mine?: boolean; live?: boolean; children: ReactNode }) {
  return (
    <li data-mine={mine || undefined} style={vars({ "--order": order })}>
      <span className="live-said">
        {live ? <span className="live-dot pulse" /> : null}
        {children}
      </span>
    </li>
  );
}

const PROPS = {
  camera: [clay.camera, clay.cameraTiny],
  microphone: [clay.microphone, clay.microphoneTiny],
  key: [clay.key, clay.keyTiny],
} as const;

/** The object of clay that stands beside the pitch: a camera, a microphone at the door of a room, or a key when the room is private. */
export type Prop = keyof typeof PROPS;

/** What the product is, told as a conversation, with an object of clay standing beside it. */
export const Pitch = memo(function Pitch({ prop }: { prop: Prop | undefined }) {
  const t = useT();
  const host = new URL(useServices().origin).host;
  const [first, last] = [t("home.line1"), t("home.line2")];
  return (
    <section className="live-pitch">
      <AppLink href="/" className="live-home-link">
        <Wordmark />
        <span className="sr-only">{t("app.home")}</span>
      </AppLink>
      <div className="live-words">
        <h1>
          <span className="k-lines" style={vars({ "--longest": Math.max(first.length, last.length) })}>
            <Typed text={first} from={0.3} /> <Typed text={last} from={0.55} />{" "}
          </span>
          <span className="live-answer">{t("home.answer")}</span>
        </h1>
        <ul aria-hidden="true" className="live-chat">
          <Said order={0}>{t("home.chat1")}</Said>
          <Said order={1} mine>
            <span translate="no">{t("home.chat2", { host })}</span>
          </Said>
          <Said order={2}>{t("home.chat3")}</Said>
          <Said order={3} mine live>
            {t("home.chat4")}
          </Said>
        </ul>
        {prop ? (
          <Fragment key={prop}>
            <Clay piece={PROPS[prop][0]} className={`live-prop live-prop-${prop}`} arrives />
            <Clay piece={PROPS[prop][1]} className={`live-prop-tiny live-prop-${prop}`} arrives />
          </Fragment>
        ) : null}
      </div>
    </section>
  );
});
