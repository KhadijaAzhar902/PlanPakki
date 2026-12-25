import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await (await getDb()).execute("SELECT 1 FROM plans LIMIT 1");
    return new Response("ok");
  } catch (error) {
    // The reason belongs in the log. Visitors only learn that something is wrong.
    console.error("health check failed:", error);
    return new Response("no database", { status: 503 });
  }
}
