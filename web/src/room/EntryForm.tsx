import { useEffect, useId, useState, type FormEvent } from "react";

import type { RoomSummary } from "../api/rooms";
import { checkName } from "../domain/name";
import { useT } from "../i18n/I18nProvider";
import { useServices } from "../services";
import type { ErrorCode } from "../signal/protocol";
import type { JoinEntry } from "../session/session";
import { Icon } from "../kit";
import { Field } from "../ui/Field";
import { withMotion } from "../ui/motion";
import { button, QUIET_LINK, SURFACE } from "../ui/styles";
import { AccessSettings, type Access } from "./AccessSettings";

type EntryFormProps = {
  slug: string;
  room: RoomSummary;
  refusal?: ErrorCode;
  expired?: boolean;
  onEnter: (entry: JoinEntry) => void;
};

/** A room's doorway: a name and one button, plus the code of a private room that exists. A room about to be created is named by its address and shows its access right there. Entering moves the page forward. */
export function EntryForm({ slug, room, refusal, expired, onEnter }: EntryFormProps) {
  const t = useT();
  const services = useServices();
  const creating = !room.exists;
  const [invite] = useState(() => services.invite.read());
  const [kept] = useState(() => services.passMemory.read(slug));
  const [stored, setStored] = useState(kept);
  const [photo, setPhoto] = useState(() => kept?.face || undefined);
  const [passId, setPassId] = useState(() => kept?.pass);
  const [name, setName] = useState(() => kept?.name || services.nameMemory.read());
  const [access, setAccess] = useState<Access>(() => (creating && (services.readPasswordHash() || kept?.private) ? "private" : "public"));
  const [listed, setListed] = useState(invite.listed ?? kept?.listed ?? false);
  const [code, setCode] = useState(() => (creating ? services.readPasswordHash() || services.generatePassword() : services.readPasswordHash()));
  useEffect(() => {
    services.invite.forget();
    if (!invite.pass) return;
    let current = true;
    void services.takePass(invite.pass).then((pass) => {
      if (!current || !pass) return;
      services.nameMemory.write(pass.name);
      const fresh = { pass: invite.pass, name: pass.name, face: pass.face, private: pass.private, listed: pass.listed };
      services.passMemory.write(slug, fresh);
      setStored(fresh);
      setPassId(invite.pass);
      setName(pass.name);
      setPhoto(pass.face || undefined);
      if (creating) {
        setAccess(pass.private ? "private" : "public");
        setListed(pass.listed);
      }
    });
    return () => {
      current = false;
    };
  }, [services, invite, creating, slug]);
  const [problems, setProblems] = useState<{ name?: string; code?: string }>({});
  const [working, setWorking] = useState(false);
  const formId = useId();
  const needsCode = creating ? access === "private" : room.private;
  const full = room.exists && room.count >= room.capacity;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const who = checkName(name);
    const missingCode = needsCode && code.trim() === "";
    if (!who.ok || missingCode) {
      setProblems({ ...(who.ok ? {} : { name: t(`entry.name.${who.problem}`) }), ...(missingCode ? { code: t("password.required") } : {}) });
      return;
    }
    setWorking(true);
    services.nameMemory.write(who.name);
    if (passId && stored) services.passMemory.write(slug, { ...stored, pass: passId, name: who.name });
    const derived = needsCode ? await services.derive(code.trim(), slug) : undefined;
    services.forgetHash();
    const entry: JoinEntry = {
      name: who.name,
      look: services.lookMemory.read(),
      face: services.faceMemory.read(),
      ...(photo ? { photo } : {}),
      ...(passId ? { pass: passId } : {}),
      ...(derived ? { verifier: derived.verifier, password: code.trim() } : {}),
      ...(creating ? { listed } : {}),
    };
    withMotion("forward", () => onEnter(entry));
    setWorking(false);
  }

  return (
    <form id={formId} aria-labelledby={`${formId}-title`} onSubmit={(event) => void submit(event)} noValidate className="live-form live-door">
      <h2 id={`${formId}-title`} className="live-form-title">
        {creating ? t("entry.createTitle") : t("entry.joinTitle")}{" "}
        <span className="k-marked live-slug" translate="no">
          {slug}
        </span>
      </h2>
      <p className="live-form-intro">{creating ? t("entry.createIntro") : full ? t("entry.joinFull", { count: room.count, capacity: room.capacity }) : t("entry.joinPeople", { count: room.count, capacity: room.capacity })}</p>
      {expired ? <p className={`${SURFACE} live-expired`}>{t("ended.expired.body")}</p> : null}

      <Field
        label={t("entry.nameLabel")}
        hint={t("home.nameHint")}
        error={problems.name}
        value={name}
        autoComplete="nickname"
        maxLength={40}
        onChange={(event) => {
          setName(event.target.value);
          setProblems(({ code: kept }) => (kept ? { code: kept } : {}));
        }}
      />

      {!creating && room.private ? (
        <Field
          label={t("entry.passwordLabel")}
          hint={t("entry.passwordJoinHint")}
          error={problems.code}
          mono
          large
          value={code}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX"
          onChange={(event) => {
            setCode(event.target.value);
            setProblems(({ name: kept }) => (kept ? { name: kept } : {}));
          }}
        />
      ) : null}

      <p role="alert" className="k-field-error">
        {refusal ? t(`refused.${refusal}`) : ""}
      </p>
      {creating ? (
        <div>
          <AccessSettings access={access} onAccess={setAccess} listed={listed} onListed={setListed} code={code} onRenew={() => setCode(services.generatePassword())} />
        </div>
      ) : null}
      <button type="submit" disabled={working || full} {...button({ variant: "main", size: "lg" }, "w-full")}>
        <Icon name="video-camera" />
        {working ? t("entry.working") : creating ? t("entry.submitCreate") : t("entry.submitJoin")}
      </button>
      <p className="live-form-small">
        {t("entry.privacy")}{" "}
        <a href="/privacy" target="_blank" rel="noopener" className={QUIET_LINK}>
          {t("entry.privacyLink")}
        </a>
      </p>
    </form>
  );
}
