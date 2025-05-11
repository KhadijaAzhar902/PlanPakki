import { expect, test } from "vitest";
import type { Answer } from "@/lib/answers";
import { today } from "@/lib/dates";
import { changeDetails, confirmPlan, type Plan } from "@/lib/plans";
import { LIMITS } from "@/lib/validate";
import { addVote, changeVote, findVoter, getVoters, removeVoter } from "@/lib/votes";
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

test("a friend can change their name and answers", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const added = await addVote(db, plan, { name: "Ali", answers: answers(plan, "yes", "no") });
  const id = await findVoter(db, plan, "token" in added ? added.token : "");
  expect(id).not.toBeNull();
  const vote = { name: "ali K.", answers: answers(plan, "no", "maybe") };
  expect(await changeVote(db, plan, id ?? "", vote)).toEqual({});
  expect(await getVoters(db, plan)).toEqual([{ id, ...vote }]);
});

test("a friend cannot take the name of another", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Zara", answers: {} });
  const added = await addVote(db, plan, { name: "Ali", answers: {} });
  const id = (await findVoter(db, plan, "token" in added ? added.token : "")) ?? "";
  const change = await changeVote(db, plan, id, { name: "zara", answers: {} });
  expect(change).toEqual({ refused: "name" });
  expect((await getVoters(db, plan)).map((voter) => voter.name)).toEqual(["Zara", "Ali"]);
});

test("a token only works in its own plan", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  const added = await addVote(db, plan, { name: "Ali", answers: {} });
  const token = "token" in added ? added.token : "";
  expect(await findVoter(db, other.plan, token)).toBeNull();
  expect(await findVoter(db, plan, undefined)).toBeNull();
});

test("nobody can vote or change a vote once the plan is settled", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const added = await addVote(db, plan, { name: "Ali", answers: answers(plan, "yes", "no") });
  const id = (await findVoter(db, plan, "token" in added ? added.token : "")) ?? "";
  await confirmPlan(db, plan, plan.options[0]?.id ?? "");
  const late = { name: "Zara", answers: answers(plan, "no", "yes") };
  expect(await addVote(db, plan, late)).toEqual({ refused: "settled" });
  expect(await changeVote(db, plan, id, late)).toEqual({ refused: "settled" });
  expect(await getVoters(db, plan)).toEqual([
    { id, name: "Ali", answers: answers(plan, "yes", "no") },
  ]);
});

test("a removed friend can vote again with the same name", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  const vote = { name: "Ali", answers: answers(plan, "yes", "no") };
  await addVote(db, plan, vote);
  await addVote(db, plan, { ...vote, name: "Zara" });
  const id = (await getVoters(db, plan))[0]?.id ?? "";
  await removeVoter(db, other.plan, id);
  expect(await getVoters(db, plan)).toHaveLength(2);
  await removeVoter(db, plan, id);
  expect(await getVoters(db, plan)).toMatchObject([{ name: "Zara", answers: vote.answers }]);
  expect(await addVote(db, plan, vote)).toHaveProperty("token");
});

test("voting is possible until the end of the last day", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const vote = (name: string) => addVote(db, plan, { name, answers: answers(plan, "yes", "no") });
  await changeDetails(db, plan, { ...plan, lastDay: today() });
  const added = await vote("Ali");
  expect(added).toHaveProperty("token");
  const id = (await findVoter(db, plan, "token" in added ? added.token : "")) ?? "";
  await changeDetails(db, plan, { ...plan, lastDay: today(Date.now() - 24 * 60 * 60 * 1000) });
  expect(await vote("Zara")).toEqual({ refused: "late" });
  const change = { name: "Ali", answers: answers(plan, "no", "no") };
  expect(await changeVote(db, plan, id, change)).toEqual({ refused: "late" });
  expect(await getVoters(db, plan)).toMatchObject([{ answers: answers(plan, "yes", "no") }]);
});
