import type { Metadata } from "next";
import { ClaimHost } from "@/components/ClaimHost";

export const metadata: Metadata = { title: "Host link" };

export default async function HostLink({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className="stack">
      <h1>Host link</h1>
      <ClaimHost slug={(await params).slug} />
      <noscript>Host links need JavaScript.</noscript>
    </main>
  );
}
