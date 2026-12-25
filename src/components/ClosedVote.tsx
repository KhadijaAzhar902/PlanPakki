import { formatDate } from "@/lib/dates";
import type { Option } from "@/lib/plans";
import type { Result } from "@/lib/tally";
import { Results } from "./Results";
import { Ticket } from "./Ticket";

type Props = { lastDay: string; options: Option[]; results: Map<string, Result>; voters: number };

/** The votes as they stood when time ran out. */
export function ClosedVote({ lastDay, options, results, voters }: Props) {
  return (
    <>
      <p>Voting ended on {formatDate(lastDay)}. The host decides now.</p>
      {options.map((option) => (
        <Ticket key={option.id} option={option}>
          <Results result={results.get(option.id)} voters={voters} />
        </Ticket>
      ))}
    </>
  );
}
