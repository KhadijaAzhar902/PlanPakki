import { answer, expect, makePlan, test, vote } from "./app";

test("friends vote, the wheel breaks the tie and the plan is shared", async ({ newPhone }) => {
  const host = await newPhone();
  const url = await makePlan(host);
  const ali = await newPhone();
  const zara = await newPhone();
  // Ali votes again before the phone has heard about the decision
  await ali.route("**/version", () => {});
  await Promise.all([
    vote(ali, url, "Ali", ["Chai and paratha", "Bowling"]),
    vote(zara, url, "Zara", ["Chai and paratha"]),
  ]);

  await host.reload();
  await expect(host.getByText("Chai and paratha works for the most people.")).toBeVisible();
  await expect(host.getByText("Works for 2 of 2")).toBeVisible();

  await host.getByText("See all votes in one table").click();
  const row = host.getByRole("row", { name: /Zara/ });
  await expect(row.getByRole("cell")).toHaveText(["Yes", "No", "No"]);

  await answer(zara, "Bowling", "Yes");
  await zara.getByRole("button", { name: "Update my vote" }).click();
  await expect(zara.getByText("It’s a tie between Chai and paratha and Bowling.")).toBeVisible();
  await expect(zara.getByRole("button", { name: "Spin the wheel" })).toHaveCount(0);

  await host.reload();
  await host.getByRole("button", { name: "Spin the wheel" }).click();
  const verdict = host.getByText(/^The wheel says/);
  await expect(verdict).toBeVisible({ timeout: 10_000 });
  const winner = (await verdict.innerText()).replace("The wheel says ", "").replace(".", "");
  expect(["Chai and paratha", "Bowling"]).toContain(winner);
  await zara.reload();
  await expect(zara.getByText(`The wheel says ${winner}.`)).toBeVisible();

  await host.getByRole("button", { name: `Confirm ${winner}` }).click();
  await expect(host.getByText("Pakki!", { exact: true })).toBeVisible();
  const link = await host.getByRole("link", { name: "Share on WhatsApp" }).getAttribute("href");
  const message = new URL(link ?? "").searchParams.get("text");
  expect(message).toContain("Weekend scene: plan pakki!");
  expect(message).toContain(winner);
  expect(message).toContain(url);

  await ali.getByRole("button", { name: "Update my vote" }).click();
  await expect(ali.getByText("Voting has ended.")).toBeVisible();
  await ali.reload();
  await expect(ali.getByText("Pakki!", { exact: true })).toBeVisible();
});

test("the private link makes another phone the host", async ({ newPhone }) => {
  const host = await newPhone();
  const url = await makePlan(host);
  await host.getByText("Manage this plan from another device").click();
  const link = await host.getByLabel("Your private host link").inputValue();

  const laptop = await newPhone();
  await laptop.goto(url);
  await expect(laptop.getByText("Get your friends to vote")).toHaveCount(0);
  await laptop.goto(`${url}/host#not-the-secret`);
  await expect(laptop.getByText("This host link does not work.")).toBeVisible();
  await laptop.goto("about:blank");
  await laptop.goto(link);
  await expect(laptop.getByText("Get your friends to vote")).toBeVisible();
  expect(laptop.url()).toBe(url);
});

test("a problem is explained and nothing typed is lost", async ({ newPhone }) => {
  const page = await newPhone();
  await page.goto("/new");
  await page.getByLabel("Your name").fill("Sana");
  await page.getByRole("group", { name: "Option 1" }).getByLabel("What").fill("Nihari");
  await page.getByRole("button", { name: "Make the plan" }).click();
  await expect(page.getByLabel("Name of the plan")).toBeFocused();
  await expect(page.getByLabel("Name of the plan")).toHaveAccessibleDescription(
    "Give your plan a name.",
  );
  await expect(page.getByLabel("Your name")).toHaveValue("Sana");
  await expect(page.getByRole("group", { name: "Option 1" }).getByLabel("What")).toHaveValue(
    "Nihari",
  );
});

test("voting works before JavaScript has loaded", async ({ newPhone }) => {
  const url = await makePlan(await newPhone());
  const slow = await newPhone({ javaScriptEnabled: false });
  await vote(slow, url, "Bilal", ["Bowling"]);
  await expect(slow.getByText("Bowling works for the most people.")).toBeVisible();
});

test("everything fits on a small phone", async ({ newPhone }) => {
  const page = await newPhone({ viewport: { width: 320, height: 600 } });
  const url = await makePlan(page, "Averyveryverylongplannamewithoutanyspacesinitatall");
  await vote(page, url, "Someonewithaveryveryverylongname", ["Bowling"]);
  for (const path of ["/", "/new", url]) {
    await page.goto(path);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra, path).toBe(0);
  }
});

test("an unknown plan is explained", async ({ page }) => {
  const response = await page.goto("/p/aaaaaaaaaa");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();
});

test("a shared link has a preview picture", async ({ newPhone, request }) => {
  const page = await newPhone();
  await makePlan(page);
  const picture = await page.locator("meta[property='og:image']").getAttribute("content");
  const response = await request.get(picture ?? "");
  expect(response.headers()["content-type"]).toBe("image/png");
  expect((await response.body()).length).toBeGreaterThan(5000);
});

test("browsers that ask for favicon.ico get the icon", async ({ request }) => {
  const response = await request.get("/favicon.ico");
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
});
