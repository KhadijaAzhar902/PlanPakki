import Link from "next/link";
import { Ticket } from "@/components/Ticket";

const example = {
  kind: "chai",
  title: "Chai and paratha",
  place: "Boat Basin, Karachi",
  date: "2027-05-08",
  time: "18:30",
  cost: 600,
} as const;

export default function Home() {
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
      <Ticket option={example}>
        <p className="quiet">Works for 5 of 6 friends</p>
      </Ticket>
    </main>
  );
}
