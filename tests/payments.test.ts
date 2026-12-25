import { expect, test } from "vitest";
import { getPayers, setPaid } from "@/lib/payments";
import { confirmPlan, reopenPlan } from "@/lib/plans";
import { addVote, getVoters } from "@/lib/votes";
import { savePlan, testDb } from "./helpers";

test("lists the people who said yes and remembers who paid", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const other = await savePlan(db);
  const option = plan.options[0]?.id ?? "";
  for (const [name, answer] of [
    ["Ali", "yes"],
    ["Zara", "maybe"],
    ["Bilal", "yes"],
  ] as const) {
    await addVote(db, plan, { name, answers: { [option]: answer } });
  }
  expect(await getPayers(db, plan)).toEqual([]);
  await confirmPlan(db, plan, option);
  const bilal = (await getVoters(db, plan))[2]?.id ?? "";
  await setPaid(db, other.plan, bilal, true);
  expect(await getPayers(db, plan)).toMatchObject([
    { name: "Ali", paid: false },
    { name: "Bilal", paid: false },
  ]);
  await setPaid(db, plan, bilal, true);
  expect((await getPayers(db, plan)).map((payer) => payer.paid)).toEqual([false, true]);
  await setPaid(db, plan, bilal, false);
  expect((await getPayers(db, plan)).map((payer) => payer.paid)).toEqual([false, false]);
  await reopenPlan(db, plan);
  expect(await getPayers(db, plan)).toEqual([]);
});

test("friends do not receive payment details with the votes", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  await addVote(db, plan, { name: "Ali", answers: {} });
  expect(Object.keys((await getVoters(db, plan))[0] ?? {}).sort()).toEqual([
    "answers",
    "id",
    "name",
  ]);
});
