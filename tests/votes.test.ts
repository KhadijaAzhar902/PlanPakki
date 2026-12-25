import { expect, test } from "vitest";
import type { Answer } from "@/lib/answers";
import type { Plan } from "@/lib/plans";
import { LIMITS } from "@/lib/validate";
import { addVote, getVoters } from "@/lib/votes";
import { savePlan, testDb } from "./helpers";

/** Answers for the options of a plan, in order. */
function answers(plan: Plan, ...given: Answer[]) {
  return Object.fromEntries(given.map((answer, index) => [plan.options[index]?.id, answer]));
}

test("keeps every friend's answers in the order they voted", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: answers(plan, "yes", "no") });
  await addVote(db, plan, { name: "Zara", answers: answers(plan, "maybe", "yes") });
  expect(await getVoters(db, plan)).toMatchObject([
    { name: "Ali", answers: answers(plan, "yes", "no") },
    { name: "Zara", answers: answers(plan, "maybe", "yes") },
  ]);
});

test("friends who vote at the same moment stay in order", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const names = ["Zara", "Ali", "Sana", "Bilal", "Noor", "Hamza"];
  for (const name of names) await addVote(db, plan, { name, answers: {} });
  await db.execute("UPDATE voters SET created_at = 0");
  expect((await getVoters(db, plan)).map((voter) => voter.name)).toEqual(names);
});

test("a name can only be used once in a plan", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: answers(plan, "yes", "yes") });
  const again = await addVote(db, plan, { name: "ALI", answers: answers(plan, "no", "no") });
  expect(again).toEqual({ refused: "name" });
  expect(await getVoters(db, plan)).toMatchObject([{ answers: answers(plan, "yes", "yes") }]);
  expect(await addVote(db, other.plan, { name: "Ali", answers: {} })).toHaveProperty("token");
});

test("ignores answers for an option of another plan", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: answers(other.plan, "yes") });
  expect(await getVoters(db, plan)).toMatchObject([{ name: "Ali", answers: {} }]);
});

test("a plan has room for a limited number of friends", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const vote = (name: string) => addVote(db, plan, { name, answers: {} });
  await Promise.all(Array.from({ length: LIMITS.voters }, (_, index) => vote(`Friend ${index}`)));
  expect(await vote("One too many")).toEqual({ refused: "full" });
  expect(await getVoters(db, plan)).toHaveLength(LIMITS.voters);
});
