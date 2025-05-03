import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** One folder for every test database. Windows can only delete it once the tests have ended. */
export default function setup() {
  const folder = mkdtempSync(join(tmpdir(), "planpakki-"));
  process.env.TEST_DATA = folder.replaceAll("\\", "/");
  return () => rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
}
