import { expect, test } from "vitest";
import {
  comingWeekend,
  formatDate,
  formatDateUrdu,
  formatTime,
  formatTimeUrdu,
  isDate,
  isTime,
  today,
} from "@/lib/dates";

test("knows real dates", () => {
  expect(isDate("2027-05-09")).toBe(true);
  expect(isDate("2028-02-29")).toBe(true);
  expect(isDate("2027-02-29")).toBe(false);
  expect(isDate("2027-13-01")).toBe(false);
  expect(isDate("9 May")).toBe(false);
});

test("knows real times", () => {
  expect(isTime("00:00")).toBe(true);
  expect(isTime("23:59")).toBe(true);
  expect(isTime("24:00")).toBe(false);
  expect(isTime("7:30")).toBe(false);
});

test("writes dates and times like a person", () => {
  expect(formatDate("2027-05-09")).toBe("Sun 9 May");
  expect(formatTime("19:30")).toBe("7:30 pm");
  expect(formatTime("00:05")).toBe("12:05 am");
  expect(formatTime("12:00")).toBe("12:00 pm");
});

test("a new day starts at midnight in Pakistan", () => {
  expect(today(Date.parse("2027-05-08T18:59:59Z"))).toBe("2027-05-08");
  expect(today(Date.parse("2027-05-08T19:00:00Z"))).toBe("2027-05-09");
});

test("writes dates and times in Roman Urdu", () => {
  expect(formatDateUrdu("2027-05-09")).toBe("Itwar 9 May");
  expect(formatDateUrdu("2027-05-14")).toBe("Juma 14 May");
  expect(["00:30", "05:00", "13:15", "16:00", "19:30", "20:00"].map(formatTimeUrdu)).toEqual([
    "raat 12:30 baje",
    "subah 5:00 baje",
    "dopahar 1:15 baje",
    "shaam 4:00 baje",
    "shaam 7:30 baje",
    "raat 8:00 baje",
  ]);
});

test("offers the coming weekend, including today", () => {
  expect(comingWeekend("2027-06-09")).toEqual(["2027-06-11", "2027-06-12", "2027-06-13"]);
  expect(comingWeekend("2027-06-12")).toEqual(["2027-06-12", "2027-06-13", "2027-06-18"]);
  expect(comingWeekend("2027-12-30")).toEqual(["2027-12-31", "2028-01-01", "2028-01-02"]);
});
