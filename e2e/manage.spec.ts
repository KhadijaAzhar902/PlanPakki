import type { Page } from "@playwright/test";
import { expect, makePlan, test, vote, YEAR } from "./app";

async function openManage(host: Page) {
  await host.getByRole("link", { name: "Change something in this plan" }).click();
  await expect(host.getByRole("heading", { name: "Manage your plan" })).toBeVisible();
}

test("the host moves an option, removes a vote and deletes the plan", async ({ newPhone }) => {
  const host = await newPhone();
  const ali = await newPhone();
  const url = await makePlan(host);
  await vote(ali, url, "Ali", ["Bowling"]);

  await openManage(host);
  await host.getByText("Bowling", { exact: true }).click();
  const option = host
    .getByRole("group")
    .filter({ has: host.getByText("Bowling", { exact: true }) });
  await option.getByLabel("Date").fill(`${YEAR}-06-05`);
  await option.getByRole("button", { name: "Save this option" }).click();
  await expect(option.getByText("Saved.")).toBeVisible();

  await ali.reload();
  await expect(ali.getByText("This one is new. Does it work for you?")).toBeVisible();
  await expect(ali.getByText("Waiting for Ali")).toBeVisible();

  host.on("dialog", (dialog) => dialog.accept());
  await host.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(host.getByRole("heading", { name: "Friends who voted" })).toHaveCount(0);
  await host.getByRole("button", { name: "Delete this plan" }).click();
  await expect(host.getByRole("link", { name: "Make a plan" })).toBeVisible();
  // Opened through the browser's own request, because a missing page is an error in the console
  expect((await ali.request.get(url)).status()).toBe(404);
});

test("only the host can open the manage page", async ({ newPhone }) => {
  const url = await makePlan(await newPhone());
  const friend = await newPhone();
  await friend.goto(`${url}/manage`);
  await expect(friend).toHaveURL(url);
});

test("voting closes after the last day", async ({ newPhone }) => {
  const host = await newPhone();
  const url = await makePlan(host);
  await openManage(host);
  await host.getByLabel("Last day to vote").fill(`${YEAR - 2}-01-02`);
  await host.getByRole("button", { name: "Save the details" }).click();
  await expect(host.getByText("Saved.")).toBeVisible();
  const friend = await newPhone();
  await friend.goto(url);
  await expect(friend.getByText(/Voting ended on \w+ 2 Jan\./)).toBeVisible();
  await expect(friend.getByRole("button", { name: "Save my vote" })).toHaveCount(0);
});
