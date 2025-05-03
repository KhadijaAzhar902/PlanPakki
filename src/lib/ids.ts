import { createHash, randomBytes, randomInt } from "node:crypto";

// No 0/o, 1/l/i or u/v: people read these out loud
const ALPHABET = "23456789abcdefghjkmnpqrstwxyz";

/** The code in a plan's link, with about 48 bits of randomness. */
export function newSlug(): string {
  return Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export function isSlug(text: string): boolean {
  return /^[2-9a-z]{10}$/.test(text);
}

export function newId(): string {
  return randomBytes(9).toString("base64url");
}

/** A secret that proves who someone is. Only its hash is stored. */
export function newToken(): string {
  return randomBytes(24).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
