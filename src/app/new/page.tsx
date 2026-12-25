import type { Metadata } from "next";
import { CreateForm } from "@/components/CreateForm";
import { today } from "@/lib/dates";

export const metadata: Metadata = { title: "Make a plan" };

export default function NewPlan() {
  return (
    <main className="stack">
      <h1>What could we do?</h1>
      <p className="quiet">Add a few options. Your friends vote, and the best one wins.</p>
      <CreateForm today={today()} />
    </main>
  );
}
