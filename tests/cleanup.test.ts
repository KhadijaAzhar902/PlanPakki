import { expect, test } from "vitest";
import { deleteOldPlans } from "@/lib/cleanup";
import { getPlan } from "@/lib/plans";
import { bowling, chai, savePlan, testDb } from "./helpers";

test("deletes a plan 60 days after its last date", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const later = await savePlan(db, [chai, { ...bowling, date: "2027-06-01" }]);
  // The last date of the first plan is 9 May
  expect(await deleteOldPlans(db, Date.parse("2027-07-08T12:00:00+05:00"))).toBe(0);
  expect(await deleteOldPlans(db, Date.parse("2027-07-09T12:00:00+05:00"))).toBe(1);
  expect(await getPlan(db, plan.slug)).toBeNull();
  expect(await getPlan(db, later.plan.slug)).not.toBeNull();
});

test("never deletes more than a few at a time", async () => {
  const db = await testDb();
  for (let count = 0; count < 5; count++) await savePlan(db);
  const now = Date.parse("2028-01-01T00:00:00Z");
  expect(await deleteOldPlans(db, now, 3)).toBe(3);
  expect(await deleteOldPlans(db, now, 3)).toBe(2);
});
