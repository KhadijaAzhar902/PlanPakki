export const ANSWERS = ["yes", "maybe", "no"] as const;
export type Answer = (typeof ANSWERS)[number];
/** Answers by option id. */
export type Answers = Record<string, Answer>;
export type Voter = { id: string; name: string; answers: Answers };
export type NewVote = { name: string; answers: Answers };
