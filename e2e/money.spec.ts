import { expect, makePlan, test, vote } from "./app";

test("the host sets the real price and collects the money in private", async ({ newPhone }) => {
  const host = await newPhone();
  const ali = await newPhone();
  const url = await makePlan(host);
  await vote(ali, url, "Ali", ["Bowling"]);
  await vote(await newPhone(), url, "Zara", ["Bowling"]);
  await host.reload();
  await host.getByRole("button", { name: "Confirm Bowling" }).click();
  await expect(host.getByText("About Rs 5,000 for the 2 people who said yes")).toBeVisible();

  await host.getByLabel("Real price per person").fill("Rs 2,200");
  await host.getByRole("button", { name: "Save the price" }).click();
  await expect(host.getByText("Nothing of Rs 4,400 collected.")).toBeVisible();
  await host.getByRole("button", { name: "Paid for Ali" }).click();
  await expect(host.getByText("Rs 2,200 of Rs 4,400 collected.")).toBeVisible();
  const reminder = await host.getByRole("link", { name: "Send a reminder" }).getAttribute("href");
  const text = new URL(reminder ?? "").searchParams.get("text");
  expect(text).toContain("Zara: Rs 2,200 each");
  expect(text).not.toContain("Ali");

  await ali.reload();
  await expect(ali.getByText("Rs 2,200 each", { exact: true })).toBeVisible();
  expect(await ali.content()).not.toContain("collected");
});
