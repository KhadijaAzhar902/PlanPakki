import type { Client } from "@libsql/client";
import { getComments } from "./comments";
import { getIdeas } from "./ideas";
import { hashToken } from "./ids";
import type { Plan } from "./plans";
import { getVoters } from "./votes";

/** Changes whenever something changes that everybody can see. Payments are not part of that. */
export async function planVersion(db: Client, plan: Plan): Promise<string> {
  const [voters, ideas, comments, spins] = await Promise.all([
    getVoters(db, plan),
    getIdeas(db, plan),
    getComments(db, plan),
    db.execute({ sql: "SELECT tie FROM spins WHERE plan_id = ? ORDER BY tie", args: [plan.id] }),
  ]);
  const ties = spins.rows.map((row) => row.tie);
  return hashToken(JSON.stringify([plan, voters, ideas, comments, ties])).slice(0, 16);
}
