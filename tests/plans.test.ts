import { expect, test } from "vitest";
import {
  addOption,
  changeDetails,
  confirmPlan,
  createPlan,
  findPlans,
  getPlan,
  isHost,
  reopenPlan,
  setFinalCost,
} from "@/lib/plans";
import { LIMITS } from "@/lib/validate";
import { bowling, chai, savePlan, testDb } from "./helpers";

test("loads a plan with its options in order", async () => {
  const { plan } = await savePlan(await testDb());
  expect(plan).toMatchObject({ title: "Weekend scene", hostName: "Sana", note: "Be on time" });
  expect(plan.options).toMatchObject([chai, bowling]);
});

test("an unknown or malformed link finds nothing", async () => {
  const db = await testDb();
  expect(await getPlan(db, "aaaaaaaaaa")).toBeNull();
  expect(await getPlan(db, "' OR 1=1 --")).toBeNull();
});

test("only the right token is the host, and only of that plan", async () => {
  const db = await testDb();
  const mine = await savePlan(db);
  const other = await savePlan(db);
  expect(await isHost(db, mine.plan, mine.hostToken)).toBe(true);
  expect(await isHost(db, mine.plan, other.hostToken)).toBe(false);
  expect(await isHost(db, mine.plan, undefined)).toBe(false);
});

test("the host token is never stored or loaded in plain text", async () => {
  const db = await testDb();
  const { plan, hostToken } = await savePlan(db);
  const { rows } = await db.execute("SELECT * FROM plans");
  expect(JSON.stringify(rows)).not.toContain(hostToken);
  expect(JSON.stringify(plan)).not.toMatch(/hash|token/i);
});

test("a plan is settled once", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const [first, second] = plan.options.map((option) => option.id);
  expect(plan.confirmed).toBeNull();
  expect(await confirmPlan(db, plan, first ?? "")).toBe(true);
  expect(await confirmPlan(db, plan, second ?? "")).toBe(false);
  expect((await getPlan(db, plan.slug))?.confirmed).toMatchObject(chai);
});

test("a plan cannot be settled on an option of another plan", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  expect(await confirmPlan(db, plan, other.plan.options[0]?.id ?? "")).toBe(false);
  expect((await getPlan(db, plan.slug))?.confirmed).toBeNull();
});

test("the details of one plan can be corrected", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  const details = { title: "Eid", hostName: "Sana K.", note: "", lastDay: "2027-05-07" };
  await changeDetails(db, plan, details);
  expect(await getPlan(db, plan.slug)).toEqual({ ...plan, ...details });
  expect(await getPlan(db, other.plan.slug)).toEqual(other.plan);
});

test("options can be added until the plan is full", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const added = [];
  for (let count = 2; count <= LIMITS.options; count++) added.push(await addOption(db, plan, chai));
  expect(added).toEqual([true, true, true, true, true, true, false]);
  const options = (await getPlan(db, plan.slug))?.options ?? [];
  expect(options.map((option) => option.title).slice(0, 3)).toEqual([
    chai.title,
    bowling.title,
    chai.title,
  ]);
  expect(options).toHaveLength(LIMITS.options);
});

test("a settled plan gets no new options", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await confirmPlan(db, plan, plan.options[0]?.id ?? "");
  expect(await addOption(db, plan, chai)).toBe(false);
});

test("a settled plan can be opened and settled again", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const [first, second] = plan.options.map((option) => option.id);
  await confirmPlan(db, plan, first ?? "");
  await reopenPlan(db, plan);
  expect((await getPlan(db, plan.slug))?.confirmed).toBeNull();
  expect(await confirmPlan(db, plan, second ?? "")).toBe(true);
  expect((await getPlan(db, plan.slug))?.confirmed).toMatchObject(bowling);
});

test("the real price belongs to the decision", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const cost = async () => (await getPlan(db, plan.slug))?.finalCost;
  await setFinalCost(db, plan, 700);
  expect(await cost()).toBeNull();
  await confirmPlan(db, plan, plan.options[0]?.id ?? "");
  await setFinalCost(db, plan, 0);
  expect(await cost()).toBe(0);
  await setFinalCost(db, plan, 700);
  expect(await cost()).toBe(700);
  await reopenPlan(db, plan);
  expect(await cost()).toBeNull();
});

test("finds the newest of my plans", async () => {
  const db = await testDb();
  const input = { title: "One", hostName: "Sana", note: "", lastDay: "", options: [chai, bowling] };
  const one = await createPlan(db, input, 1);
  const two = await createPlan(db, { ...input, title: "Two" }, 2);
  await createPlan(db, { ...input, title: "Not mine" }, 3);
  const slugs = [one.slug, two.slug, two.slug, "aaaaaaaaaa", "'); DROP TABLE plans; --"];
  expect(await findPlans(db, slugs)).toEqual([
    { slug: two.slug, title: "Two", settled: false },
    { slug: one.slug, title: "One", settled: false },
  ]);
  expect(await findPlans(db, slugs, 1)).toHaveLength(1);
  expect(await findPlans(db, [])).toEqual([]);
});
