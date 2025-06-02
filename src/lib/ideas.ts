import type { Client } from "@libsql/client";
import { newId } from "./ids";
import type { Plan } from "./plans";
import { LIMITS } from "./validate";

export type NewIdea = { title: string; place: string };
export type Idea = NewIdea & { id: string; from: string };

/** Returns false when the plan is settled or already has a lot of ideas. */
export async function addIdea(
  db: Client,
  plan: Plan,
  voterId: string,
  idea: NewIdea,
): Promise<boolean> {
  const { rowsAffected } = await db.execute({
    sql: `INSERT INTO ideas (id, voter_id, title, place, created_at)
      SELECT ?, voters.id, ?, ?, ? FROM voters JOIN plans ON plans.id = plan_id
      WHERE voters.id = ? AND plans.id = ? AND confirmed_option_id IS NULL
        AND (SELECT count(*) FROM ideas JOIN voters AS others ON others.id = voter_id
          WHERE others.plan_id = plans.id) < ?`,
    args: [newId(), idea.title, idea.place, Date.now(), voterId, plan.id, LIMITS.ideas],
  });
  return rowsAffected === 1;
}

export async function getIdeas(db: Client, plan: Plan): Promise<Idea[]> {
  const { rows } = await db.execute({
    sql: `SELECT ideas.id, title, place, name FROM ideas JOIN voters ON voters.id = voter_id
      WHERE plan_id = ? ORDER BY ideas.created_at, ideas.rowid`,
    args: [plan.id],
  });
  return rows.map((row) => ({
    id: row.id as string,
    title: row.title as string,
    place: row.place as string,
    from: row.name as string,
  }));
}

export async function removeIdea(db: Client, plan: Plan, id: string): Promise<void> {
  await db.execute({
    sql: `DELETE FROM ideas WHERE id = ?
      AND voter_id IN (SELECT id FROM voters WHERE plan_id = ?)`,
    args: [id, plan.id],
  });
}
