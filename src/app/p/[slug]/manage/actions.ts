"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { field, readDetails, readOption } from "@/lib/form";
import { removeIdea } from "@/lib/ideas";
import { addOption, changeDetails, changeOption, deletePlan, removeOption } from "@/lib/plans";
import { planOfHost } from "@/lib/session";
import {
  checkDetails,
  checkOption,
  type Details,
  type Errors,
  type OptionInput,
} from "@/lib/validate";

import { removeVoter } from "@/lib/votes";

export type SaveState<Input> = { input?: Input; errors: Errors; saved?: boolean };

const NOT_HOST = { errors: { form: "Only the host can change this plan." } };

export async function saveDetails(
  _: SaveState<Details>,
  form: FormData,
): Promise<SaveState<Details>> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return NOT_HOST;
  const input = readDetails(form);
  const checked = checkDetails(input);
  if (!checked.ok) return { input, errors: checked.errors };
  await changeDetails(await getDb(), plan, checked.value);
  revalidatePath(`/p/${plan.slug}`, "layout");
  return { input, errors: {}, saved: true };
}

export async function saveOption(
  _: SaveState<OptionInput>,
  form: FormData,
): Promise<SaveState<OptionInput>> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return NOT_HOST;
  const input = readOption(form);
  const checked = checkOption(input);
  if (!checked.ok) return { input, errors: checked.errors };
  const db = await getDb();
  const id = field(form, "option");
  const idea = field(form, "idea");
  const saved = id
    ? await changeOption(db, plan, id, checked.value)
    : await addOption(db, plan, checked.value);
  if (!saved) return { input, errors: { form: "This was not possible. Reload the page." } };
  if (idea) await removeIdea(db, plan, idea);
  revalidatePath(`/p/${plan.slug}`, "layout");
  return { input, errors: {}, saved: true };
}

export async function dropOption(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await removeOption(await getDb(), plan, field(form, "option"));
  revalidatePath(`/p/${plan.slug}`, "layout");
}

export async function dropVoter(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await removeVoter(await getDb(), plan, field(form, "voter"));
  revalidatePath(`/p/${plan.slug}`, "layout");
}

export async function dropPlan(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await deletePlan(await getDb(), plan.id);
  redirect("/");
}

export async function dropIdea(form: FormData): Promise<void> {
  const plan = await planOfHost(field(form, "slug"));
  if (!plan) return;
  await removeIdea(await getDb(), plan, field(form, "idea"));
  revalidatePath(`/p/${plan.slug}`, "layout");
}
