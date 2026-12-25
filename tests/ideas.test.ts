import { expect, test } from "vitest";
import { addIdea, getIdeas, removeIdea } from "@/lib/ideas";
import { confirmPlan } from "@/lib/plans";
import { LIMITS } from "@/lib/validate";
import { addVote, getVoters, removeVoter } from "@/lib/votes";
import { savePlan, testDb } from "./helpers";

async function planWithFriend() {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: {} });
  return { db, plan, ali: (await getVoters(db, plan))[0]?.id ?? "" };
}

test("keeps ideas with the name of the friend", async () => {
  const { db, plan, ali } = await planWithFriend();
  expect(await addIdea(db, plan, ali, { title: "Karting", place: "Clifton" })).toBe(true);
  const ideas = await getIdeas(db, plan);
  expect(ideas).toMatchObject([{ title: "Karting", place: "Clifton", from: "Ali" }]);
  const other = await savePlan(db);
  await removeIdea(db, other.plan, ideas[0]?.id ?? "");
  expect(await getIdeas(db, plan)).toHaveLength(1);
  await removeIdea(db, plan, ideas[0]?.id ?? "");
  expect(await getIdeas(db, plan)).toEqual([]);
});

test("refuses ideas from strangers, after the decision and above the limit", async () => {
  const { db, plan, ali } = await planWithFriend();
  const other = await savePlan(db);
  const idea = { title: "Karting", place: "" };
  expect(await addIdea(db, other.plan, ali, idea)).toBe(false);
  for (let count = 0; count < LIMITS.ideas; count++) await addIdea(db, plan, ali, idea);
  expect(await addIdea(db, plan, ali, idea)).toBe(false);
  expect(await getIdeas(db, plan)).toHaveLength(LIMITS.ideas);
  const settled = await planWithFriend();
  await confirmPlan(settled.db, settled.plan, settled.plan.options[0]?.id ?? "");
  expect(await addIdea(settled.db, settled.plan, settled.ali, idea)).toBe(false);
});

test("the ideas of a removed friend go too", async () => {
  const { db, plan, ali } = await planWithFriend();
  await addIdea(db, plan, ali, { title: "Karting", place: "" });
  await removeVoter(db, plan, ali);
  expect(await getIdeas(db, plan)).toEqual([]);
});
