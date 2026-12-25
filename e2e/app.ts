import { type Browser, test as base, expect, type Page } from "@playwright/test";

export { expect };

/** Fails a test when the browser reports an error, such as a script that was blocked. */
function watch(page: Page, problems: string[]) {
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`${message.text()} ${message.location().url}`);
  });
}

type Fixtures = { newPhone: (options?: Parameters<Browser["newContext"]>[0]) => Promise<Page> };

export const test = base.extend<Fixtures>({
  /** Opens the app like another person would, with cookies of their own. */
  newPhone: async ({ browser, contextOptions }, use) => {
    const problems: string[] = [];
    const contexts: Awaited<ReturnType<Browser["newContext"]>>[] = [];
    await use(async (options) => {
      const context = await browser.newContext({ ...contextOptions, ...options });
      contexts.push(context);
      const page = await context.newPage();
      watch(page, problems);
      return page;
    });
    for (const context of contexts) await context.close();
    expect(problems).toEqual([]);
  },
});

const OPTIONS = [
  ["Chai", "Chai and paratha", "Boat Basin", "18:30", "600"],
  ["Games", "Bowling", "Karsaz", "20:00", "2.5k"],
  ["Beach", "Hawke's Bay picnic", "", "09:00", "1,500"],
] as const;

/** Next year, so that the dates never lie in the past. */
export const YEAR = new Date().getFullYear() + 1;

export async function makePlan(page: Page, title = "Weekend scene"): Promise<string> {
  await page.goto("/new");
  await page.getByLabel("Name of the plan").fill(title);
  await page.getByLabel("Your name").fill("Sana");
  await page.getByRole("button", { name: "Add another option" }).click();
  for (const [index, [kind, what, where, time, cost]] of OPTIONS.entries()) {
    const option = page.getByRole("group", { name: `Option ${index + 1}` });
    await option.getByRole("radio", { name: kind }).check();
    await option.getByLabel("What").fill(what);
    await option.getByLabel("Where").fill(where);
    await option.getByLabel("Date").fill(`${YEAR}-05-0${index + 1}`);
    await option.getByLabel("Time").fill(time);
    await option.getByLabel("Cost").fill(cost);
  }
  await page.getByRole("button", { name: "Make the plan" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  return page.getByLabel("Link for friends").inputValue();
}

export async function answer(page: Page, option: string, choice: "Yes" | "Maybe" | "No") {
  const picker = page.getByRole("radiogroup", { name: `Does ${option} work for you?` });
  await picker.getByRole("radio", { name: choice, exact: true }).check();
}

export async function vote(page: Page, url: string, name: string, yes: string[]) {
  await page.goto(url);
  for (const option of yes) await answer(page, option, "Yes");
  await page.getByLabel("Your name").fill(name);
  await page.getByRole("button", { name: "Save my vote" }).click();
  await expect(page.getByText("Your vote is in.")).toBeVisible();
}
