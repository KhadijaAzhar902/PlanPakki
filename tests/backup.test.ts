import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";
import { openDb } from "@/lib/db";
import { getPlan } from "@/lib/plans";
import { savePlan, testDb } from "./helpers";

function backup(url: string, folder: string) {
  return spawnSync(process.execPath, ["scripts/backup.mjs", folder], {
    env: { ...process.env, DATABASE_URL: url },
    encoding: "utf8",
  });
}

test("the copy holds every plan, and can be opened by the app", async () => {
  const db = await testDb();
  const { plan } = await savePlan(db);
  const run = backup(db.url, `${process.env.TEST_DATA}/it's a backup`);
  expect(run.stderr).toBe("");
  const copy = await openDb(`file:${run.stdout.trim()}`);
  expect(await getPlan(copy, plan.slug)).toEqual(plan);
  copy.close();
});

test("says so when there is nothing to back up", () => {
  const run = backup(`file:${process.env.TEST_DATA}/missing.db`, "unused");
  expect(run.status).toBe(1);
  expect(run.stderr).toContain("There is no database");
});
