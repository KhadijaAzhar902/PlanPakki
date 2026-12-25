import { expect, test } from "vitest";
import { formatPkr } from "@/lib/money";

test("groups thousands", () => {
  expect(formatPkr(800)).toBe("Rs 800");
  expect(formatPkr(1500)).toBe("Rs 1,500");
  expect(formatPkr(125000)).toBe("Rs 125,000");
});

test("calls nothing to pay free", () => {
  expect(formatPkr(0)).toBe("Free");
});
