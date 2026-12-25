import type { Client } from "@libsql/client";
import { newId } from "./ids";
import type { Plan } from "./plans";
import { LIMITS } from "./validate";

export type Comment = { id: string; voterId: string; from: string; text: string };

/** Friends can still talk after the plan is settled. Returns false when there is no more room. */
export async function addComment(
  db: Client,
  plan: Plan,
  voterId: string,
  text: string,
): Promise<boolean> {
  const { rowsAffected } = await db.execute({
    sql: `INSERT INTO comments (id, voter_id, text, created_at)
      SELECT ?, id, ?, ? FROM voters WHERE id = ? AND plan_id = ?
        AND (SELECT count(*) FROM comments JOIN voters AS others ON others.id = voter_id
          WHERE others.plan_id = voters.plan_id) < ?`,
    args: [newId(), text, Date.now(), voterId, plan.id, LIMITS.comments],
  });
  return rowsAffected === 1;
}

export async function getComments(db: Client, plan: Plan): Promise<Comment[]> {
  const { rows } = await db.execute({
    sql: `SELECT comments.id, voter_id, name, text FROM comments
      JOIN voters ON voters.id = voter_id
      WHERE plan_id = ? ORDER BY comments.created_at, comments.rowid`,
    args: [plan.id],
  });
  return rows.map((row) => ({
    id: row.id as string,
    voterId: row.voter_id as string,
    from: row.name as string,
    text: row.text as string,
  }));
}

/** Removes a comment. With a voter id, only when that friend wrote it. */
export async function removeComment(
  db: Client,
  plan: Plan,
  id: string,
  voterId: string | null,
): Promise<void> {
  await db.execute({
    sql: `DELETE FROM comments WHERE id = ? AND (? IS NULL OR voter_id = ?)
      AND voter_id IN (SELECT id FROM voters WHERE plan_id = ?)`,
    args: [id, voterId, voterId, plan.id],
  });
}
