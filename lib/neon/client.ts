import { neon } from "@neondatabase/serverless";
import { env, assertEnv } from "../env";

assertEnv();

type NeonClient = ReturnType<typeof neon>;

let neonClient: NeonClient | null = null;
let neonAdminClient: NeonClient | null = null;
let schemaBootstrapPromise: Promise<void> | null = null;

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

/**
 * Returns singleton Neon SQL clients and bootstraps schema (users/sessions/todos)
 * with extensions, constraints, and triggers.
 */
export const getNeonClient = () => {
  if (!env.databaseUrl) {
    throw new Error(
      "EXPO_PUBLIC_DATABASE_URL is not defined. Add it to .env.local."
    );
  }

  if (!neonClient) {
    neonClient = neon(env.databaseUrl);
  }

  return neonClient;
};

const getAdminClient = () => {
  const adminUrl = env.databaseUrlUnpooled || env.databaseUrl;
  if (!adminUrl) {
    throw new Error(
      "EXPO_PUBLIC_DATABASE_URL or EXPO_PUBLIC_DATABASE_URL_UNPOOLED must be defined."
    );
  }
  if (!neonAdminClient) {
    neonAdminClient = neon(adminUrl);
  }
  return neonAdminClient;
};

const bootstrapSchema = async () => {
  const sql = getAdminClient();
  await sql`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`;
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`;
  await sql.unsafe(USERS_TABLE);
  await sql.unsafe(SESSIONS_TABLE);
  await sql.unsafe(TODOS_TABLE);
  await sql.unsafe(ADD_CATEGORY_COLUMN);
  await sql.unsafe(CATEGORY_CONSTRAINT);
  await sql.unsafe(TRIGGERS);
};

export const ensureSchema = async () => {
  if (!schemaBootstrapPromise) {
    schemaBootstrapPromise = bootstrapSchema().catch((error) => {
      schemaBootstrapPromise = null;
      console.error("[neon] Failed to bootstrap schema", error);
      throw error;
    });
  }

  return schemaBootstrapPromise;
};
