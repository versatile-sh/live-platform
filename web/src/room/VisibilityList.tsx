import { useT } from "../i18n/I18nProvider";
import type { Person } from "../signal/protocol";
import { Avatar } from "../ui/Avatar";
import { CHIP } from "../ui/styles";
import { PARTS, type Seeing } from "./useSeeing";

type VisibilityListProps = {
  people: readonly Person[];
  photos: Readonly<Record<number, string>>;
  sees(pid: number): Seeing;
  see(pid: number, change: Partial<Seeing>): void;
};

/** What I see of each person, as a list of switches: their tile, their camera, their screen. */
export function VisibilityList({ people, photos, sees, see }: VisibilityListProps) {
  const t = useT();
  return (
    <>
      <p className="mb-3 text-small text-muted">{t("visibility.hint")}</p>
      <ul className="m-0 flex list-none flex-col p-0">
        {people.map((person) => (
          <li key={person.pid} className="flex flex-wrap items-center gap-3 border-b border-line py-3">
            <Avatar look={person.look} face={person.face} name={person.name} photo={photos[person.pid]} className="text-[2rem]" />
            <span className="min-w-0 flex-1 truncate text-small font-semibold" translate="no">
              {person.name}
            </span>
            <span role="group" aria-label={t("visibility.of", { name: person.name })} className="flex shrink-0 gap-1.5">
              {PARTS.map((part) => (
                <button key={part} type="button" aria-pressed={sees(person.pid)[part]} className={CHIP} onClick={() => see(person.pid, { [part]: !sees(person.pid)[part] })}>
                  {t(`visibility.${part}`)}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
