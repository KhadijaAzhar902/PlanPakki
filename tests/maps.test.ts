import { expect, test } from "vitest";
import { mapsUrl } from "@/lib/maps";

test("searches for the place as it was written", () => {
  const { searchParams } = new URL(mapsUrl("Café & Grill #2, Karachi"));
  expect(searchParams.get("query")).toBe("Café & Grill #2, Karachi");
  expect(searchParams.get("api")).toBe("1");
});
