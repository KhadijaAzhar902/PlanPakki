import { formatPkr } from "@/lib/money";

/** "Rs 1,800 for the 3 people who said yes" */
export function GroupCost({ cost, people }: { cost: number; people: number }) {
  if (cost === 0 || people < 2) return null;
  return (
    <p>
      {formatPkr(cost * people)} for the {people} people who said yes
    </p>
  );
}
