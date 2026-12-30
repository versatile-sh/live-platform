import { useId, useState, type FormEvent, type KeyboardEvent } from "react";

import { EMOJI } from "../domain/links";
import { useT } from "../i18n/I18nProvider";
import { Icon } from "../ui/icons";
import { ICON_BUTTON, ICON_BUTTON_SOLID, SURFACE } from "../ui/styles";

const MAX = 500;

type ChatComposerProps = {
  /** What was being written, kept by the panel so it survives a change of tab. */
  kept: { text: string };
  ready: boolean;
  placeholder: string;
  onSend(text: string): boolean;
};

/** Where a message is written. Typing renders this box alone. */
export function ChatComposer({ kept, ready, placeholder, onSend }: ChatComposerProps) {
  const t = useT();
  const id = useId();
  const [draft, setDraft] = useState(kept.text);
  const [pickingEmoji, setPickingEmoji] = useState(false);

  function write(text: string) {
    kept.text = text;
    setDraft(text);
  }

  function send() {
    const text = draft.trim();
    if (text && ready && onSend(text)) write("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  return (
    <form onSubmit={submit} className="shrink-0 p-3">
      <label htmlFor={id} className="sr-only">
        {t("chat.label")}
      </label>
      {pickingEmoji ? (
        <div role="group" aria-label={t("chat.emoji")} className={`${SURFACE} swap-in mb-2 grid grid-cols-8 gap-0.5 p-2`}>
          {EMOJI.map((emoji) => (
            <button key={emoji} type="button" aria-label={emoji} className="grid aspect-square place-items-center rounded-key text-lead transition-colors duration-(--fade) hover:bg-wash-strong" onClick={() => write((draft + emoji).slice(0, MAX))}>
              {emoji}
            </button>
          ))}
        </div>
      ) : null}
      <div className="k-input flex h-auto items-end gap-1 py-1.5 pr-1.5 pl-4 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-1 has-[textarea:focus-visible]:outline-(--ring)">
        <textarea
          id={id}
          rows={1}
          value={draft}
          maxLength={MAX}
          disabled={!ready}
          placeholder={placeholder}
          className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-body leading-snug text-fg placeholder:text-muted focus-visible:outline-none disabled:opacity-50 [field-sizing:content]"
          onChange={(event) => write(event.target.value)}
          onKeyDown={onKey}
        />
        <button type="button" aria-expanded={pickingEmoji} aria-label={t("chat.emoji")} title={t("chat.emoji")} disabled={!ready} className={ICON_BUTTON} onClick={() => setPickingEmoji((open) => !open)}>
          <span aria-hidden="true" className="text-body leading-none">☺</span>
        </button>
        <button type="submit" disabled={!ready || draft.trim() === ""} aria-label={t("chat.send")} className={ICON_BUTTON_SOLID}>
          <Icon name="send" className="size-4" />
        </button>
      </div>
    </form>
  );
}
