// Writes a complete copy of the database next to it, even while the app is running.
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient } from "@libsql/client";

const url = process.env.DATABASE_URL || "file:data/planpakki.db";
if (!url.startsWith("file:")) {
  console.error("Only a local file can be backed up. A hosted database has backups of its own.");
  process.exit(1);
}
const file = url.slice("file:".length);
if (!existsSync(file)) {
  console.error(`There is no database at ${file}.`);
  process.exit(1);
}
const folder = process.argv[2] ?? join(dirname(file), "backups");
mkdirSync(folder, { recursive: true });
const name = `planpakki-${new Date().toISOString().replace(/[:.]/g, "-")}.db`;
const copy = join(folder, name).replaceAll("\\", "/");
const db = createClient({ url });
await db.execute({ sql: "VACUUM INTO ?", args: [copy] });
db.close();
console.log(copy);
