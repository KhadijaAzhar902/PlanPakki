import { calendarFile } from "@/lib/calendar";
import { planUrl } from "@/lib/origin";
import { loadPlan } from "@/lib/session";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const plan = await loadPlan((await params).slug);
  if (!plan?.confirmed) return new Response("There is no confirmed plan here.", { status: 404 });
  return new Response(calendarFile(plan, plan.confirmed, await planUrl(plan.slug)), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="plan-pakki.ics"',
    },
  });
}
