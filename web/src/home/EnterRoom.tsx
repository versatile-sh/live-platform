import { useId, useState, type FormEvent } from "react";

import { checkName } from "../domain/name";
import { roomFromLink, shareLink } from "../domain/share-link";
import { checkSlug, normalizeSlug, randomSlug } from "../domain/slug";
import { useT } from "../i18n/I18nProvider";
import { Icon } from "../kit";
import { AccessSettings, type Access } from "../room/AccessSettings";
import { useNavigate } from "../routing/Navigation";
import { useServices } from "../services";
import { Field } from "../ui/Field";
import { withMotion } from "../ui/motion";
import { OptionsPane, useOptionsPane } from "../ui/OptionsPane";
import { button } from "../ui/styles";

function CreateRoom() {
  const t = useT();
  const navigate = useNavigate();
  const services = useServices();
  const { origin, nameMemory } = services;
  const host = new URL(origin).host;
  const more = useOptionsPane();
  const formId = useId();
  const [name, setName] = useState(() => nameMemory.read());
  const [room, setRoom] = useState("");
  const [access, setAccess] = useState<Access>("public");
  const [listed, setListed] = useState(true);
  const [code, setCode] = useState(() => services.generatePassword());
  const [problems, setProblems] = useState<{ name?: string; room?: string }>({});
  const [working, setWorking] = useState(false);
  const withPassword = access === "private";

  const createButton = (
    <button type="submit" form={formId} disabled={working} {...button({ variant: "main", size: "lg" }, "w-full")}>
      <Icon name="video-camera" />
      {working ? t("entry.working") : t("home.create")}
    </button>
  );

  async function create(event: FormEvent) {
    event.preventDefault();
    const where = checkSlug(room.trim() === "" ? randomSlug() : normalizeSlug(room));
    const who = checkName(name);
    const askAtTheDoor = !who.ok && who.problem === "empty" && !withPassword && listed;
    if (!where.ok || (!who.ok && !askAtTheDoor)) {
      setProblems({ ...(who.ok ? {} : { name: t(`entry.name.${who.problem}`) }), ...(where.ok ? {} : { room: t(`slug.${where.problem}`) }) });
      more.show();
      return;
    }
    if (!who.ok) {
      navigate(`/${where.slug}`);
      return;
    }
    setWorking(true);
    try {
      nameMemory.write(who.name);
      const derived = withPassword ? await services.derive(code, where.slug) : undefined;
      services.entryIntent.put(where.slug, {
        name: who.name,
        look: services.lookMemory.read(),
        face: services.faceMemory.read(),
        listed,
        ...(derived ? { verifier: derived.verifier, password: code } : {}),
      });
      withMotion("forward", () => navigate(`/${where.slug}`));
    } catch {
      setWorking(false);
    }
  }

  return (
    <form id={formId} aria-labelledby={`${formId}-title`} onSubmit={(event) => void create(event)} noValidate>
      <h2 id={`${formId}-title`} className="live-form-title">
        {t("home.formTitle")}
      </h2>
      <p className="live-form-intro">{t("home.formIntro")}</p>
      {createButton}
      <OptionsPane control={more} label={t("more.label")} back={t("home.back")} footer={createButton}>
        <Field
          form={formId}
          label={t("entry.nameLabel")}
          hint={t("home.nameHint")}
          error={problems.name}
          className="mb-3"
          value={name}
          autoComplete="nickname"
          maxLength={40}
          onChange={(event) => {
            setName(event.target.value);
            setProblems(({ room: kept }) => (kept ? { room: kept } : {}));
          }}
        />
        <Field
          form={formId}
          label={t("lobby.goLabel")}
          hint={t("home.addressHint")}
          error={problems.room}
          className="mb-3"
          mono
          prefix={
            <>
              <span className="hidden min-[26rem]:inline">{host}</span>/
            </>
          }
          value={room}
          placeholder={t("lobby.goPlaceholder")}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onChange={(event) => {
            setRoom(event.target.value);
            setProblems(({ name: kept }) => (kept ? { name: kept } : {}));
          }}
        />
        <AccessSettings access={access} onAccess={setAccess} listed={listed} onListed={setListed} code={code} onRenew={() => setCode(services.generatePassword())} />
        <p className="mt-4 mb-0 text-small text-muted">{t("home.settingsNote")}</p>
      </OptionsPane>
    </form>
  );
}

function JoinRoom() {
  const t = useT();
  const navigate = useNavigate();
  const host = new URL(useServices().origin).host;
  const [link, setLink] = useState("");
  const [problem, setProblem] = useState<string | undefined>();

  function join(event: FormEvent) {
    event.preventDefault();
    const { slug, password } = roomFromLink(link);
    if (!slug.ok) {
      setProblem(t(`slug.${slug.problem}`));
      return;
    }
    navigate(shareLink("", slug.slug, password || undefined));
  }

  return (
    <form onSubmit={join} noValidate className="live-got-link">
      <h2>{t("home.joinTitle")}</h2>
      <div>
        <Field
          label={t("home.joinLabel")}
          error={problem}
          mono
          value={link}
          placeholder={t("home.joinPlaceholder", { host })}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onChange={(event) => {
            setLink(event.target.value);
            setProblem(undefined);
          }}
        />
        <button type="submit" {...button()}>
          {t("lobby.goButton")}
          <Icon name="arrow-right" />
        </button>
      </div>
    </form>
  );
}

/** The home's panel: one button that creates a room with nothing typed, its name and settings one click away beside it, and a field that joins a room from its link or name. */
export function EnterRoom() {
  return (
    <div className="live-form">
      <CreateRoom />
      <JoinRoom />
    </div>
  );
}
