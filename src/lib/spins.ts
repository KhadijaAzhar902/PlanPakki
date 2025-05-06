import { randomInt } from "node:crypto";
import type { Client } from "@libsql/client";
import type { Option, Plan } from "./plans";

/** The same tied options always give the same key, whatever their order. */
function tieKey(tied: Option[]): string {
  return tied
    .map((option) => option.id)
    .sort()
    .join(" ");
}

export async function getSpin(db: Client, plan: Plan, tied: Option[]): Promise<Option | null> {
  const { rows } = await db.execute({
    sql: "SELECT winner_id FROM spins WHERE plan_id = ? AND tie = ?",
    args: [plan.id, tieKey(tied)],
  });
  return tied.find((option) => option.id === rows[0]?.winner_id) ?? null;
}

/** Picks one of the tied options. Asking again about the same tie returns the first answer. */
export async function spin(db: Client, plan: Plan, tied: Option[]): Promise<Option | null> {
  if (tied.length < 2) return null;
  const winner = tied[randomInt(tied.length)];
  await db.execute({
    sql: "INSERT INTO spins (plan_id, tie, winner_id) VALUES (?, ?, ?) ON CONFLICT DO NOTHING",
    args: [plan.id, tieKey(tied), winner?.id ?? ""],
  });
  return getSpin(db, plan, tied);
}
