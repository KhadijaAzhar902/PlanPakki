import { expect, test } from "vitest";
import { landingAngle, pointAt, sliceMiddle, slicePath } from "@/lib/wheel";

test("angles start at the top and run clockwise", () => {
  expect(pointAt(0, 100)).toEqual({ x: 0, y: -100 });
  expect(pointAt(90, 100)).toEqual({ x: 100, y: 0 });
  expect(pointAt(180, 100)).toEqual({ x: 0, y: 100 });
});

test("draws a quarter slice", () => {
  expect(slicePath(0, 4, 100)).toBe("M0 0L0 -100A100 100 0 0 1 100 0Z");
});

test.each([2, 3, 4, 5, 6, 7, 8])("with %i slices the winner stops under the pointer", (count) => {
  for (let index = 0; index < count; index++) {
    const angle = landingAngle(index, count, 5);
    expect((sliceMiddle(index, count) + angle) % 360).toBeCloseTo(0);
    expect(angle).toBeGreaterThan(5 * 360 - 1);
    expect(angle).toBeLessThan(6 * 360);
  }
});
