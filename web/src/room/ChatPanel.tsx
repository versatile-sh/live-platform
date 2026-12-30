import { useState } from "react";

import { useLocale, useT } from "../i18n/I18nProvider";
import { linkify } from "../domain/links";
import { clay } from "../kit/clay-pieces";
import { Segmented } from "../kit/segmented";
import type { ChatLine } from "../session/session";
import type { Person } from "../signal/protocol";
import { Avatar } from "../ui/Avatar";
import { Empty } from "../ui/Empty";
import { Icon } from "../ui/icons";
import { DOCK, ICON_BUTTON, SURFACE, TAG } from "../ui/styles";
import { ChatComposer } from "./ChatComposer";

type ChatPanelProps = {
  lines: readonly ChatLine[];
  me: number | undefined;
  people: readonly Person[];
  photos: Readonly<Record<number, string>>;
  canSend: boolean;
  peer: number | undefined;
  onPeer(pid: number | undefined): void;
  privately: boolean;
  onPrivately(privately: boolean): void;
  /** How many private lines from each person I have not read yet, by participant id. */
  unread: Readonly<Record<number, number>>;
  onSay(text: string, to?: number, image?: string): boolean;
};

function intoView(element: HTMLLIElement | null) {
  element?.scrollIntoView?.({ block: "end" });
}

/** The room's conversation as bubbles: mine on the right in lime, the others on the left, newest at the bottom and kept in view. */
export function ChatPanel({
  lines: all,
  me,
  people,
  photos,
  canSend,
  peer,
  onPeer,
  privately,
  onPrivately,
  unread,
  onSay,
}: ChatPanelProps) {
  const t = useT();
  const clock = new Intl.DateTimeFormat(useLocale(), {
    hour: "2-digit",
    minute: "2-digit",
  });
  const waiting = Object.values(unread).reduce((sum, count) => sum + count, 0);
  const [kept] = useState(() => ({ text: "" }));
  const others = people.filter((person) => person.pid !== me);
  const target = privately
    ? others.find((person) => person.pid === peer)
    : undefined;
  const lines = privately
    ? all.filter(
        (line) =>
          line.to !== undefined &&
          target !== undefined &&
          (line.pid === target.pid || line.to === target.pid),
      )
    : all.filter((line) => line.to === undefined);
  const picking = privately && target === undefined;
  const ready = canSend && !picking;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pt-3">
        <Segmented
          fill
          label={t("chat.audience")}
          value={privately ? "private" : "room"}
          onChange={(next) => onPrivately(next === "private")}
          choices={[
            { value: "room", label: t("chat.room") },
            { value: "private", label: waiting > 0 ? `${t("chat.private")} · ${waiting}` : t("chat.private") },
          ]}
        />
        {target ? (
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              aria-label={t("chat.others")}
              className={ICON_BUTTON}
              onClick={() => onPeer(undefined)}
            >
              <Icon name="back" className="size-4" />
            </button>
            <Avatar
              look={target.look}
              face={target.face}
              name={target.name}
              photo={photos[target.pid]}
              className="text-[1.75rem]"
            />
            <span
              className="min-w-0 truncate text-small font-semibold"
              translate="no"
            >
              {target.name}
            </span>
          </div>
        ) : null}
      </div>
      <div key={privately ? "private" : "room"} className={`flex min-h-0 flex-1 flex-col ${privately ? "swap-from-right" : "swap-from-left"}`}>
      <div key={target ? `to-${target.pid}` : "all"} className="arrive flex min-h-0 flex-1 flex-col">
      {picking ? (
        others.length === 0 ? (
          <Empty piece={clay.binoculars}>{t("chat.nobody")}</Empty>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-3 pt-3 pb-3">
            <p className="px-1 pb-2 text-small text-muted">{t("chat.pick")}</p>
            <ul
              aria-label={t("chat.with")}
              className="no-scrollbar -mx-2 -mb-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pt-1 pb-4"
            >
              {others.map((person) => (
                <li key={person.pid}>
                  <button
                    type="button"
                    className="k-button h-14 w-full justify-start gap-3 px-3 text-start font-semibold"
                    onClick={() => onPeer(person.pid)}
                  >
                    <Avatar
                      look={person.look}
                      face={person.face}
                      name={person.name}
                      photo={photos[person.pid]}
                      className="text-[2rem]"
                    />
                    <span className="min-w-0 flex-1 truncate" translate="no">
                      {person.name}
                    </span>
                    {(unread[person.pid] ?? 0) > 0 ? (
                      <span className={`${TAG} ${DOCK.on} grid min-w-5 place-items-center rounded-full px-1 font-mono text-meta leading-5 font-semibold`}>
                        {(unread[person.pid] ?? 0)}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )
      ) : (
        <>
          {lines.length === 0 ? (
            <Empty piece={clay.envelope}>{t(target ? "chat.emptyPrivate" : "chat.empty")}</Empty>
          ) : (
            <ol
              aria-label={t("chat.log")}
              aria-live="polite"
              className="chat-log flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-3"
              onScroll={(event) => event.currentTarget.toggleAttribute("data-above", event.currentTarget.scrollTop > 0)}
            >
              {lines.map((line, index) => {
                const mine = line.pid === me;
                const follows = lines[index - 1]?.pid === line.pid;
                return (
                  <li
                    key={line.id}
                    ref={index === lines.length - 1 ? intoView : undefined}
                    className={`arrive flex flex-col ${mine ? "items-end" : "items-start"} ${follows ? "" : "mt-2.5"}`}
                  >
                    {follows ? null : (
                      <span className="mb-1 px-1 text-meta text-muted">
                        <span className="font-semibold text-fg" translate="no">
                          {mine ? t("room.you") : line.name}
                        </span>{" "}
                        <time
                          dateTime={new Date(line.at).toISOString()}
                          className="font-mono"
                        >
                          {clock.format(line.at)}
                        </time>
                      </span>
                    )}
                    <span
                      className={`${SURFACE} selectable max-w-[85%] px-3.5 py-2 text-small break-words whitespace-pre-wrap ${mine ? DOCK.on : ""}`}
                    >
                      {line.image ? <img src={line.image} alt={t("chat.picture", { name: line.name })} className={`block max-h-44 max-w-full rounded-key ${line.text ? "mb-1.5" : ""}`} /> : null}
                      {linkify(line.text).map((piece, at) =>
                        piece.href ? (
                          <a key={at} href={piece.href} target="_blank" rel="noreferrer noopener" className="underline decoration-current/50 underline-offset-2 hover:decoration-current">
                            {piece.text}
                          </a>
                        ) : (
                          piece.text
                        ),
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          <ChatComposer
            kept={kept}
            ready={ready}
            placeholder={target ? t("chat.placeholderTo", { name: target.name }) : t("chat.placeholder")}
            onSend={(text) => onSay(text, target?.pid)}
          />
        </>
      )}
      </div>
      </div>
    </div>
  );
}
