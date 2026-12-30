import { vars } from "../kit";

const STEP = 0.08;

/** A line whose words write themselves in on the first load of the site, one after the other, starting at `from` seconds. */
export function Typed({ text, from }: { text: string; from: number }) {
  const words = text.split(" ");
  return (
    <span>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="live-typed" style={vars({ "--at": `${(from + index * STEP).toFixed(2)}s` })}>
          {word}
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
