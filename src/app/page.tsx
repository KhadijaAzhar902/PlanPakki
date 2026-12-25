import Link from "next/link";
import { Ticket } from "@/components/Ticket";
import { myPlans } from "@/lib/session";

const example = {
  kind: "chai",
  title: "Chai and paratha",
  place: "Boat Basin, Karachi",
  date: "2027-05-08",
  time: "18:30",
  cost: 600,
} as const;

export default async function Home() {
  const plans = await myPlans();
  return (
    <main className="stack">
      <h1>Stop asking “toh kya scene hai?”</h1>
      <p>
        Put your ideas in one place, send the link to the group, and let everyone vote. Nobody needs
        an account.
      </p>
      <Link className="button" href="/new">
        Make a plan
      </Link>
      {plans.length > 0 && (
        <section>
          <h2>Your plans on this device</h2>
          <ul className="rows">
            {plans.map((plan) => (
              <li key={plan.slug}>
                <Link href={`/p/${plan.slug}`}>{plan.title}</Link>
                {plan.settled && <span className="quiet">Pakki</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Ticket option={example}>
        <p className="quiet">Works for 5 of 6 friends</p>
      </Ticket>
    </main>
  );
}
