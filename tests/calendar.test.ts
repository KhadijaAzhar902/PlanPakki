import { expect, test } from "vitest";
import { calendarFile } from "@/lib/calendar";
import { chai } from "./helpers";

const plan = { id: "abc", title: "Weekend" };
const url = "https://planpakki.example/p/abcdefghjk";

test("times are converted from Pakistani time", () => {
  const file = calendarFile(plan, chai, url, 0);
  expect(file).toContain("\r\nDTSTART:20270508T130000Z\r\nDTEND:20270508T150000Z\r\n");
  expect(file).toContain("\r\nDTSTAMP:19700101T000000Z\r\n");
});

test("an early breakfast starts on the day before in UTC", () => {
  expect(calendarFile(plan, { ...chai, time: "04:30" }, url)).toContain("DTSTART:20270507T233000Z");
});

test("special letters cannot add lines of their own", () => {
  const file = calendarFile(plan, { ...chai, title: "Chai, paratha; \\ more" }, url);
  expect(file).toContain("SUMMARY:☕ Chai\\, paratha\\; \\\\ more\r\n");
});

test("long lines are folded without breaking a letter", () => {
  const title = "چائے اور پراٹھا ".repeat(5).trim();
  const file = calendarFile(plan, { ...chai, title, place: "" }, url);
  expect(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
  expect(file.replaceAll("\r\n ", "")).toContain(`SUMMARY:☕ ${title}\r\n`);
  expect(file).not.toContain("LOCATION");
});
