import { expect, test } from "vitest";
import { formatPkr, parsePkr } from "@/lib/money";

test("groups thousands", () => {
  expect(formatPkr(800)).toBe("Rs 800");
  expect(formatPkr(1500)).toBe("Rs 1,500");
  expect(formatPkr(125000)).toBe("Rs 125,000");
});

test("calls nothing to pay free", () => {
  expect(formatPkr(0)).toBe("Free");
});

test.each([
  ["1500", 1500],
  [" 1,500 ", 1500],
  ["Rs. 1,500", 1500],
  ["rs 800", 800],
  ["PKR 2000", 2000],
  ["1500/-", 1500],
  ["1,25,000", 125000],
  ["2k", 2000],
  ["2.5k", 2500],
  ["0", 0],
  ["Free", 0],
])("reads %j", (text, amount) => {
  expect(parsePkr(text)).toBe(amount);
});

test.each(["", "about 500", "-500", "12.50", "1,5", "1e5", "500-800", "٥٠٠"])(
  "refuses %j",
  (text) => {
    expect(parsePkr(text)).toBeNull();
  },
);
