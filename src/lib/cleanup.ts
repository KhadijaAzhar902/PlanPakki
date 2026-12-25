import type { Client } from "@libsql/client";
import { today } from "./dates";
import { deletePlan } from "./plans";

export const KEEP_DAYS = 60;
const DAY = 24 * 60 * 60 * 1000;

/** Deletes some plans whose last date is long gone. The rest has to wait for the next time. */
export async function deleteOldPlans(db: Client, now = Date.now(), max = 20): Promise<number> {
  const { rows } = await db.execute({
    sql: `SELECT plan_id FROM options GROUP BY plan_id HAVING max(date) < ? LIMIT ?`,
    args: [today(now - KEEP_DAYS * DAY), max],
  });
  for (const row of rows) await deletePlan(db, row.plan_id as string);
  return rows.length;
}
