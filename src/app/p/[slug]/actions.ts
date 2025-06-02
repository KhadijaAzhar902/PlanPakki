"use server";

import { revalidatePath } from "next/cache";
import { addComment, removeComment } from "@/lib/comments";
import { getDb } from "@/lib/db";
import { field, readVote } from "@/lib/form";
import { addIdea } from "@/lib/ideas";
import { setPaid } from "@/lib/payments";
import { confirmPlan, getPlan, reopenPlan, setFinalCost } from "@/lib/plans";
import { isAllowed, TOO_MANY } from "@/lib/rate-limit";
import { hostToken, planOfHost, rememberVoter, voterId } from "@/lib/session";
import { spin } from "@/lib/spins";
import { countVotes, findLeaders } from "@/lib/tally";
import {
  checkCost,
  checkIdea,
  checkVote,
  cleanLine,
  type Errors,
  type IdeaInput,
  LIMITS,
  type VoteInput,
} from "@/lib/validate";
import { addVote, changeVote, getVoters } from "@/lib/votes";

export type VoteState = { input?: VoteInput; errors: Errors; saved?: boolean };

const REFUSED = {
  name: "Someone already voted with this name. Add a last name or a nickname.",
  full: "This plan has no room for more friends.",
  late: "The last day to vote has passed. Ask the host for more time.",
  settled: "Voting has ended. Reload the page to see the plan.",
};

export async function vote(_: VoteState, form: FormData): Promise<VoteState> {
  const db = await getDb();
  const plan = await getPlan(db, field(form, "slug"));
  if (!plan) return { errors: { name: "This plan does not exist any more." } };
  const ids = plan.options.map((option) => option.id);
  const input = readVote(form, ids);
  const checked = checkVote(input, ids);
  if (!checked.ok) return { input, errors: checked.errors };
  if (!(await isAllowed("vote", plan.slug))) return { input, errors: { form: TOO_MANY } };
  const voter = await voterId(plan);
  const result = voter
    ? await changeVote(db, plan, voter, checked.value)
    : await addVote(db, plan, checked.value);
  if ("refused" in result && result.refused) {
    return { input, errors: { name: REFUSED[result.refused] } };
  }
  if ("token" in result) await rememberVoter(plan.slug, result.token);
  revalidatePath(`/p/${plan.slug}`);
  return { input, errors: {}, saved: true };
}

export async function confirm(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await confirmPlan(await getDb(), plan, field(form, "option"));
  revalidatePath(`/p/${plan.slug}`);
}

/** Returns the id of the winner, or null when there is no tie to break. */
export async function spinWheel(slug: string): Promise<string | null> {
  const db = await getDb();
  const plan = await planOfHost(String(slug));
  if (!plan || plan.confirmed) return null;
  const tied = findLeaders(plan.options, countVotes(plan.options, await getVoters(db, plan)));
  return (await spin(db, plan, tied))?.id ?? null;
}

export async function reopen(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await reopenPlan(await getDb(), plan);
  revalidatePath(`/p/${plan.slug}`);
}

export type CostState = { cost?: string; errors: Errors; saved?: boolean };

export async function saveCost(_: CostState, form: FormData): Promise<CostState> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return { errors: { form: "Only the host can change this plan." } };
  const input = field(form, "cost");
  const cost = input.trim() ? checkCost(input) : null;
  if (typeof cost === "string") return { cost: input, errors: { cost } };
  await setFinalCost(await getDb(), plan, cost);
  revalidatePath(`/p/${plan.slug}`);
  return { cost: input, errors: {}, saved: true };
}

export async function markPaid(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await setPaid(await getDb(), plan, field(form, "voter"), field(form, "paid") === "yes");
  revalidatePath(`/p/${plan.slug}`);
}

export type IdeaState = { input?: IdeaInput; errors: Errors; saved?: boolean };

export async function suggest(_: IdeaState, form: FormData): Promise<IdeaState> {
  const db = await getDb();
  const plan = await getPlan(db, field(form, "slug"));
  const voter = plan && (await voterId(plan));
  if (!voter) return { errors: { form: "Vote first, so that everyone knows whose idea it is." } };
  const input = { title: field(form, "title"), place: field(form, "place") };
  const checked = checkIdea(input);
  if (!checked.ok) return { input, errors: checked.errors };
  if (!(await isAllowed("write", plan.slug))) return { input, errors: { form: TOO_MANY } };
  if (!(await addIdea(db, plan, voter, checked.value))) {
    return { input, errors: { form: "This plan takes no more ideas." } };
  }
  revalidatePath(`/p/${plan.slug}`, "layout");
  return { errors: {}, saved: true };
}

export type CommentState = { text?: string; errors: Errors };

export async function comment(_: CommentState, form: FormData): Promise<CommentState> {
  const db = await getDb();
  const plan = await getPlan(db, field(form, "slug"));
  const voter = plan && (await voterId(plan));
  if (!voter) return { errors: { form: "Vote first, so that everyone knows who is talking." } };
  const text = cleanLine(field(form, "text"));
  if (!text) return { errors: { text: "Write something first." } };
  if (text.length > LIMITS.comment) {
    return { text, errors: { text: `Keep this under ${LIMITS.comment} letters.` } };
  }
  if (!(await isAllowed("write", plan.slug))) return { text, errors: { form: TOO_MANY } };
  if (!(await addComment(db, plan, voter, text))) {
    return { text, errors: { form: "This plan has no room for more comments." } };
  }
  revalidatePath(`/p/${plan.slug}`);
  return { errors: {} };
}

export async function dropComment(form: FormData): Promise<void> {
  const db = await getDb();
  const plan = await getPlan(db, field(form, "slug"));
  if (!plan) return;
  const host = await hostToken(plan);
  const voter = await voterId(plan);
  if (!host && !voter) return;
  await removeComment(db, plan, field(form, "comment"), host ? null : voter);
  revalidatePath(`/p/${plan.slug}`);
}
