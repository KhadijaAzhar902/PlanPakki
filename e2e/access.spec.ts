import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { answer, expect, makePlan, test, vote } from "./app";

async function problems(page: Page) {
  // Let animations end, because half-faded text has too little contrast
  await page.evaluate(() => Promise.all(document.getAnimations().map((one) => one.finished)));
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id}: ${node.target.join(" ")} ${node.any[0]?.message ?? ""}`),
  );
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`no known accessibility problems in ${colorScheme} mode`, async ({ newPhone }) => {
    const host = await newPhone({ colorScheme, reducedMotion: "reduce" });
    await host.goto("/");
    expect(await problems(host)).toEqual([]);
    await host.getByRole("link", { name: "Privacy" }).click();
    await expect(host.getByRole("heading", { name: "Privacy" })).toBeVisible();
    expect(await problems(host)).toEqual([]);
    await host.goto("/new");
    await host.getByRole("button", { name: "Make the plan" }).click();
    await expect(host.getByText("Give your plan a name.")).toBeVisible();
    expect(await problems(host)).toEqual([]);

    const url = await makePlan(host);
    await answer(host, "Hawke's Bay picnic", "Maybe");
    await vote(host, url, "Sana", ["Bowling", "Chai and paratha"]);
    await host.getByRole("button", { name: "Spin the wheel" }).click();
    await expect(host.getByText(/^The wheel says/)).toBeVisible();
    for (const summary of await host.locator("summary").all()) await summary.click();
    expect(await problems(host)).toEqual([]);

    await host.goto(`${url}/manage`);
    for (const summary of await host.locator("summary").all()) await summary.click();
    expect(await problems(host)).toEqual([]);

    await host.goto(url);
    await host
      .getByRole("button", { name: /^Confirm / })
      .first()
      .click();
    await expect(host.getByText("Pakki!", { exact: true })).toBeVisible();
    expect(await problems(host)).toEqual([]);
  });
}
