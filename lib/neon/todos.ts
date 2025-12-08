import * as Crypto from "expo-crypto";
import { ensureSchema, getNeonClient } from "./client";

export type TodoCategory = "short" | "medium" | "long" | "urgent";

export type TodoRecord = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: TodoCategory;
  is_completed: boolean;
  is_deleted: boolean;
  share_code: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

/**
 * CRUD helpers for Neon-backed todos, including share code creation and soft delete flows.
 */
const createShareCode = async () => {
  const bytes = await Crypto.getRandomBytesAsync(12);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

export const fetchTodos = async (userId: string) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    SELECT * FROM todos
    WHERE user_id = ${userId} AND is_deleted = FALSE
    ORDER BY created_at DESC;
  `) as TodoRecord[];
  return rows;
};

export const fetchDeletedTodos = async (userId: string) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    SELECT * FROM todos
    WHERE user_id = ${userId} AND is_deleted = TRUE
    ORDER BY deleted_at DESC NULLS LAST;
  `) as TodoRecord[];
  return rows;
};

export const createTodo = async (
  userId: string,
  title: string,
  description: string | undefined,
  category: TodoCategory,
  completed = false
) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    INSERT INTO todos (user_id, title, description, category, is_completed)
    VALUES (${userId}, ${title}, ${description ?? null}, ${category}, ${completed})
    RETURNING *;
  `) as TodoRecord[];
  const [todo] = rows;
  return todo;
};

export const toggleTodo = async (
  userId: string,
  todoId: string,
  completed: boolean
) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    UPDATE todos
    SET is_completed = ${completed}
    WHERE id = ${todoId} AND user_id = ${userId}
    RETURNING *;
  `) as TodoRecord[];
  const [todo] = rows;
  return todo;
};

export const softDeleteTodo = async (userId: string, todoId: string) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    UPDATE todos
    SET is_deleted = TRUE, deleted_at = NOW()
    WHERE id = ${todoId} AND user_id = ${userId}
    RETURNING *;
  `) as TodoRecord[];
  const [todo] = rows;
  return todo;
};

export const restoreTodo = async (userId: string, todoId: string) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    UPDATE todos
    SET is_deleted = FALSE, deleted_at = NULL
    WHERE id = ${todoId} AND user_id = ${userId}
    RETURNING *;
  `) as TodoRecord[];
  const [todo] = rows;
  return todo;
};

export const getShareLink = async (userId: string, todoId: string) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    SELECT * FROM todos
    WHERE id = ${todoId} AND user_id = ${userId}
    LIMIT 1;
  `) as TodoRecord[];
  const [todo] = rows;

  if (!todo) {
    throw new Error("Todo not found");
  }

  if (!todo.share_code) {
    const code = await createShareCode();
    const rowsUpdated = (await sql`
      UPDATE todos
      SET share_code = ${code}
      WHERE id = ${todoId}
      RETURNING *;
    `) as TodoRecord[];
    const [updated] = rowsUpdated;
    return updated;
  }

  return todo;
};

export const fetchTodoByShareCode = async (shareCode: string) => {
  await ensureSchema();
  const sql = getNeonClient();
  const rows = (await sql`
    SELECT * FROM todos
    WHERE share_code = ${shareCode}
    LIMIT 1;
  `) as TodoRecord[];
  const [todo] = rows;
  return todo ?? null;
};
