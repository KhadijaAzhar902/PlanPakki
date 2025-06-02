import { expect, test } from "vitest";
import { addComment, getComments, removeComment } from "@/lib/comments";
import { LIMITS } from "@/lib/validate";
import { addVote, getVoters, removeVoter } from "@/lib/votes";
import { savePlan, testDb } from "./helpers";

async function planWithFriends() {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: {} });
  await addVote(db, plan, { name: "Zara", answers: {} });
  const [ali, zara] = (await getVoters(db, plan)).map((voter) => voter.id);
  const texts = async () => (await getComments(db, plan)).map((comment) => comment.text);
  return { db, plan, ali: ali ?? "", zara: zara ?? "", texts };
}

test("keeps comments in the order they were written", async () => {
  const { db, plan, ali, zara } = await planWithFriends();
  await addComment(db, plan, ali, "I can drive");
  await addComment(db, plan, zara, "Shotgun!");
  expect(await getComments(db, plan)).toMatchObject([
    { from: "Ali", text: "I can drive", voterId: ali },
    { from: "Zara", text: "Shotgun!", voterId: zara },
  ]);
});

test("friends remove their own comments, the host removes any", async () => {
  const { db, plan, ali, zara, texts } = await planWithFriends();
  await addComment(db, plan, ali, "one");
  await addComment(db, plan, ali, "two");
  const [one, two] = (await getComments(db, plan)).map((comment) => comment.id);
  await removeComment(db, plan, one ?? "", zara);
  expect(await texts()).toEqual(["one", "two"]);
  await removeComment(db, plan, one ?? "", ali);
  expect(await texts()).toEqual(["two"]);
  await removeComment(db, (await savePlan(db)).plan, two ?? "", null);
  expect(await texts()).toEqual(["two"]);
  await removeComment(db, plan, two ?? "", null);
  expect(await texts()).toEqual([]);
});

test("a plan holds a limited number of comments, and none from strangers", async () => {
  const { db, plan, ali } = await planWithFriends();
  expect(await addComment(db, (await savePlan(db)).plan, ali, "hello")).toBe(false);
  for (let count = 0; count < LIMITS.comments; count++) await addComment(db, plan, ali, "hi");
  expect(await addComment(db, plan, ali, "one too many")).toBe(false);
});

test("the comments of a removed friend go too", async () => {
  const { db, plan, ali, texts } = await planWithFriends();
  await addComment(db, plan, ali, "bye");
  await removeVoter(db, plan, ali);
  expect(await texts()).toEqual([]);
});
