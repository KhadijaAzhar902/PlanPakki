import { expect, makePlan, test, vote, YEAR } from "./app";

test("a confirmed plan can go into calendars, chats and back to voting", async ({ newPhone }) => {
  const host = await newPhone({ permissions: ["clipboard-read", "clipboard-write"] });
  const url = await makePlan(host);
  await vote(await newPhone(), url, "Ali", ["Bowling"]);
  expect((await host.request.get(`${url}/calendar.ics`)).status()).toBe(404);

  await host.reload();
  await host.getByRole("button", { name: "Confirm Bowling" }).click();
  await expect(host.getByText("Pakki!", { exact: true })).toBeVisible();
  const file = await host.request.get(`${url}/calendar.ics`);
  expect(file.headers()["content-type"]).toContain("text/calendar");
  expect(await file.text()).toContain(`DTSTART:${YEAR}0502T150000Z`);
  await expect(host.getByRole("link", { name: "Find it on the map" })).toHaveAttribute(
    "href",
    /query=Karsaz/,
  );

  await host.getByRole("button", { name: "Write it in Roman Urdu" }).click();
  await expect(host.getByText("Aa rahe hain: Ali")).toBeVisible();
  const link = await host.getByRole("link", { name: "Share on WhatsApp" }).getAttribute("href");
  expect(new URL(link ?? "").searchParams.get("text")).toContain("raat 8:00 baje");

  await host.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await host.getByRole("button", { name: "Share another way" }).click();
  await expect(host.getByText("Copied.")).toBeVisible();
  expect(await host.evaluate(() => navigator.clipboard.readText())).toContain("Aa rahe hain: Ali");

  host.on("dialog", (dialog) => dialog.accept());
  await host.getByRole("button", { name: "Change the decision" }).click();
  await expect(host.getByText("Bowling works for the most people.")).toBeVisible();
});
