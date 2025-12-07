import * as Crypto from "expo-crypto";
import { ensureSchema, getNeonClient } from "./client";

export type AuthUser = {
  id: string;
  username: string;
};

export type SessionPayload = {
  token: string;
  user: AuthUser;
};

/** Neon-backed auth helpers for sign-up/sign-in, token lookup, and session revocation. */
const hashPassword = async (input: string) => {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    input,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
};

const tokenFromBytes = (bytes: Uint8Array) => {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

const createSession = async (userId: string) => {
  const sql = getNeonClient();
  const bytes = await Crypto.getRandomBytesAsync(24);
  const token = tokenFromBytes(bytes);
  await sql`
    INSERT INTO sessions (token, user_id)
    VALUES (${token}, ${userId})
    ON CONFLICT (token) DO NOTHING
  `;
  return token;
};

export const signUp = async (
  username: string,
  password: string
): Promise<SessionPayload> => {
  await ensureSchema();
  const sql = getNeonClient();
  const hashed = await hashPassword(password);
  const rows = (await sql`
    INSERT INTO users (username, password)
    VALUES (${username}, ${hashed})
    ON CONFLICT (username) DO NOTHING
    RETURNING id, username;
  `) as AuthUser[];
  const [user] = rows;

  if (!user) {
    throw new Error("Username already exists.");
  }

  const token = await createSession(user.id);
  return { token, user };
};

export const signIn = async (
  username: string,
  password: string
): Promise<SessionPayload> => {
  await ensureSchema();
  const sql = getNeonClient();
  const hashed = await hashPassword(password);
  const rows = (await sql`
    SELECT id, username FROM users
    WHERE username = ${username} AND password = ${hashed}
    LIMIT 1;
  `) as AuthUser[];
  const [user] = rows;

  if (!user) {
    throw new Error("Invalid credentials.");
  }

  const token = await createSession(user.id);
  return { token, user };
};

export const getUserFromToken = async (
  token: string | null
): Promise<AuthUser | null> => {
  if (!token) return null;
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    SELECT users.id, users.username
    FROM sessions
    INNER JOIN users ON sessions.user_id = users.id
    WHERE sessions.token = ${token}
    LIMIT 1;
  `) as AuthUser[];
  const [user] = rows;
  return user ?? null;
};

export const revokeSession = async (token: string | null) => {
  if (!token) return;
  const sql = getNeonClient();
  await sql`DELETE FROM sessions WHERE token = ${token};`;
};
