import type { Answer, Voter } from "@/lib/answers";
import { formatDate } from "@/lib/dates";
import type { Option } from "@/lib/plans";
import { Friend } from "./Friend";
import styles from "./VoteTable.module.css";

const MARKS: Record<Answer, string> = { yes: "Yes", maybe: "Maybe", no: "No" };

export function VoteTable({ options, voters }: { options: Option[]; voters: Voter[] }) {
  if (voters.length < 2) return null;
  return (
    <details>
      <summary>See all votes in one table</summary>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrolling with the keyboard needs the focus */}
      <section className={styles.scroll} aria-label="All votes" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Friend</th>
              {options.map((option) => (
                <th key={option.id} scope="col">
                  {option.title}
                  <small>{formatDate(option.date)}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {voters.map((voter) => (
              <tr key={voter.id}>
                <th scope="row">
                  <Friend name={voter.name} />
                </th>
                {options.map(({ id }) => {
                  const answer = voter.answers[id];
                  return (
                    <td key={id} className={answer && styles[answer]}>
                      {answer ? MARKS[answer] : "Open"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </details>
  );
}
