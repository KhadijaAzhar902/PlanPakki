import { expect, test } from "vitest";
import { animalOf } from "@/lib/avatar";

test("a name keeps its animal", () => {
  expect(animalOf("Ali")).toBe(animalOf("ALI"));
  expect(animalOf("")).toBeTruthy();
});

test("a group of friends gets a good mix", () => {
  const names = [
    "Ali",
    "Zara",
    "Bilal",
    "Sana",
    "Hamza",
    "Ayesha",
    "Omar",
    "Fatima",
    "ثنا",
    "Usman",
  ];
  expect(new Set(names.map(animalOf)).size).toBeGreaterThanOrEqual(6);
});
