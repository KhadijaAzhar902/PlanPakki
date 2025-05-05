import type { Option } from "@/lib/plans";

type Props = { leaders: Option[]; voters: number };

const list = new Intl.ListFormat("en", { type: "conjunction" });

/** One sentence about how the vote is going. */
export function Standing({ leaders, voters }: Props) {
  const [first] = leaders;
  if (voters === 0) return <p className="standing">No votes yet. Be the first!</p>;
  if (!first) return <p className="standing">Nothing works for anyone yet.</p>;
  if (leaders.length === 1) {
    return (
      <p className="standing">
        <strong>{first.title}</strong> works for the most people.
      </p>
    );
  }
  return (
    <p className="standing">
      It’s a tie between <strong>{list.format(leaders.map((option) => option.title))}</strong>.
    </p>
  );
}
