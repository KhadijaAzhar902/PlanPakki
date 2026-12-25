import type { Client } from "@libsql/client";
import { hashToken, isSlug, newId, newSlug, newToken } from "./ids";
import type { Kind } from "./kinds";
import { type Details, LIMITS, type NewOption, type NewPlan } from "./validate";

export type Option = NewOption & { id: string };
export type Plan = Details & {
  id: string;
  slug: string;
  options: Option[];
  /** The option the host settled on, or null while people are still voting. */
  confirmed: Option | null;
  /** What each person really pays, or null while there is only an estimate. */
  finalCost: number | null;
};

function insertOption(planId: string, position: number, option: NewOption) {
  const { kind, title, place, date, time, cost } = option;
  return {
    sql: `INSERT INTO options (id, plan_id, position, kind, title, place, date, time, cost)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [newId(), planId, position, kind, title, place, date, time, cost],
  };
}

export async function createPlan(db: Client, plan: NewPlan, now = Date.now()) {
  const id = newId();
  const slug = newSlug();
  const hostToken = newToken();
  await db.batch(
    [
      {
        sql: `INSERT INTO plans
          (id, slug, host_token_hash, title, host_name, note, last_day, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          ...[id, slug, hashToken(hostToken)],
          ...[plan.title, plan.hostName, plan.note, plan.lastDay, now],
        ],
      },
      ...plan.options.map((option, position) => insertOption(id, position, option)),
    ],
    "write",
  );
  return { slug, hostToken };
}

export async function getPlan(db: Client, slug: string): Promise<Plan | null> {
  if (!isSlug(slug)) return null;
  const found = await db.execute({
    sql: "SELECT * FROM plans WHERE slug = ?",
    args: [slug],
  });
  const row = found.rows[0];
  if (!row) return null;
  const optionRows = await db.execute({
    sql: `SELECT id, kind, title, place, date, time, cost FROM options
      WHERE plan_id = ? ORDER BY position`,
    args: [row.id as string],
  });
  const options = optionRows.rows.map((option) => ({
    id: option.id as string,
    kind: option.kind as Kind,
    title: option.title as string,
    place: option.place as string,
    date: option.date as string,
    time: option.time as string,
    cost: Number(option.cost),
  }));
  return {
    id: row.id as string,
    slug: row.slug as string,
    title: row.title as string,
    hostName: row.host_name as string,
    note: row.note as string,
    lastDay: row.last_day as string,
    options,
    finalCost: row.final_cost === null ? null : Number(row.final_cost),
    confirmed: options.find((option) => option.id === row.confirmed_option_id) ?? null,
  };
}

export async function isHost(db: Client, plan: Plan, token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const { rows } = await db.execute({
    sql: "SELECT 1 FROM plans WHERE id = ? AND host_token_hash = ?",
    args: [plan.id, hashToken(token)],
  });
  return rows.length > 0;
}

/** Settles the plan. Returns false if it was already settled or the option is not in this plan. */
export async function confirmPlan(db: Client, plan: Plan, optionId: string): Promise<boolean> {
  const { rowsAffected } = await db.execute({
    sql: `UPDATE plans SET confirmed_option_id = ?
      WHERE id = ? AND confirmed_option_id IS NULL
        AND EXISTS (SELECT 1 FROM options WHERE id = ? AND plan_id = plans.id)`,
    args: [optionId, plan.id, optionId],
  });
  return rowsAffected === 1;
}

export async function changeDetails(db: Client, plan: Plan, details: Details): Promise<void> {
  await db.execute({
    sql: "UPDATE plans SET title = ?, host_name = ?, note = ?, last_day = ? WHERE id = ?",
    args: [details.title, details.hostName, details.note, details.lastDay, plan.id],
  });
}

/** Returns false when the plan is settled or has no room for another option. */
export async function addOption(db: Client, plan: Plan, option: NewOption): Promise<boolean> {
  const { kind, title, place, date, time, cost } = option;
  const { rowsAffected } = await db.execute({
    sql: `INSERT INTO options (id, plan_id, position, kind, title, place, date, time, cost)
      SELECT ?, plans.id, coalesce(max(position), 0) + 1, ?, ?, ?, ?, ?, ?
      FROM plans JOIN options ON options.plan_id = plans.id
      WHERE plans.id = ? AND confirmed_option_id IS NULL
      GROUP BY plans.id HAVING count(*) < ?`,
    args: [newId(), kind, title, place, date, time, cost, plan.id, LIMITS.options],
  });
  return rowsAffected === 1;
}

