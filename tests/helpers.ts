import { randomUUID } from "node:crypto";
import type { Client } from "@libsql/client";
import { onTestFinished } from "vitest";
import { openDb } from "@/lib/db";
import { createPlan, getPlan } from "@/lib/plans";
import type { NewOption } from "@/lib/validate";

/** A fresh database file for one test. */
export async function testDb() {
  const url = `file:${process.env.TEST_DATA}/${randomUUID()}.db`;
  const db = await openDb(url);
  onTestFinished(() => db.close());
  return Object.assign(db, { url });
}

export const chai = {
  kind: "chai",
  title: "Chai at Quetta Cafe",
  place: "Gulshan",
  date: "2027-05-08",
  time: "18:00",
  cost: 300,
} as const;
export const bowling = {
  kind: "games",
  title: "Bowling",
  place: "Arena",
  date: "2027-05-09",
  time: "20:30",
  cost: 2500,
} as const;

/** Saves a plan with chai and bowling, or with the given options. */
export async function savePlan(db: Client, options: NewOption[] = [chai, bowling]) {
  const input = {
    title: "Weekend scene",
    hostName: "Sana",
    note: "Be on time",
    lastDay: "",
    options,
  };
  const { slug, hostToken } = await createPlan(db, input);
  const plan = await getPlan(db, slug);
  if (!plan) throw new Error("the plan was not saved");
  return { plan, hostToken };
}
