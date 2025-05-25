import { markPaid } from "@/app/p/[slug]/actions";
import { formatPkr } from "@/lib/money";
import type { Payer } from "@/lib/payments";
import { paymentText } from "@/lib/whatsapp";
import { SubmitButton } from "./SubmitButton";
import { WhatsAppLink } from "./WhatsAppLink";

type Props = { slug: string; title: string; payers: Payer[]; cost: number };

export function Payments({ slug, title, payers, cost }: Props) {
  if (cost === 0 || payers.length === 0) return null;
  const open = payers.filter((payer) => !payer.paid).map((payer) => payer.name);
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
      {open.length > 0 && (
        <>
          <WhatsAppLink text={paymentText({ title }, open, cost, "en")}>
            Send a reminder
          </WhatsAppLink>
          <WhatsAppLink text={paymentText({ title }, open, cost, "ur")}>
            Send it in Roman Urdu
          </WhatsAppLink>
        </>
      )}
    </>
  );
}
