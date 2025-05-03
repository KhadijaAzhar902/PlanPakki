import { randomUUID } from "node:crypto";
import { onTestFinished } from "vitest";
import { openDb } from "@/lib/db";

/** A fresh database file for one test. */
export async function testDb() {
  const url = `file:${process.env.TEST_DATA}/${randomUUID()}.db`;
  const db = await openDb(url);
  onTestFinished(() => db.close());
  return Object.assign(db, { url });
}
