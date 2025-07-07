import Link from "next/link";
import { reopen } from "@/app/p/[slug]/actions";
import type { Payer } from "@/lib/payments";
import type { Plan } from "@/lib/plans";
import { CostForm } from "./CostForm";
import { Payments } from "./Payments";
import { RemoveButton } from "./RemoveButton";

type Props = { plan: Plan; payers: Payer[]; cost: number };

/** For the host once the plan is settled. Friends must not see who has paid. */
export function SettledPanel({ plan, payers, cost }: Props) {
  return (
    <>
      <section className="panel">
        <h2>Money</h2>
        <CostForm slug={plan.slug} finalCost={plan.finalCost} />
        <Payments slug={plan.slug} title={plan.title} payers={payers} cost={cost} />
      </section>
      <form action={reopen}>
        <input type="hidden" name="slug" value={plan.slug} />
        <RemoveButton
          label="Change the decision"
          question="Open the voting again? Friends will no longer see this plan as confirmed."
        />
        <p>
          <Link href={`/p/${plan.slug}/manage`}>Manage or delete this plan</Link>
        </p>
      </form>
    </>
  );
}
