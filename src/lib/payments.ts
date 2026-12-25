import type { Client } from "@libsql/client";
import type { Plan } from "./plans";

export type Payer = { id: string; name: string; paid: boolean };

/** Everybody who said yes to the confirmed option. Never show this to anyone but the host. */
export async function getPayers(db: Client, plan: Plan): Promise<Payer[]> {
  const { rows } = await db.execute({
    sql: `SELECT voters.id, name, paid FROM voters
      JOIN votes ON votes.voter_id = voters.id AND answer = 'yes'
      JOIN plans ON plans.id = voters.plan_id AND confirmed_option_id = option_id
      WHERE plans.id = ? ORDER BY voters.created_at, voters.rowid`,
    args: [plan.id],
  });
  return rows.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    paid: Boolean(row.paid),
  }));
}

export async function setPaid(db: Client, plan: Plan, voterId: string, paid: boolean) {
  await db.execute({
    sql: "UPDATE voters SET paid = ? WHERE id = ? AND plan_id = ?",
    args: [paid ? 1 : 0, voterId, plan.id],
  });
}
