import { cookies, headers } from "next/headers";
import { cache } from "react";
import { getDb } from "./db";
import { findPlans, getPlan, isHost, type Plan, type PlanLink } from "./plans";
import { findVoter } from "./votes";

const HALF_A_YEAR = 180 * 24 * 60 * 60;

export async function isHttps(): Promise<boolean> {
  const proto = (await headers()).get("x-forwarded-proto") ?? "";
  return proto.split(",")[0]?.trim() === "https";
}

async function remember(name: string, token: string) {
  (await cookies()).set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isHttps(),
    path: "/",
    maxAge: HALF_A_YEAR,
  });
}

export async function rememberHost(slug: string, token: string) {
  await remember(`host_${slug}`, token);
}

export async function rememberVoter(slug: string, token: string) {
  await remember(`voter_${slug}`, token);
}

/** The id of the friend who is voting from this browser. */
export async function voterId(plan: Plan): Promise<string | null> {
  return findVoter(await getDb(), plan, (await cookies()).get(`voter_${plan.slug}`)?.value);
}

export async function hostToken(plan: Plan): Promise<string | null> {
  const token = (await cookies()).get(`host_${plan.slug}`)?.value;
  return token && (await isHost(await getDb(), plan, token)) ? token : null;
}

/** Loads a plan once per request, however many components ask for it. */
export const loadPlan = cache(async (slug: string) => getPlan(await getDb(), slug));

/** Loads a plan, but only when this browser belongs to its host. */
export async function planOfHost(slug: string): Promise<Plan | null> {
  const plan = await getPlan(await getDb(), slug);
  return plan && (await hostToken(plan)) ? plan : null;
}

/** The plans that were made or voted on from this browser. */
export async function myPlans(): Promise<PlanLink[]> {
  const names = (await cookies()).getAll().map((cookie) => cookie.name);
  const slugs = names.flatMap((name) => name.match(/^(?:host|voter)_(.+)$/)?.[1] ?? []);
  return slugs.length > 0 ? findPlans(await getDb(), slugs) : [];
}
