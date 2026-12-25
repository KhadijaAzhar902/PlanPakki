"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { readPlan } from "@/lib/form";
import { createPlan } from "@/lib/plans";
import { rememberHost } from "@/lib/session";
import { checkPlan, type Errors, type PlanInput } from "@/lib/validate";

export type CreateState = { input?: PlanInput; errors: Errors };

export async function create(_: CreateState, form: FormData): Promise<CreateState> {
  const input = readPlan(form);
  const checked = checkPlan(input);
  if (!checked.ok) return { input, errors: checked.errors };
  const { slug, hostToken } = await createPlan(await getDb(), checked.value);
  await rememberHost(slug, hostToken);
  redirect(`/p/${slug}`);
}
