"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { getPlan, isHost } from "@/lib/plans";
import { rememberHost } from "@/lib/session";

/** Returns false when the link is wrong. Otherwise it opens the plan as its host. */
export async function claimHost(slug: string, token: string): Promise<boolean> {
  if (typeof slug !== "string" || typeof token !== "string") return false;
  const db = await getDb();
  const plan = await getPlan(db, slug);
  if (!plan || !(await isHost(db, plan, token))) return false;
  await rememberHost(slug, token);
  redirect(`/p/${slug}`);
}
