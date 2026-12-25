import { headers } from "next/headers";
import { isHttps } from "./session";

export async function planUrl(slug: string): Promise<string> {
  return `${await getOrigin()}/p/${slug}`;
}

/** Where this app lives, such as "https://planpakki.example". */
export async function getOrigin(): Promise<string> {
  if (process.env.APP_URL) return new URL(process.env.APP_URL).origin;
  const host = (await headers()).get("host") ?? "localhost:3000";
  return `${(await isHttps()) ? "https" : "http"}://${host}`;
}
