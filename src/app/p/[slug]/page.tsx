import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Ticket } from "@/components/Ticket";
import { loadPlan } from "@/lib/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = await loadPlan((await params).slug);
  return { title: plan?.title ?? "Plan not found" };
}

export default async function PlanPage({ params }: Props) {
  const plan = await loadPlan((await params).slug);
  if (!plan) notFound();
  return (
    <main className="stack">
      <div>
        <h1>{plan.title}</h1>
        <p className="quiet">Planned by {plan.hostName}</p>
      </div>
      {plan.note && <p>“{plan.note}”</p>}
      {plan.options.map((option) => (
        <Ticket key={option.id} option={option} />
      ))}
    </main>
  );
}
