import { expect, test } from "vitest";
import { addComment } from "@/lib/comments";
import { addIdea } from "@/lib/ideas";
import { confirmPlan, deletePlan, getPlan } from "@/lib/plans";
import { spin } from "@/lib/spins";
import { addVote, getVoters } from "@/lib/votes";
import { savePlan, testDb } from "./helpers";

test("nothing of a deleted plan is left in any table", async () => {
  const db = await testDb();
  const fill = async () => {
    const { plan } = await savePlan(db);
    const id = plan.options[0]?.id ?? "";
    await addVote(db, plan, { name: "Ali", answers: { [id]: "yes" } });
    const ali = (await getVoters(db, plan))[0]?.id ?? "";
    await addIdea(db, plan, ali, { title: "Karting", place: "" });
    await addComment(db, plan, ali, "I can drive");
    await spin(db, plan, plan.options);
    await confirmPlan(db, plan, id);
    return plan;
  };
  const count = async () => {
    const tables = await db.execute(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT IN ('migrations', 'hits')",
    );
    const counts: Record<string, number> = {};
    for (const { name } of tables.rows) {
      const { rows } = await db.execute(`SELECT count(*) AS count FROM ${name}`);
      counts[name as string] = Number(rows[0]?.count);
    }
    return counts;
  };
  const kept = await fill();
  const before = await count();
  // A table without a row would make this test pass without checking anything
  expect(Object.values(before).every((rows) => rows > 0)).toBe(true);
  const gone = await fill();
  await deletePlan(db, gone.id);
  expect(await count()).toEqual(before);
  expect(await getPlan(db, gone.slug)).toBeNull();
  expect(await getPlan(db, kept.slug)).not.toBeNull();
});
