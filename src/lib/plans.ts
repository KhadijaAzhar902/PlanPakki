import type { Client } from "@libsql/client";
import { hashToken, isSlug, newId, newSlug, newToken } from "./ids";
import type { Kind } from "./kinds";
import type { NewOption, NewPlan } from "./validate";

export type Option = NewOption & { id: string };
export type Plan = {
  id: string;
  slug: string;
  title: string;
  hostName: string;
  note: string;
  options: Option[];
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
        sql: `INSERT INTO plans (id, slug, host_token_hash, title, host_name, note, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [id, slug, hashToken(hostToken), plan.title, plan.hostName, plan.note, now],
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
    sql: "SELECT id, slug, title, host_name, note FROM plans WHERE slug = ?",
    args: [slug],
  });
  const row = found.rows[0];
  if (!row) return null;
  const options = await db.execute({
    sql: `SELECT id, kind, title, place, date, time, cost FROM options
      WHERE plan_id = ? ORDER BY position`,
    args: [row.id as string],
  });
  return {
    id: row.id as string,
    slug: row.slug as string,
    title: row.title as string,
    hostName: row.host_name as string,
    note: row.note as string,
    options: options.rows.map((option) => ({
      id: option.id as string,
      kind: option.kind as Kind,
      title: option.title as string,
      place: option.place as string,
      date: option.date as string,
      time: option.time as string,
      cost: Number(option.cost),
    })),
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
