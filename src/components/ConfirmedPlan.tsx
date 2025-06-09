import { googleCalendarUrl } from "@/lib/calendar";
import { mapsUrl } from "@/lib/maps";
import type { Option } from "@/lib/plans";
import type { Result } from "@/lib/tally";
import type { Language } from "@/lib/whatsapp";
import { Confetti } from "./Confetti";
import styles from "./ConfirmedPlan.module.css";
import { GroupCost } from "./GroupCost";
import { Results } from "./Results";
import { ShareMessage } from "./ShareMessage";
import { Ticket } from "./Ticket";

type Props = {
  title: string;
  exact: boolean;
  option: Option;
  options: Option[];
  results: Map<string, Result>;
  voters: number;
  texts: Record<Language, string>;
  url: string;
};

export function ConfirmedPlan({
  title,
  exact,
  option,
  options,
  results,
  voters,
  texts,
  url,
}: Props) {
  const others = options.filter((other) => other.id !== option.id);
  return (
    <>
      <section className={styles.confirmed} aria-label="Confirmed plan">
        <Confetti decision={option.id} />
        <p className={styles.stamp}>Pakki!</p>
        <Ticket option={option}>
          <GroupCost
            exact={exact}
            cost={option.cost}
            people={results.get(option.id)?.yes.length ?? 0}
          />
          <Results result={results.get(option.id)} voters={voters} />
        </Ticket>
      </section>
      <ShareMessage texts={texts} />
      <nav className={styles.links} aria-label="Useful links">
        <a href={`${url}/calendar.ics`}>Add to my calendar</a>
        <a
          href={googleCalendarUrl({ title }, option, url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Calendar
        </a>
        {option.place && (
          <a href={mapsUrl(option.place)} target="_blank" rel="noopener noreferrer">
            Find it on the map
          </a>
        )}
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
