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
  [
    `CREATE TABLE voters (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL REFERENCES plans(id),
      token_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      name_key TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      UNIQUE (plan_id, name_key)
    )`,
    `CREATE TABLE votes (
      voter_id TEXT NOT NULL REFERENCES voters(id),
      option_id TEXT NOT NULL REFERENCES options(id),
      answer TEXT NOT NULL CHECK (answer IN ('yes', 'maybe', 'no')),
      PRIMARY KEY (voter_id, option_id)
    )`,
  ],
  ["ALTER TABLE plans ADD COLUMN confirmed_option_id TEXT REFERENCES options(id)"],
  [
    `CREATE TABLE spins (
      plan_id TEXT NOT NULL REFERENCES plans(id),
      tie TEXT NOT NULL,
      winner_id TEXT NOT NULL,
      PRIMARY KEY (plan_id, tie)
    )`,
  ],
  [
    `CREATE TABLE hits (
      key TEXT PRIMARY KEY,
      ends_at INTEGER NOT NULL,
      count INTEGER NOT NULL
    )`,
  ],
  ["ALTER TABLE plans ADD COLUMN last_day TEXT NOT NULL DEFAULT ''"],
  ["ALTER TABLE plans ADD COLUMN final_cost INTEGER CHECK (final_cost >= 0)"],
  ["ALTER TABLE voters ADD COLUMN paid INTEGER NOT NULL DEFAULT 0"],
  [
    `CREATE TABLE ideas (
      id TEXT PRIMARY KEY,
      voter_id TEXT NOT NULL REFERENCES voters(id),
      title TEXT NOT NULL,
      place TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    "CREATE INDEX ideas_by_voter ON ideas(voter_id)",
  ],
  [
    `CREATE TABLE comments (
      id TEXT PRIMARY KEY,
      voter_id TEXT NOT NULL REFERENCES voters(id),
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    "CREATE INDEX comments_by_voter ON comments(voter_id)",
  ],
];