/** Returns false when the option is gone or the plan is settled. */
export async function changeOption(
  db: Client,
  plan: Plan,
  id: string,
  option: NewOption,
): Promise<boolean> {
  const { kind, title, place, date, time, cost } = option;
  const open = "EXISTS (SELECT 1 FROM plans WHERE id = plan_id AND confirmed_option_id IS NULL)";
  const moved = `SELECT id FROM options
    WHERE id = ? AND plan_id = ? AND (date, time) <> (?, ?) AND ${open}`;
  const [, , changed] = await db.batch(
    [
      { sql: `DELETE FROM votes WHERE option_id IN (${moved})`, args: [id, plan.id, date, time] },
      {
        sql: `DELETE FROM spins WHERE plan_id = ? AND EXISTS (${moved}) AND instr(tie, ?) > 0`,
        args: [plan.id, id, plan.id, date, time, id],
      },
      {
        sql: `UPDATE options SET kind = ?, title = ?, place = ?, date = ?, time = ?, cost = ?
          WHERE id = ? AND plan_id = ? AND ${open}`,
        args: [kind, title, place, date, time, cost, id, plan.id],
      },
    ],
    "write",
  );
  return changed?.rowsAffected === 1;
}

/** Returns false when the plan is settled or only two options are left. */
export async function removeOption(db: Client, plan: Plan, id: string): Promise<boolean> {
  // The first statement decides. The option keeps its row until nothing points to it any more.
  const [marked] = await db.batch(
    [
      {
        sql: `UPDATE options SET position = -1 WHERE id = ? AND plan_id = ?
          AND (SELECT count(*) FROM options AS others WHERE others.plan_id = options.plan_id) > 2
          AND EXISTS (SELECT 1 FROM plans WHERE id = plan_id AND confirmed_option_id IS NULL)`,
        args: [id, plan.id],
      },
      "DELETE FROM votes WHERE option_id IN (SELECT id FROM options WHERE position = -1)",
      `DELETE FROM spins WHERE EXISTS
        (SELECT 1 FROM options WHERE position = -1 AND instr(tie, options.id) > 0)`,
      "DELETE FROM options WHERE position = -1",
    ],
    "write",
  );
  return marked?.rowsAffected === 1;
}

/** Everything that belongs to a plan, in an order that never leaves a row pointing at nothing. */
export async function deletePlan(db: Client, id: string): Promise<void> {
  const ofPlan = (sql: string) => ({ sql, args: [id] });
  await db.batch(
    [
      ofPlan("DELETE FROM spins WHERE plan_id = ?"),
      ofPlan("DELETE FROM votes WHERE voter_id IN (SELECT id FROM voters WHERE plan_id = ?)"),
      ofPlan("DELETE FROM ideas WHERE voter_id IN (SELECT id FROM voters WHERE plan_id = ?)"),
      ofPlan("DELETE FROM comments WHERE voter_id IN (SELECT id FROM voters WHERE plan_id = ?)"),
      ofPlan("DELETE FROM voters WHERE plan_id = ?"),
      ofPlan("UPDATE plans SET confirmed_option_id = NULL WHERE id = ?"),
      ofPlan("DELETE FROM options WHERE plan_id = ?"),
      ofPlan("DELETE FROM plans WHERE id = ?"),
    ],
    "write",
  );
}

export async function reopenPlan(db: Client, plan: Plan): Promise<void> {
  await db.execute({
    sql: "UPDATE plans SET confirmed_option_id = NULL, final_cost = NULL WHERE id = ?",
    args: [plan.id],
  });
}

/** Only a settled plan has a real price. Null goes back to the estimate. */
export async function setFinalCost(db: Client, plan: Plan, cost: number | null): Promise<void> {
  await db.execute({
    sql: "UPDATE plans SET final_cost = ? WHERE id = ? AND confirmed_option_id IS NOT NULL",
    args: [cost, plan.id],
  });
}

export type PlanLink = { slug: string; title: string; settled: boolean };

/** The newest plans among these. Slugs of plans that no longer exist are ignored. */
export async function findPlans(db: Client, slugs: string[], max = 10): Promise<PlanLink[]> {
  const known = [...new Set(slugs.filter(isSlug))].slice(0, 100);
  if (known.length === 0) return [];
  const { rows } = await db.execute({
    sql: `SELECT slug, title, confirmed_option_id IS NOT NULL AS settled FROM plans
      WHERE slug IN (${known.map(() => "?").join(", ")}) ORDER BY created_at DESC, rowid DESC LIMIT ?`,
    args: [...known, max],
  });
  return rows.map((row) => ({
    slug: row.slug as string,
    title: row.title as string,
    settled: Boolean(row.settled),
  }));
}
