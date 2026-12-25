import { expect, test } from "vitest";
import { checkIdea, checkOption, checkPlan, checkVote, cleanLine, LIMITS } from "@/lib/validate";

const NOW = Date.parse("2027-05-03T12:00:00Z");
const chai = {
  kind: "chai",
  title: "Chai at Quetta Cafe",
  place: "Gulshan",
  date: "2027-05-08",
  time: "18:00",
  cost: "300",
};
const blank = { kind: "food", title: "", place: "", date: "", time: "", cost: "" };
const plan = { title: "Weekend", hostName: "Sana", note: "", lastDay: "", options: [chai, chai] };

test("accepts a good plan and turns the cost into a number", () => {
  const checked = checkPlan(
    { ...plan, title: "  Weekend   scene ", options: [chai, blank, chai] },
    NOW,
  );
  expect(checked).toMatchObject({ ok: true, value: { title: "Weekend scene" } });
  expect(checked.ok && checked.value.options).toEqual([
    { ...chai, cost: 300 },
    { ...chai, cost: 300 },
  ]);
});

test("reports every problem at once, by field", () => {
  const bad = { ...chai, title: " ", date: "2027-05-02", time: "", cost: "lots" };
  const checked = checkPlan({ ...plan, title: "", hostName: "", options: [chai, bad] }, NOW);
  expect(checked.ok ? [] : Object.keys(checked.errors).sort()).toEqual([
    "hostName",
    "options.1.cost",
    "options.1.date",
    "options.1.time",
    "options.1.title",
    "title",
  ]);
});

test("needs two options and allows no more than the limit", () => {
  const one = checkPlan({ ...plan, options: [chai, blank] }, NOW);
  expect(one).toMatchObject({ ok: false, errors: { options: expect.stringContaining("two") } });
  const many = checkPlan({ ...plan, options: Array(LIMITS.options + 1).fill(chai) }, NOW);
  expect(many).toMatchObject({ ok: false, errors: { options: expect.stringContaining("8") } });
});

test("today is still allowed", () => {
  expect(checkOption({ ...chai, date: "2027-05-03" }, NOW).ok).toBe(true);
});

test("limits length and cost", () => {
  const checked = checkOption({ ...chai, title: "x".repeat(81), cost: "1000001" }, NOW);
  expect(checked.ok ? [] : Object.keys(checked.errors).sort()).toEqual(["cost", "title"]);
});

test("an unknown kind becomes other", () => {
  expect(checkOption({ ...chai, kind: "__proto__" }, NOW)).toMatchObject({
    value: { kind: "other" },
  });
});

test("removes characters that could disguise a name but keeps Urdu", () => {
  expect(cleanLine("Sa\u202ena\n\u200b ")).toBe("Sa na");
  expect(cleanLine(" ثنا  خان ")).toBe("ثنا خان");
});

test("a blank answer counts as a no", () => {
  const checked = checkVote({ name: " Ali ", answers: { a: "yes", b: "" } }, ["a", "b"]);
  expect(checked).toEqual({ ok: true, value: { name: "Ali", answers: { a: "yes", b: "no" } } });
});

test("a vote needs a name and at least one answer", () => {
  const checked = checkVote({ name: "", answers: { c: "yes" } }, ["a", "b"]);
  expect(checked.ok ? [] : Object.keys(checked.errors)).toEqual(["name", "answers"]);
});

test("an unknown answer counts as a no", () => {
  const checked = checkVote({ name: "Ali", answers: { a: "definitely" } }, ["a"]);
  expect(checked).toMatchObject({ value: { answers: { a: "no" } } });
});

test("an idea needs a few words", () => {
  expect(checkIdea({ title: " Karting ", place: "" })).toEqual({
    ok: true,
    value: { title: "Karting", place: "" },
  });
  expect(checkIdea({ title: " ", place: "x".repeat(200) })).toMatchObject({
    ok: false,
    errors: { title: "What is your idea?", place: expect.stringContaining("120") },
  });
});
