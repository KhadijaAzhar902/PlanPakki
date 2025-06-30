"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { deleteOldPlans } from "@/lib/cleanup";
import { getDb } from "@/lib/db";
import { readPlan } from "@/lib/form";
import { createPlan } from "@/lib/plans";
import { isAllowed, TOO_MANY } from "@/lib/rate-limit";
import { rememberHost } from "@/lib/session";
import { checkPlan, type Errors, type PlanInput } from "@/lib/validate";

export type CreateState = { input?: PlanInput; errors: Errors };

export async function create(_: CreateState, form: FormData): Promise<CreateState> {
  const input = readPlan(form);
  const checked = checkPlan(input);
  if (!checked.ok) return { input, errors: checked.errors };
  if (!(await isAllowed("create"))) return { input, errors: { form: TOO_MANY } };
  const db = await getDb();
  const { slug, hostToken } = await createPlan(db, checked.value);
  // After the answer has been sent, so that nobody has to wait for it
  after(async () => {
    await deleteOldPlans(db);
  });
  await rememberHost(slug, hostToken);
  redirect(`/p/${slug}`);
}
