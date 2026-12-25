import type { Answer, Voter } from "./answers";
import type { Option } from "./plans";

/** The names of the friends behind each answer, and of those who did not answer yet. */
export type Result = Record<Answer | "open", string[]>;

export function countVotes(options: Option[], voters: Voter[]): Map<string, Result> {
  const results = new Map<string, Result>();
  for (const { id } of options) {
    const result: Result = { yes: [], maybe: [], no: [], open: [] };
    for (const voter of voters) {
      result[voter.answers[id] ?? "open"].push(voter.name);
    }
    results.set(id, result);
  }
  return results;
}

/**
 * The options that work for the most people: most yes votes, then most maybes. More than one
 * means a tie, and none means that nothing works for anybody yet.
 */
export function findLeaders(options: Option[], results: Map<string, Result>): Option[] {
  let leaders: Option[] = [];
  let best = { yes: 0, maybe: 0 };
  for (const option of options) {
    const result = results.get(option.id);
    const yes = result?.yes.length ?? 0;
    const maybe = result?.maybe.length ?? 0;
    if (yes + maybe === 0) continue;
    if (yes > best.yes || (yes === best.yes && maybe > best.maybe)) {
      best = { yes, maybe };
      leaders = [option];
    } else if (yes === best.yes && maybe === best.maybe) {
      leaders.push(option);
    }
  }
  return leaders;
}
