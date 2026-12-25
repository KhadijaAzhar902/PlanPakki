import type { Metadata } from "next";
import Link from "next/link";
import { CreateForm } from "@/components/CreateForm";
import { today } from "@/lib/dates";
import { hostToken, loadPlan } from "@/lib/session";
import { fromPlan, fromTemplate, TEMPLATES } from "@/lib/templates";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Make a plan" };

type Props = { searchParams: Promise<{ idea?: string | string[]; from?: string | string[] }> };

export default async function NewPlan({ searchParams }: Props) {
  const query = await searchParams;
  const idea = String(query.idea ?? "");
  const from = String(query.from ?? "");
  const old = from ? await loadPlan(from) : null;
  // Only the old host's own name is filled in again. Anybody else writes their own.
  const start = old
    ? fromPlan(old, (await hostToken(old)) ? old.hostName : "")
    : fromTemplate(idea);
  return (
    <main className="stack">
      <h1>What could we do?</h1>
      <p className="quiet">Add a few options. Your friends vote, and the best one wins.</p>
      <nav className={styles.ideas} aria-label="Start from an idea">
        {Object.entries(TEMPLATES).map(([name, { label }]) => (
          <Link
            key={name}
            href={`/new?idea=${name}`}
            aria-current={name === idea ? "true" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <CreateForm key={idea + from} today={today()} start={start} />
    </main>
  );
}
