import type { Client } from "@libsql/client";
import type { Answer, NewVote, Voter } from "./answers";
import { hashToken, newId, newToken } from "./ids";
import type { Plan } from "./plans";
import { LIMITS } from "./validate";

export type Refusal = "name" | "full" | "settled" | "late";

/** Today in Pakistan, which is five hours ahead of the clock of the database. */
const IN_TIME = "(last_day = '' OR last_day >= date('now', '+5 hours'))";
const OPEN = `EXISTS
  (SELECT 1 FROM plans WHERE id = ? AND confirmed_option_id IS NULL AND ${IN_TIME})`;

function nameKey(name: string): string {
  return name.toLocaleLowerCase("en");
}

function saveAnswer(voterId: string, optionId: string, answer: Answer) {
  return {
    // Joining the tables means that an answer can only be saved for an option of the same plan
    sql: `INSERT INTO votes (voter_id, option_id, answer)
      SELECT voters.id, options.id, ? FROM voters JOIN options USING (plan_id)
        JOIN plans ON plans.id = voters.plan_id
      WHERE voters.id = ? AND options.id = ? AND confirmed_option_id IS NULL AND ${IN_TIME}
      ON CONFLICT (voter_id, option_id) DO UPDATE SET answer = excluded.answer`,
    args: [answer, voterId, optionId],
  };
}

/** Nothing was saved, so look for the reason. */
async function whyRefused(db: Client, plan: Plan, key: string): Promise<Refusal> {
  const { rows } = await db.execute({
    sql: `SELECT confirmed_option_id IS NOT NULL AS settled, ${IN_TIME} AS in_time,
      EXISTS (SELECT 1 FROM voters WHERE plan_id = plans.id AND name_key = ?) AS taken
      FROM plans WHERE id = ?`,
    args: [key, plan.id],
  });
  const [row] = rows;
  if (!row || row.settled) return "settled";
  if (!row.in_time) return "late";
  return row.taken ? "name" : "full";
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
            AND NOT EXISTS (SELECT 1 FROM voters WHERE plan_id = ? AND name_key = ?)
            AND ${OPEN}`,
        args: [
          ...[id, plan.id, hashToken(token), vote.name, key, Date.now()],
          ...[plan.id, LIMITS.voters, plan.id, key, plan.id],
        ],
      },
      ...Object.entries(vote.answers).map(([option, answer]) => saveAnswer(id, option, answer)),
    ],
    "write",
  );
  if (added?.rowsAffected === 1) return { token };
  return { refused: await whyRefused(db, plan, key) };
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
  const key = nameKey(vote.name);
  const answers = Object.entries(vote.answers);
  const [renamed] = await db.batch(
    [
      {
        // OR IGNORE leaves the row alone when another friend already has this name
        sql: `UPDATE OR IGNORE voters SET name = ?, name_key = ?
          WHERE id = ? AND plan_id = ? AND ${OPEN}`,
        args: [vote.name, key, voterId, plan.id, plan.id],
      },
      ...answers.map(([option, answer]) => saveAnswer(voterId, option, answer)),
    ],
    "write",
  );
  return renamed?.rowsAffected === 1 ? {} : { refused: await whyRefused(db, plan, key) };
}

export async function removeVoter(db: Client, plan: Plan, voterId: string): Promise<void> {
  const mine = "SELECT id FROM voters WHERE id = ? AND plan_id = ?";
  await db.batch(
    [
      { sql: `DELETE FROM votes WHERE voter_id IN (${mine})`, args: [voterId, plan.id] },
      { sql: `DELETE FROM ideas WHERE voter_id IN (${mine})`, args: [voterId, plan.id] },
      { sql: `DELETE FROM comments WHERE voter_id IN (${mine})`, args: [voterId, plan.id] },
      { sql: `DELETE FROM voters WHERE id IN (${mine})`, args: [voterId, plan.id] },
    ],
    "write",
  );
}
