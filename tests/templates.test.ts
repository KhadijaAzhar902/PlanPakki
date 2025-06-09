import { expect, test } from "vitest";
import { fromPlan, fromTemplate, TEMPLATES } from "@/lib/templates";
import { checkPlan } from "@/lib/validate";
import { savePlan, testDb } from "./helpers";

const NOW = Date.parse("2027-06-09T12:00:00Z");

test.each(Object.keys(TEMPLATES))("%s only needs a name, dates, times and costs", (name) => {
  const start = fromTemplate(name);
  if (!start) throw new Error("no template");
  const missing = checkPlan(start, NOW);
  expect(missing.ok ? [] : Object.keys(missing.errors).sort()).toEqual([
    "hostName",
    "options.0.cost",
    "options.0.date",
    "options.0.time",
    "options.1.cost",
    "options.1.date",
    "options.1.time",
  ]);
});

test("an unknown idea starts empty", () => {
  expect(fromTemplate("nope")).toBeUndefined();
  expect(fromTemplate("constructor")).toBeUndefined();
});

test("an old plan only needs new dates", async () => {
  const { plan } = await savePlan(await testDb());
  const start = fromPlan(plan, "Sana");
  expect(start.options[1]).toMatchObject({
    title: "Bowling",
    time: "20:30",
    cost: "2500",
    date: "",
  });
  const missing = checkPlan(start, NOW);
  expect(missing.ok ? [] : Object.keys(missing.errors)).toEqual([
    "options.0.date",
    "options.1.date",
  ]);
});
