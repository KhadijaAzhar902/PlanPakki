import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DetailsForm } from "@/components/DetailsForm";
import { planOfHost } from "@/lib/session";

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
    </main>
  );
}
