import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DetailsForm } from "@/components/DetailsForm";
import { OptionForm } from "@/components/OptionForm";
import { today } from "@/lib/dates";
import { planOfHost } from "@/lib/session";
import { LIMITS } from "@/lib/validate";

export const metadata: Metadata = { title: "Manage your plan" };

export default async function ManagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plan = await planOfHost(slug);
  if (!plan) redirect(`/p/${encodeURIComponent(slug)}`);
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
    </main>
  );
}
