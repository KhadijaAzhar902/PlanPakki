import { expect, test } from "vitest";
import { hashToken, isSlug, newSlug, newToken } from "@/lib/ids";

test("makes different slugs that are easy to read out", () => {
  const slugs = Array.from({ length: 500 }, newSlug);
  expect(new Set(slugs).size).toBe(500);
  expect(slugs.every((slug) => isSlug(slug) && !/[01ilouv]/.test(slug))).toBe(true);
});

test("spots text that is not a slug", () => {
  expect(isSlug("")).toBe(false);
  expect(isSlug("../../etc")).toBe(false);
  expect(isSlug("ABCDEFGHJK")).toBe(false);
});

test("tokens are long and their hashes are stable", () => {
  const token = newToken();
  expect(token).toMatch(/^[\w-]{32}$/);
  expect(hashToken(token)).toBe(hashToken(token));
  expect(hashToken(token)).not.toContain(token);
});
