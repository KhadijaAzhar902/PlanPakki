import type { Client } from "@libsql/client";
import { getComments } from "./comments";
import { getIdeas } from "./ideas";
import { hashToken } from "./ids";
import type { Plan } from "./plans";
import { getVoters } from "./votes";

/**
 * Everything that everybody with the link can see, and a version that changes whenever any of it
 * does. Payments are not part of that.
 */
export async function loadOverview(db: Client, plan: Plan) {
  const [voters, ideas, comments, spins] = await Promise.all([
    getVoters(db, plan),
    getIdeas(db, plan),
    getComments(db, plan),
    db.execute({ sql: "SELECT tie FROM spins WHERE plan_id = ? ORDER BY tie", args: [plan.id] }),
  ]);
  const ties = spins.rows.map((row) => row.tie);
  const version = hashToken(JSON.stringify([plan, voters, ideas, comments, ties])).slice(0, 16);
  return { voters, ideas, comments, version };
}

export async function planVersion(db: Client, plan: Plan): Promise<string> {
  return (await loadOverview(db, plan)).version;
}
