import { expect, test } from "vitest";
import type { Answer } from "@/lib/answers";
import type { Option } from "@/lib/plans";
import { countVotes, findLeaders } from "@/lib/tally";
import { chai } from "./helpers";

const options: Option[] = ["a", "b", "c"].map((id) => ({ ...chai, id }));
const letters: Record<string, Answer> = { y: "yes", m: "maybe", n: "no" };

/** Each friend is written as three letters: "ymn" is yes to a, maybe to b, no to c. */
function count(...friends: string[]) {
  const voters = friends.map((friend, index) => ({
    id: String(index),
    name: `Friend ${index}`,
    answers: Object.fromEntries(
      options.flatMap(({ id }, i) => {
        const answer = letters[friend[i] ?? ""];
        return answer ? [[id, answer]] : [];
      }),
    ),
  }));
  const results = countVotes(options, voters);
  return { results, leaders: findLeaders(options, results).map((option) => option.id) };
}

test("lists who gave each answer", () => {
  const { results } = count("ymn", "yyn");
  expect(results.get("a")).toEqual({ yes: ["Friend 0", "Friend 1"], maybe: [], no: [], open: [] });
  expect(results.get("b")).toEqual({ yes: ["Friend 1"], maybe: ["Friend 0"], no: [], open: [] });
});

test.each([
  ["most yes votes win", ["ynn", "yyn", "nyn", "ynn"], ["a"]],
  ["one yes beats many maybes", ["ymn", "nmn", "nmn"], ["a"]],
  ["maybes decide between equal yes votes", ["yyn", "nmn"], ["b"]],
  ["equal yes and maybe votes are a tie", ["yyn", "mmn"], ["a", "b"]],
  ["maybes are enough when nobody said yes", ["nmn"], ["b"]],
  ["nothing leads without votes", [], []],
  ["nothing leads when everybody said no", ["nnn", "nnn"], []],
  ["an option without answers can still lose", ["yn", "yn"], ["a"]],
])("%s", (_, friends, leaders) => {
  expect(count(...friends).leaders).toEqual(leaders);
});

test("knows who did not answer an option yet", () => {
  expect(count("yyn", "yn").results.get("c")).toMatchObject({
    no: ["Friend 0"],
    open: ["Friend 1"],
  });
});
