import { expect, makePlan, test, vote, YEAR } from "./app";

test("an idea from a friend becomes an option", async ({ newPhone }) => {
  const host = await newPhone();
  const ali = await newPhone();
  const url = await makePlan(host);
  await ali.goto(url);
  await expect(ali.getByText("Suggest something else")).toHaveCount(0);
  await vote(ali, url, "Ali", ["Bowling"]);
  await ali.getByText("Suggest something else").click();
  await ali.getByLabel("Your idea").fill("Karting");
  await ali.getByRole("button", { name: "Suggest it" }).click();
  await expect(ali.getByText("Karting from Ali")).toBeVisible();

  await host.goto(`${url}/manage`);
  const idea = host.getByRole("group").filter({ hasText: "Idea from Ali: Karting" });
  await idea.getByText("Idea from Ali: Karting").click();
  await expect(idea.getByLabel("What")).toHaveValue("Karting");
  await idea.getByLabel("Date").fill(`${YEAR}-05-09`);
  await idea.getByLabel("Time").fill("17:00");
  await idea.getByLabel("Cost").fill("3000");
  await idea.getByRole("button", { name: "Add this option" }).click();
  await expect(host.getByText("Idea from Ali: Karting")).toHaveCount(0);

  await ali.reload();
  await expect(ali.getByRole("heading", { name: "Karting" })).toBeVisible();
  await expect(ali.getByText("Karting from Ali")).toHaveCount(0);
});

test("friends talk, and only the writer and the host can remove a comment", async ({
  newPhone,
}) => {
  const host = await newPhone();
  const ali = await newPhone();
  const zara = await newPhone();
  const url = await makePlan(host);
  await vote(ali, url, "Ali", ["Bowling"]);
  await vote(zara, url, "Zara", ["Bowling"]);
  await ali.getByLabel("Say something to the group").fill("<b>I can drive</b>");
  await ali.getByRole("button", { name: "Send" }).click();
  await expect(ali.getByText("Ali <b>I can drive</b>")).toBeVisible();
  await expect(ali.getByLabel("Say something to the group")).toHaveValue("");

  await zara.reload();
  await expect(zara.getByText("Ali <b>I can drive</b>")).toBeVisible();
  await expect(zara.getByRole("button", { name: "Remove" })).toHaveCount(0);
  await host.reload();
  host.on("dialog", (dialog) => dialog.accept());
  await host.getByRole("button", { name: "Remove" }).click();
  await expect(host.getByText("I can drive")).toHaveCount(0);
});
