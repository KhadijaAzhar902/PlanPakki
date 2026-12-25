import { expect, test } from "vitest";
import { addOption, changeOption, confirmPlan, getPlan, removeOption } from "@/lib/plans";
import { getSpin, spin } from "@/lib/spins";
import { addVote, getVoters } from "@/lib/votes";
import { bowling, chai, savePlan, testDb } from "./helpers";

async function planWithVote() {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const [first, second] = plan.options;
  if (!first || !second) throw new Error("two options expected");
  const answers = { [first.id]: "yes", [second.id]: "yes" } as const;
  await addVote(db, plan, { name: "Ali", answers });
  await spin(db, plan, plan.options);
  const load = async () => (await getPlan(db, plan.slug))?.options ?? [];
  const votes = async () => Object.keys((await getVoters(db, plan))[0]?.answers ?? {});
  return { db, plan, first, second, load, votes };
}

test("a corrected price keeps the votes", async () => {
  const { db, plan, first, second, load, votes } = await planWithVote();
  expect(await changeOption(db, plan, first.id, { ...chai, cost: 350 })).toBe(true);
  expect(await load()).toMatchObject([{ id: first.id, cost: 350 }, bowling]);
  expect((await votes()).sort()).toEqual([first.id, second.id].sort());
  expect(await getSpin(db, plan, plan.options)).not.toBeNull();
});

test("a new date clears the answers and the spin for that option only", async () => {
  const { db, plan, first, second, votes } = await planWithVote();
  await changeOption(db, plan, first.id, { ...chai, date: "2027-05-15" });
  expect(await votes()).toEqual([second.id]);
  expect(await getSpin(db, plan, plan.options)).toBeNull();
});

test("an option of another or a settled plan stays as it is", async () => {
  const { db, plan, first, load, votes } = await planWithVote();
  const other = await savePlan(db);
  const moved = { ...chai, date: "2027-05-15" };
  expect(await changeOption(db, other.plan, first.id, moved)).toBe(false);
  expect(await votes()).toHaveLength(2);
  await confirmPlan(db, plan, first.id);
  expect(await changeOption(db, plan, first.id, moved)).toBe(false);
  expect(await load()).toMatchObject([chai, bowling]);
  expect(await votes()).toHaveLength(2);
  expect(await getSpin(db, plan, plan.options)).not.toBeNull();
});

test("an option disappears together with its votes and spins", async () => {
  const { db, plan, first, second, load, votes } = await planWithVote();
  await addOption(db, plan, chai);
  expect(await removeOption(db, plan, first.id)).toBe(true);
  expect((await load()).map((option) => option.title)).toEqual([bowling.title, chai.title]);
  expect(await votes()).toEqual([second.id]);
  expect((await db.execute("SELECT * FROM spins")).rows).toEqual([]);
});

test("two options always stay", async () => {
  const { db, plan, first, load, votes } = await planWithVote();
  expect(await removeOption(db, plan, first.id)).toBe(false);
  expect(await load()).toHaveLength(2);
  expect(await votes()).toHaveLength(2);
});
