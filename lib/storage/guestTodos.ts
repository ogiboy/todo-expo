import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { TodoCategory } from "../neon/todos";

export type GuestTodo = {
  id: string;
  title: string;
  description: string | null;
  category: TodoCategory;
  completed: boolean;
  deleted: boolean;
  shareCode: string | null;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "todo.guest.todos";
const COOKIE_KEY = "todo_guest_todos";

const getWebStorage = () => {
  if (typeof window === "undefined" || !("localStorage" in window)) {
    return null;
  }
  return window.localStorage;
};

const readCookieValue = () => {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";").map((part) => part.trim());
  const entry = parts.find((part) => part.startsWith(`${COOKIE_KEY}=`));
  if (!entry) return null;
  const [, raw] = entry.split("=");
  return decodeURIComponent(raw ?? "");
};

const parsePayload = (raw: string | null) => {
  if (!raw) return [] as GuestTodo[];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as GuestTodo[];
    }
    return [];
  } catch (error) {
    console.warn("[guest] Failed to parse stored todos", error);
    return [];
  }
};

export const loadGuestTodos = async (): Promise<GuestTodo[]> => {
  if (Platform.OS === "web") {
    const storage = getWebStorage();
    const raw = storage?.getItem(STORAGE_KEY) ?? readCookieValue();
    return parsePayload(raw);
  }

  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    return parsePayload(raw);
  } catch (error) {
    console.warn("[guest] Failed to read guest todos", error);
    return [];
  }
};

const writeCookie = (json: string) => {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 30; // 30 days
  if (json.length < 3800) {
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(json)}; max-age=${maxAge}; path=/`;
    return;
  }
  // If payload is too large for a cookie, write a small marker instead.
  document.cookie = `${COOKIE_KEY}=1; max-age=${maxAge}; path=/`;
};

export const saveGuestTodos = async (todos: GuestTodo[]) => {
  const json = JSON.stringify(todos);
  if (Platform.OS === "web") {
    const storage = getWebStorage();
    storage?.setItem(STORAGE_KEY, json);
    writeCookie(json);
    return;
  }

  try {
    await SecureStore.setItemAsync(STORAGE_KEY, json);
  } catch (error) {
    console.warn("[guest] Failed to persist guest todos", error);
  }
};

export const clearGuestTodos = async () => {
  if (Platform.OS === "web") {
    const storage = getWebStorage();
    storage?.removeItem(STORAGE_KEY);
    if (typeof document !== "undefined") {
      document.cookie = `${COOKIE_KEY}=; Max-Age=0; path=/`;
    }
    return;
  }

  try {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
  } catch (error) {
    console.warn("[guest] Failed to clear guest todos", error);
  }
};
