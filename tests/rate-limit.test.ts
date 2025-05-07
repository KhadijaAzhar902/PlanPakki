import { expect, test } from "vitest";
import { countHit, lastAddress } from "@/lib/rate-limit";
import { testDb } from "./helpers";

const rule = { max: 3, time: 1000 };

test("allows a number of hits, then waits for the time to pass", async () => {
  const db = await testDb();
  const at = (now: number, key = "a") => countHit(db, key, rule, now);
  expect([await at(0), await at(10), await at(20), await at(30)]).toEqual([
    true,
    true,
    true,
    false,
  ]);
  expect(await at(30, "b")).toBe(true);
  expect(await at(999)).toBe(false);
  expect(await at(1000)).toBe(true);
});

test("forgets old hits", async () => {
  const db = await testDb();
  await countHit(db, "a", rule, 0);
  await countHit(db, "b", rule, 5000);
  expect((await db.execute("SELECT key FROM hits")).rows).toMatchObject([{ key: "b" }]);
});

test("does not trust addresses that a visitor made up", () => {
  expect(lastAddress("1.1.1.1, 203.0.113.7")).toBe("203.0.113.7");
  expect(lastAddress(null)).toBe("unknown");
});
