import { expect, test } from "vitest";
import { drawableTitle } from "@/lib/preview";

test("leaves emoji out and refuses letters that would look broken", () => {
  expect(drawableTitle("Eid ka teesra din 🎉")).toBe("Eid ka teesra din");
  expect(drawableTitle("Café & chai, 5+1!")).toBe("Café & chai, 5+1!");
  expect(drawableTitle("عید کا دن")).toBeNull();
  expect(drawableTitle("🎉")).toBeNull();
});
