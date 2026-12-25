import type { Result } from "@/lib/tally";
import { Friend } from "./Friend";
import styles from "./Results.module.css";

type Props = { result?: Result; voters: number };

export function Results({ result, voters }: Props) {
  if (!result || voters === 0) return null;
  const { yes, maybe, no, open } = result;
  return (
    <div className={styles.results}>
      <p>
        Works for{" "}
        <strong>
          {yes.length} of {voters}
        </strong>
      </p>
      {yes.length + maybe.length > 0 && (
        <ul>
          {yes.map((name) => (
            <li key={name} className={styles.yes}>
              <Friend name={name} />
            </li>
          ))}
          {maybe.map((name) => (
            <li key={name} className={styles.maybe}>
              <Friend name={name} />: maybe
            </li>
          ))}
        </ul>
      )}
      {no.length > 0 && <p className="quiet">Not for {no.join(", ")}</p>}
      {open.length > 0 && <p className="quiet">Waiting for {open.join(", ")}</p>}
    </div>
  );
}
