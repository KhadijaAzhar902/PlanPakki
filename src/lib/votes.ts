import type { Client } from "@libsql/client";
import type { Answer, NewVote, Voter } from "./answers";
import { hashToken, newId, newToken } from "./ids";
import type { Plan } from "./plans";
import { LIMITS } from "./validate";

export type Refusal = "name" | "full";

function nameKey(name: string): string {
  return name.toLocaleLowerCase("en");
}

function saveAnswer(voterId: string, optionId: string, answer: Answer) {
  return {
    // Joining the tables means that an answer can only be saved for an option of the same plan
    sql: `INSERT INTO votes (voter_id, option_id, answer)
      SELECT voters.id, options.id, ? FROM voters JOIN options USING (plan_id)
      WHERE voters.id = ? AND options.id = ?
      ON CONFLICT (voter_id, option_id) DO UPDATE SET answer = excluded.answer`,
    args: [answer, voterId, optionId],
  };
}

export async function addVote(
  db: Client,
  plan: Plan,
  vote: NewVote,
): Promise<{ token: string } | { refused: Refusal }> {
  const id = newId();
  const token = newToken();
  const key = nameKey(vote.name);
  const [added] = await db.batch(
    [
      {
        sql: `INSERT INTO voters (id, plan_id, token_hash, name, name_key, created_at)
          SELECT ?, ?, ?, ?, ?, ?
          WHERE (SELECT count(*) FROM voters WHERE plan_id = ?) < ?
            AND NOT EXISTS (SELECT 1 FROM voters WHERE plan_id = ? AND name_key = ?)`,
        args: [
          ...[id, plan.id, hashToken(token), vote.name, key, Date.now()],
          ...[plan.id, LIMITS.voters, plan.id, key],
        ],
      },
      ...Object.entries(vote.answers).map(([option, answer]) => saveAnswer(id, option, answer)),
    ],
    "write",
  );
  if (added?.rowsAffected === 1) return { token };
  const { rows } = await db.execute({
    sql: "SELECT 1 FROM voters WHERE plan_id = ? AND name_key = ?",
    args: [plan.id, key],
  });
  return { refused: rows.length > 0 ? "name" : "full" };
}

export async function getVoters(db: Client, plan: Plan): Promise<Voter[]> {
  const { rows } = await db.execute({
    sql: `SELECT voters.id, name, option_id, answer FROM voters
      LEFT JOIN votes ON votes.voter_id = voters.id
      WHERE plan_id = ? ORDER BY created_at, voters.rowid`,
    args: [plan.id],
  });
  const voters = new Map<string, Voter>();
  for (const row of rows) {
    const id = row.id as string;
    const voter = voters.get(id) ?? { id, name: row.name as string, answers: {} };
    if (row.option_id) voter.answers[row.option_id as string] = row.answer as Answer;
    voters.set(id, voter);
  }
  return [...voters.values()];
}

export async function findVoter(
  db: Client,
  plan: Plan,
  token: string | undefined,
): Promise<string | null> {
  if (!token) return null;
  const { rows } = await db.execute({
    sql: "SELECT id FROM voters WHERE plan_id = ? AND token_hash = ?",
    args: [plan.id, hashToken(token)],
  });
  return (rows[0]?.id as string | undefined) ?? null;
}

export async function changeVote(
  db: Client,
  plan: Plan,
  voterId: string,
  vote: NewVote,
): Promise<{ refused?: Refusal }> {
  const answers = Object.entries(vote.answers);
  const [renamed] = await db.batch(
    [
      {
        // OR IGNORE leaves the row alone when another friend already has this name
        sql: "UPDATE OR IGNORE voters SET name = ?, name_key = ? WHERE id = ? AND plan_id = ?",
        args: [vote.name, nameKey(vote.name), voterId, plan.id],
      },
      ...answers.map(([option, answer]) => saveAnswer(voterId, option, answer)),
    ],
    "write",
  );
  return renamed?.rowsAffected === 1 ? {} : { refused: "name" };
}
