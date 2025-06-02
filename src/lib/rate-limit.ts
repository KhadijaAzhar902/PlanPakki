import type { Client } from "@libsql/client";
import { headers } from "next/headers";
import { getDb } from "./db";
import { hashToken } from "./ids";

const MINUTE = 60_000;
const RULES = {
  create: { max: 30, time: 60 * MINUTE },
  vote: { max: 60, time: 10 * MINUTE },
  write: { max: 60, time: 10 * MINUTE },
};

/** Counts one hit. Returns false once there were too many in the current stretch of time. */
export async function countHit(
  db: Client,
  key: string,
  { max, time }: { max: number; time: number },
  now = Date.now(),
): Promise<boolean> {
  const [, counted] = await db.batch(
    [
      { sql: "DELETE FROM hits WHERE ends_at <= ?", args: [now] },
      {
        sql: `INSERT INTO hits (key, ends_at, count) VALUES (?, ?, 1)
          ON CONFLICT (key) DO UPDATE SET count = count + 1 RETURNING count`,
        args: [key, now + time],
      },
    ],
    "write",
  );
  return Number(counted?.rows[0]?.count) <= max;
}

/** The last address is the one our own proxy saw. A visitor can invent the ones before it. */
export function lastAddress(forwardedFor: string | null): string {
  return forwardedFor?.split(",").at(-1)?.trim() || "unknown";
}

export async function isAllowed(rule: keyof typeof RULES, about = ""): Promise<boolean> {
  const address = lastAddress((await headers()).get("x-forwarded-for"));
  return countHit(await getDb(), hashToken(`${rule} ${about} ${address}`), RULES[rule]);
}

export const TOO_MANY = "That was a lot at once. Wait a few minutes and try again.";
