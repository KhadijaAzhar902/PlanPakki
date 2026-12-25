import { answer, expect, makePlan, test, vote } from "./app";

test("votes, the wheel and the decision appear on open pages", async ({ newPhone }) => {
  const host = await newPhone();
  const ali = await newPhone();
  const url = await makePlan(host);
  await vote(ali, url, "Ali", ["Bowling", "Chai and paratha"]);
  await ali.getByLabel("Say something to the group").fill("half a sent");
  await answer(ali, "Hawke's Bay picnic", "Maybe");

  await vote(await newPhone(), url, "Zara", ["Bowling", "Chai and paratha"]);
  await expect(ali.getByText("Works for 2 of 2")).toHaveCount(2, { timeout: 15_000 });
  await expect(ali.getByRole("status").filter({ hasText: "It’s a tie between" })).toBeVisible();
  await expect(ali.getByLabel("Say something to the group")).toHaveValue("half a sent");
  await expect(
    ali.getByRole("radiogroup", { name: /Hawke/ }).getByRole("radio", { name: "Maybe" }),
  ).toBeChecked();

  await host.getByRole("button", { name: "Spin the wheel" }).click({ timeout: 15_000 });
  await expect(ali.getByText(/^The wheel says/)).toBeVisible({ timeout: 25_000 });
  await host
    .getByRole("button", { name: /^Confirm / })
    .first()
    .click();
  await expect(ali.getByText("Pakki!", { exact: true })).toBeVisible({ timeout: 15_000 });
});

test("the app can be installed", async ({ page, request }) => {
  await page.goto("/");
  const link = await page.locator("link[rel=manifest]").getAttribute("href");
  const manifest = await (await request.get(link ?? "")).json();
  expect(manifest.display).toBe("standalone");
  for (const { src, type } of manifest.icons) {
    expect((await request.get(src)).headers()["content-type"], src).toContain(type);
  }
});

test("the first page lists the plans of this device", async ({ newPhone }) => {
  const host = await newPhone();
  await makePlan(host, "Eid lunch");
  await host.goto("/");
  await expect(host.getByRole("link", { name: "Eid lunch" })).toBeVisible();
  const stranger = await newPhone();
  await stranger.goto("/");
  await expect(stranger.getByText("Your plans on this device")).toHaveCount(0);
});

test("a vote survives a lost connection", async ({ browser }) => {
  // Without the usual fixture, because the browser reports the lost connection as an error
  const context = await browser.newContext();
  const page = await context.newPage();
  const url = await makePlan(page);
  await page.goto(url);
  await answer(page, "Bowling", "Yes");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Save my vote" }).click();
  await expect(page.getByText("There is no connection right now.")).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("button", { name: "Save my vote" }).click();
  await expect(page.getByText("Your vote is in.")).toBeVisible();
  await expect(page.getByText("Bowling works for the most people.")).toBeVisible();
  await context.close();
});
