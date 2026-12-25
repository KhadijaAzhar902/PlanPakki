import { expect, test } from "vitest";
import { getSpin, spin } from "@/lib/spins";
import { bowling, chai, savePlan, testDb } from "./helpers";

test("one tie gets one answer, even with two taps at once", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  expect(await getSpin(db, plan, plan.options)).toBeNull();
  const winners = await Promise.all([1, 2, 3].map(() => spin(db, plan, plan.options)));
  const backwards = await spin(db, plan, plan.options.toReversed());
  expect(plan.options).toContainEqual(winners[0]);
  expect(new Set([...winners, backwards].map((winner) => winner?.id)).size).toBe(1);
});

test("a different tie gets a new spin", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db, [chai, bowling, chai]);
  await spin(db, plan, plan.options);
  expect(await getSpin(db, plan, plan.options.slice(0, 2))).toBeNull();
});

test("there is nothing to spin without a tie", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  expect(await spin(db, plan, plan.options.slice(0, 1))).toBeNull();
});

test("every option has the same chance", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  let first = 0;
  for (let round = 0; round < 200; round++) {
    if ((await spin(db, plan, plan.options))?.id === plan.options[0]?.id) first++;
    await db.execute("DELETE FROM spins");
  }
  // A fair wheel misses this range about once in a million runs
  expect(Math.abs(first - 100)).toBeLessThan(35);
});
