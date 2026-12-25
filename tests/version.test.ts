import type { Client } from "@libsql/client";
import { expect, test } from "vitest";
import { addComment } from "@/lib/comments";
import { addIdea } from "@/lib/ideas";
import { setPaid } from "@/lib/payments";
import { changeDetails, confirmPlan, getPlan, type Plan } from "@/lib/plans";
import { spin } from "@/lib/spins";
import { loadOverview, planVersion } from "@/lib/version";
import { addVote, getVoters } from "@/lib/votes";
import { savePlan, testDb } from "./helpers";

async function version(db: Client, { slug }: Plan) {
  const plan = await getPlan(db, slug);
  if (!plan) throw new Error("the plan is gone");
  return planVersion(db, plan);
}

test("every visible change gives a new version", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const versions = [await version(db, plan)];
  expect(await version(db, plan)).toBe(versions[0]);
  const step = async (change: Promise<unknown>) => {
    await change;
    versions.push(await version(db, plan));
  };
  await step(addVote(db, plan, { name: "Ali", answers: {} }));
  const ali = (await getVoters(db, plan))[0]?.id ?? "";
  await step(addIdea(db, plan, ali, { title: "Karting", place: "" }));
  await step(addComment(db, plan, ali, "hello"));
  await step(spin(db, plan, plan.options));
  await step(changeDetails(db, plan, { ...plan, title: "Eid" }));
  await step(confirmPlan(db, plan, plan.options[0]?.id ?? ""));
  expect(new Set(versions).size).toBe(7);
});

test("a payment is private and changes nothing for friends", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: {} });
  const before = await version(db, plan);
  await setPaid(db, plan, (await getVoters(db, plan))[0]?.id ?? "", true);
  expect(await version(db, plan)).toBe(before);
});

test("the overview holds what everybody may see, and nothing about payments", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: {} });
  const ali = (await getVoters(db, plan))[0]?.id ?? "";
  await addComment(db, plan, ali, "hello");
  await setPaid(db, plan, ali, true);
  const overview = await loadOverview(db, plan);
  expect(overview).toMatchObject({ voters: [{ name: "Ali" }], comments: [{ text: "hello" }] });
  expect(JSON.stringify(overview)).not.toMatch(/paid|token|hash/i);
});
