/** Each entry runs once, in order. Never change one that has been released: add another. */
export const migrations: string[][] = [
  [
    `CREATE TABLE plans (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      host_token_hash TEXT NOT NULL,
      title TEXT NOT NULL,
      host_name TEXT NOT NULL,
      note TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE options (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL REFERENCES plans(id),
      position INTEGER NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      place TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      cost INTEGER NOT NULL CHECK (cost >= 0)
    )`,
    "CREATE INDEX options_by_plan ON options(plan_id, position)",
  ],
];
