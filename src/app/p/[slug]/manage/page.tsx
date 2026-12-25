import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DetailsForm } from "@/components/DetailsForm";
import { OptionForm } from "@/components/OptionForm";
import { RemoveButton } from "@/components/RemoveButton";
import { today } from "@/lib/dates";
import { getDb } from "@/lib/db";
import { getIdeas } from "@/lib/ideas";
import { planOfHost } from "@/lib/session";
import { LIMITS } from "@/lib/validate";
import { getVoters } from "@/lib/votes";
import { dropIdea, dropOption, dropPlan, dropVoter } from "./actions";

export const metadata: Metadata = { title: "Manage your plan" };

export default async function ManagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plan = await planOfHost(slug);
  if (!plan) redirect(`/p/${encodeURIComponent(slug)}`);
  const db = await getDb();
  const voters = await getVoters(db, plan);
  const ideas = await getIdeas(db, plan);
  return (
    <main className="stack">
      <Link href={`/p/${plan.slug}`}>Back to {plan.title}</Link>
      <h1>Manage your plan</h1>
      <DetailsForm plan={plan} />
      {!plan.confirmed && (
        <section className="stack">
          <h2>Options</h2>
          {plan.options.map((option) => (
            <details key={option.id} className="fold">
              <summary>{option.title}</summary>
              <OptionForm slug={plan.slug} today={today()} option={option} />
              {plan.options.length > 2 && (
                <form action={dropOption}>
                  <input type="hidden" name="slug" value={plan.slug} />
                  <input type="hidden" name="option" value={option.id} />
                  <RemoveButton
                    label="Remove this option"
                    question={`Remove ${option.title} and its votes?`}
                  />
                </form>
              )}
            </details>
          ))}
          {ideas.map((idea) => (
            <details key={idea.id} className="fold">
              <summary>
                Idea from {idea.from}: {idea.title}
              </summary>
              {plan.options.length < LIMITS.options && (
                <OptionForm slug={plan.slug} today={today()} idea={idea} />
              )}
              <form action={dropIdea}>
                <input type="hidden" name="slug" value={plan.slug} />
                <input type="hidden" name="idea" value={idea.id} />
                <RemoveButton
                  label="Remove this idea"
                  question={`Remove the idea ${idea.title}?`}
                />
              </form>
            </details>
          ))}
          {plan.options.length < LIMITS.options && (
            <details className="fold">
              <summary>Add an option</summary>
              {/* The key empties the form once the option has been added */}
              <OptionForm key={plan.options.length} slug={plan.slug} today={today()} />
            </details>
          )}
        </section>
      )}
      {voters.length > 0 && (
        <section className="stack">
          <h2>Friends who voted</h2>
          <ul className="rows">
            {voters.map((voter) => (
              <li key={voter.id}>
                <span>{voter.name}</span>
                <form action={dropVoter}>
                  <input type="hidden" name="slug" value={plan.slug} />
                  <input type="hidden" name="voter" value={voter.id} />
                  <RemoveButton
                    label="Remove"
                    question={`Remove the vote of ${voter.name}? They can vote again.`}
                  />
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2>Delete the plan</h2>
        <p>This removes the plan, every name and every vote. It cannot be undone.</p>
        <form action={dropPlan}>
          <input type="hidden" name="slug" value={plan.slug} />
          <RemoveButton label="Delete this plan" question={`Delete ${plan.title} for good?`} />
        </form>
      </section>
    </main>
  );
}
