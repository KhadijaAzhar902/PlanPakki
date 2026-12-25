import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { type Client, createClient } from "@libsql/client";
import { migrations } from "./schema";

const DEFAULT_URL = "file:data/planpakki.db";

async function version(db: Client): Promise<number> {
  const { rows } = await db.execute("SELECT coalesce(max(version), 0) AS version FROM migrations");
  return Number(rows[0]?.version);
}

export async function migrate(db: Client): Promise<void> {
  await db.execute("CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY)");
  for (let next = (await version(db)) + 1; next <= migrations.length; next++) {
    const claim = { sql: "INSERT INTO migrations (version) VALUES (?)", args: [next] };
    try {
      await db.batch([claim, ...(migrations[next - 1] ?? [])], "write");
    } catch (error) {
      // Another server process may have done this one first
      if ((await version(db)) < next) throw error;
    }
  }
}

export async function openDb(url: string, authToken?: string): Promise<Client> {
  const local = url.startsWith("file:");
  if (local) mkdirSync(dirname(url.slice("file:".length)), { recursive: true });
  const db = createClient({ url, authToken });
  if (local) {
    await db.execute("PRAGMA journal_mode = WAL");
    await db.execute("PRAGMA busy_timeout = 5000");
    // Safe together with WAL, and much faster: the disk is not made to wait after every write
    await db.execute("PRAGMA synchronous = NORMAL");
  }
  await migrate(db);
  return db;
}

// Kept on globalThis because the development server reloads this module after every change
const store = globalThis as { planPakkiDb?: Promise<Client> };

export function getDb(): Promise<Client> {
  if (!store.planPakkiDb) {
    const url = process.env.DATABASE_URL || DEFAULT_URL;
    store.planPakkiDb = openDb(url, process.env.DATABASE_AUTH_TOKEN || undefined);
    store.planPakkiDb.catch(() => {
      store.planPakkiDb = undefined;
    });
  }
  return store.planPakkiDb;
}
