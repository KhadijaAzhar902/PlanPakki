import { formatPkr } from "@/lib/money";

/** "About Rs 1,800 for the 3 people who said yes" */
export function GroupCost({
  exact,
  cost,
  people,
}: {
  exact: boolean;
  cost: number;
  people: number;
}) {
  if (cost === 0 || people < 2) return null;
  return (
    <p>
      {exact ? "" : "About "}
      {formatPkr(cost * people)} for the {people} people who said yes
    </p>
  );
}
