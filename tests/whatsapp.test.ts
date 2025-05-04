import { expect, test } from "vitest";
import { inviteText, whatsappUrl } from "@/lib/whatsapp";

const url = "https://planpakki.example/p/abcdefghjk";

test("the invitation survives the trip through the link", () => {
  const text = inviteText({ title: "Chai & paratha? 100%", hostName: "Sana" }, url);
  const link = new URL(whatsappUrl(text));
  expect(link.origin + link.pathname).toBe("https://wa.me/");
  expect([...link.searchParams.keys()]).toEqual(["text"]);
  expect(link.searchParams.get("text")).toBe(text);
  expect(text.split("\n").at(-1)).toBe(url);
});
