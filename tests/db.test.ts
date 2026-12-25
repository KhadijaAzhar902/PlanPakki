import { expect, test } from "vitest";
import { migrate, openDb } from "@/lib/db";
import { migrations } from "@/lib/schema";
import { testDb } from "./helpers";

test("creates every table once", async () => {
  const db = await testDb();
  await migrate(db);
  const { rows } = await db.execute("SELECT version FROM migrations ORDER BY version");
  expect(rows.map((row) => row.version)).toEqual(migrations.map((_, index) => index + 1));
});

test("two servers can start on the same new database", async () => {
  const db = await testDb();
  const others = await Promise.all([openDb(db.url), openDb(db.url)]);
  for (const other of others) {
    expect((await other.execute("SELECT * FROM plans")).rows).toEqual([]);
    other.close();
  }
});

test("a failed migration leaves nothing behind", async () => {
  const db = await testDb();
  migrations.push(["CREATE TABLE half_done (id TEXT)", "THIS IS NOT SQL"]);
  try {
    await expect(migrate(db)).rejects.toThrow();
  } finally {
    migrations.pop();
  }
  const { rows } = await db.execute("SELECT name FROM sqlite_master WHERE name = 'half_done'");
  expect(rows).toEqual([]);
});
