import { expect, makePlan, test, vote } from "./app";

test("a ready-made idea and the weekend buttons fill in the form", async ({ newPhone }) => {
  const page = await newPhone();
  await page.goto("/new");
  await page.getByRole("link", { name: "Movie night" }).click();
  await expect(page.getByLabel("Name of the plan")).toHaveValue("Movie night");
  const option = page.getByRole("group", { name: "Option 1" });
  await expect(option.getByRole("radio", { name: "Movie" })).toBeChecked();
  await option.getByRole("button", { name: /^Sat / }).click();
  await expect(option.getByLabel("Date")).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByRole("group", { name: "Option 2" }).getByLabel("Date")).toHaveValue("");
});

test("an old plan can be used again", async ({ newPhone }) => {
  const host = await newPhone();
  const url = await makePlan(host);
  await vote(await newPhone(), url, "Ali", ["Bowling"]);
  await host.reload();
  await host.getByRole("button", { name: "Confirm Bowling" }).click();
  await host.getByRole("link", { name: "Plan something like this again" }).click();
  await expect(host.getByLabel("Your name")).toHaveValue("Sana");
  const bowling = host.getByRole("group", { name: "Option 2" });
  await expect(bowling.getByLabel("What")).toHaveValue("Bowling");
  await expect(bowling.getByLabel("Cost")).toHaveValue("2500");
  await expect(bowling.getByLabel("Date")).toHaveValue("");
});
