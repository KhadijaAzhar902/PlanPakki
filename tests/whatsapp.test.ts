import { expect, test } from "vitest";
import { confirmedText, inviteText, paymentText, whatsappUrl } from "@/lib/whatsapp";
import { bowling, chai } from "./helpers";

const url = "https://planpakki.example/p/abcdefghjk";

test("the invitation survives the trip through the link", () => {
  const text = inviteText({ title: "Chai & paratha? 100%", hostName: "Sana" }, url);
  const link = new URL(whatsappUrl(text));
  expect(link.origin + link.pathname).toBe("https://wa.me/");
  expect([...link.searchParams.keys()]).toEqual(["text"]);
  expect(link.searchParams.get("text")).toBe(text);
  expect(text.split("\n").at(-1)).toBe(url);
});

test("the confirmed plan says what, where, when and how much", () => {
  expect(confirmedText({ title: "Weekend" }, chai, { url })).toBe(
    [
      "✅ *Weekend: plan pakki!*",
      "",
      "☕ Chai at Quetta Cafe",
      "📍 Gulshan",
      "🗓️ Sat 8 May, 6:00 pm",
      "💸 About Rs 300 each",
      "",
      url,
    ].join("\n"),
  );
});

test("leaves out the place when there is none", () => {
  const text = confirmedText({ title: "Weekend" }, { ...bowling, place: "", cost: 0 }, { url });
  expect(text).not.toContain("📍");
  expect(text).toContain("💸 Free\n\nhttps://");
});

test("says who is coming and who is not sure", () => {
  const text = confirmedText(
    { title: "Weekend" },
    chai,
    { url },
    {
      yes: ["Ali", "Zara"],
      maybe: ["Bilal"],
    },
  );
  expect(text).toContain("each\n🙋 Coming: Ali, Zara\n🤔 Maybe: Bilal\n\nhttps://");
});

test("the message can be in Roman Urdu", () => {
  const coming = { yes: ["Ali"], maybe: ["Bilal"] };
  expect(confirmedText({ title: "Weekend" }, chai, { url }, coming, "ur").split("\n")).toEqual([
    "✅ *Weekend: plan pakki!*",
    "",
    "☕ Chai at Quetta Cafe",
    "📍 Gulshan",
    "🗓️ Hafta 8 May, shaam 6:00 baje",
    "💸 Taqreeban Rs 300 har banda",
    "🙋 Aa rahe hain: Ali",
    "🤔 Shayad: Bilal",
    "",
    url,
  ]);
});

test("a real price is not called an estimate", () => {
  const line = (language: "en" | "ur") =>
    confirmedText({ title: "Weekend" }, chai, { url, exact: true }, undefined, language)
      .split("\n")
      .find((text) => text.startsWith("💸"));
  expect(line("en")).toBe("💸 Rs 300 each");
  expect(line("ur")).toBe("💸 Rs 300 har banda");
});

test("reminds the people who still have to pay", () => {
  const names = ["Ali", "Zara"];
  expect(paymentText({ title: "Weekend" }, names, 1500, "en")).toBe(
    "💸 *Weekend*\nAli, Zara: Rs 1,500 each is still open. Please send it soon!",
  );
  expect(paymentText({ title: "Weekend" }, names, 1500, "ur")).toBe(
    "💸 *Weekend*\nAli, Zara: Rs 1,500 har banda baqi hai. Bhejna mat bhoolna!",
  );
});
