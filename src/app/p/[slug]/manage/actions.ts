"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { field, readDetails } from "@/lib/form";
import { changeDetails } from "@/lib/plans";
import { planOfHost } from "@/lib/session";
import { checkDetails, type Details, type Errors } from "@/lib/validate";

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
