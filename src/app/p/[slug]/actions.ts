"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { field, readVote } from "@/lib/form";
import { getPlan } from "@/lib/plans";
import { rememberVoter } from "@/lib/session";
import { checkVote, type Errors, type VoteInput } from "@/lib/validate";
import { addVote } from "@/lib/votes";

export type VoteState = { input?: VoteInput; errors: Errors; saved?: boolean };

const REFUSED = {
  name: "Someone already voted with this name. Add a last name or a nickname.",
  full: "This plan has no room for more friends.",
};

export async function vote(_: VoteState, form: FormData): Promise<VoteState> {
  const db = await getDb();
  const plan = await getPlan(db, field(form, "slug"));
  if (!plan) return { errors: { name: "This plan does not exist any more." } };
  const ids = plan.options.map((option) => option.id);
  const input = readVote(form, ids);
  const checked = checkVote(input, ids);
  if (!checked.ok) return { input, errors: checked.errors };
  const result = await addVote(db, plan, checked.value);
  if ("refused" in result) return { input, errors: { name: REFUSED[result.refused] } };
  await rememberVoter(plan.slug, result.token);
  revalidatePath(`/p/${plan.slug}`);
  return { input, errors: {}, saved: true };
}
