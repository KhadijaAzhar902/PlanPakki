import type { Option } from "@/lib/plans";
import type { Result } from "@/lib/tally";
import styles from "./ConfirmedPlan.module.css";
import { Results } from "./Results";
import { Ticket } from "./Ticket";
import { WhatsAppLink } from "./WhatsAppLink";

type Props = {
  option: Option;
  options: Option[];
  results: Map<string, Result>;
  voters: number;
  shareText: string;
  url: string;
};

export function ConfirmedPlan({ option, options, results, voters, shareText, url }: Props) {
  const others = options.filter((other) => other.id !== option.id);
  return (
    <>
      <section className={styles.confirmed} aria-label="Confirmed plan">
        <p className={styles.stamp}>Pakki!</p>
        <Ticket option={option}>
          <Results result={results.get(option.id)} voters={voters} />
        </Ticket>
      </section>
      <WhatsAppLink text={shareText}>Share on WhatsApp</WhatsAppLink>
      <nav className={styles.links} aria-label="Useful links">
        <a href={`${url}/calendar.ics`}>Add to my calendar</a>
      </nav>
      <details>
        <summary>See the other options</summary>
        <div className="stack">
          {others.map((other) => (
            <Ticket key={other.id} option={other}>
              <Results result={results.get(other.id)} voters={voters} />
            </Ticket>
          ))}
        </div>
      </details>
    </>
  );
}
