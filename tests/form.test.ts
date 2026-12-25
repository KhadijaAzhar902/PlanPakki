import { expect, test } from "vitest";
import { field, readPlan } from "@/lib/form";

test("reads numbered options in order", () => {
  const form = new FormData();
  form.set("title", "Weekend");
  form.set("options.0.title", "Chai");
  form.set("options.0.cost", "300");
  form.set("options.1.title", "Bowling");
  const plan = readPlan(form);
  expect(plan.title).toBe("Weekend");
  expect(plan.options.map((option) => option.title)).toEqual(["Chai", "Bowling"]);
  expect(plan.options[0]).toMatchObject({ cost: "300", date: "" });
});

test("reads no more than one option over the limit", () => {
  const form = new FormData();
  for (let index = 0; index < 1000; index++) form.set(`options.${index}.title`, "x");
  expect(readPlan(form).options).toHaveLength(9);
});

test("a file where text belongs is empty", () => {
  const form = new FormData();
  form.set("title", new File(["x"], "x.txt"));
  expect(field(form, "title")).toBe("");
});
