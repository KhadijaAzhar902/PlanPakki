import { getDb } from "@/lib/db";
import { loadPlan } from "@/lib/session";
import { planVersion } from "@/lib/version";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const plan = await loadPlan((await params).slug);
  // A deleted plan answers too, so that open pages reload and explain what happened
  const version = plan ? await planVersion(await getDb(), plan) : "gone";
  return new Response(version, { headers: { "Cache-Control": "no-store" } });
}
