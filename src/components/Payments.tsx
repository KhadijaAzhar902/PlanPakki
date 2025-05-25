import { markPaid } from "@/app/p/[slug]/actions";
import { formatPkr } from "@/lib/money";
import type { Payer } from "@/lib/payments";
import { SubmitButton } from "./SubmitButton";

type Props = { slug: string; payers: Payer[]; cost: number };

export function Payments({ slug, payers, cost }: Props) {
  if (cost === 0 || payers.length === 0) return null;
  const paid = payers.filter((payer) => payer.paid).length;
  return (
    <>
      <p>
        <strong>{paid === 0 ? "Nothing" : formatPkr(paid * cost)}</strong> of{" "}
        {formatPkr(payers.length * cost)} collected. Only you can see this list.
      </p>
      <ul className="rows">
        {payers.map((payer) => (
          <li key={payer.id}>
            <span>
              {payer.name}
              {payer.paid && ": paid"}
            </span>
            <form action={markPaid}>
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="voter" value={payer.id} />
              <input type="hidden" name="paid" value={payer.paid ? "no" : "yes"} />
              <SubmitButton plain>
                {payer.paid ? "Undo" : "Paid"}
                <span className="unseen"> for {payer.name}</span>
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
