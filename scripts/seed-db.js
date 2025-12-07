/* Bootstrap Neon schema and add an optional demo user. Run with:
 *   env $(grep -v '^#' .env.local | xargs) node scripts/seed-db.js
 */
const fs = require("fs");
const path = require("path");
const { neon } = require("@neondatabase/serverless");
const crypto = require("crypto");

// Load .env.local manually when running via npm scripts so EXPO_PUBLIC_* vars are present
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    const rawValue = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      const value = rawValue.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
      process.env[key] = value;
    }
  }
}

const url =
  process.env.EXPO_PUBLIC_DATABASE_URL_UNPOOLED ||
  process.env.EXPO_PUBLIC_DATABASE_URL;

const USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
`;

const SESSIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
`;

const TODOS_TABLE = `
  CREATE TABLE IF NOT EXISTS todos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'medium',
    is_completed BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    share_code TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
  );
`;

const ADD_CATEGORY_COLUMN = `
  ALTER TABLE todos
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'medium';
`;

const CATEGORY_CONSTRAINT = `
  DO $$
  BEGIN
    ALTER TABLE todos
    ADD CONSTRAINT todos_category_check
    CHECK (category IN ('short','medium','long','urgent'));
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END $$;
`;

const TRIGGERS = `
  CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  DROP TRIGGER IF EXISTS todos_updated_trigger ON todos;
  CREATE TRIGGER todos_updated_trigger
  BEFORE UPDATE ON todos
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
`;

const seedUser = async (sql) => {
  const username = process.env.SEED_USERNAME || "demo";
  const password = process.env.SEED_PASSWORD || "demo123";
  const hashed = crypto.createHash("sha256").update(password).digest("hex");

  const rows = await sql`
    INSERT INTO users (username, password)
    VALUES (${username}, ${hashed})
    ON CONFLICT (username) DO NOTHING
    RETURNING id, username;
  `;

  if (rows.length) {
    console.log(`Seed user created: ${username} / ${password}`);
  } else {
    console.log(`Seed user already exists: ${username}`);
  }
};

const run = async () => {
  if (!url) {
    console.error(
      "EXPO_PUBLIC_DATABASE_URL or EXPO_PUBLIC_DATABASE_URL_UNPOOLED is missing."
    );
    process.exit(1);
  }

  console.log("Using database URL:", url.replace(/:[^:@/]+@/, "://*****@"));
  const sql = neon(url);
  const statements = [
    { label: "extension pgcrypto", sql: `CREATE EXTENSION IF NOT EXISTS "pgcrypto";` },
    { label: "extension uuid-ossp", sql: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";` },
    { label: "table users", sql: USERS_TABLE },
    { label: "table sessions", sql: SESSIONS_TABLE },
    { label: "table todos", sql: TODOS_TABLE },
    { label: "todos category column", sql: ADD_CATEGORY_COLUMN },
    { label: "todos category constraint", sql: CATEGORY_CONSTRAINT },
    { label: "todos triggers", sql: TRIGGERS },
  ];

  for (const { label, sql: stmt } of statements) {
    console.log(`Ensuring ${label}...`);
    await sql.unsafe(stmt);
  }

  console.log("Seeding demo user if missing...");
  await seedUser(sql);
  console.log("Schema ensured.");
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
