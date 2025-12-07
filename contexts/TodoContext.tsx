import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Share } from "react-native";
import {
  TodoCategory,
  TodoRecord,
  createTodo,
  fetchDeletedTodos,
  fetchTodos,
  getShareLink,
  restoreTodo,
  softDeleteTodo,
  toggleTodo,
} from "../lib/neon/todos";
import { useAuth } from "./AuthContext";

export type TodoModel = {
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

type TodoContextValue = {
  todos: TodoModel[];
  deletedTodos: TodoModel[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addTodo: (
    title: string,
    description: string | undefined,
    category: TodoCategory
  ) => Promise<void>;
  toggleTodoCompletion: (todoId: string, completed: boolean) => Promise<void>;
  trashTodo: (todoId: string) => Promise<void>;
  restoreFromTrash: (todoId: string) => Promise<void>;
  shareTodo: (todoId: string) => Promise<void>;
};

/**
 * TodoContext syncs user-scoped todos with Neon (fetch/create/toggle/delete/restore/share)
 * and exposes in-memory lists for active + deleted records.
 */
const TodoContext = createContext<TodoContextValue | undefined>(undefined);

const mapRecord = (record: TodoRecord): TodoModel => ({
  id: record.id,
  title: record.title,
  description: record.description,
  category: record.category,
  completed: record.is_completed,
  deleted: record.is_deleted,
  shareCode: record.share_code,
  createdAt: record.created_at,
  updatedAt: record.updated_at,
});

const useTodoProvider = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState<TodoModel[]>([]);
  const [deletedTodos, setDeletedTodos] = useState<TodoModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setTodos([]);
      setDeletedTodos([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [activeRows, deletedRows] = await Promise.all([
        fetchTodos(user.id),
        fetchDeletedTodos(user.id),
      ]);
      setTodos(activeRows.map(mapRecord));
      setDeletedTodos(deletedRows.map(mapRecord));
    } catch (err) {
      console.error("[todo] Failed to refresh", err);
      setError("Unable to sync with Neon");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTodo = useCallback(
    async (title: string, description: string | undefined, category: TodoCategory) => {
      if (!user) return;
      try {
        const newTodo = await createTodo(user.id, title, description, category);
        setTodos((prev) => [mapRecord(newTodo), ...prev]);
      } catch (err) {
        console.error("[todo] Failed to create", err);
        setError("Failed to create todo");
      }
    },
    [user]
  );

  const toggleTodoCompletion = useCallback(
    async (todoId: string, completed: boolean) => {
      if (!user) return;
      setTodos((prev) =>
        prev.map((todo) => (todo.id === todoId ? { ...todo, completed } : todo))
      );
      try {
        await toggleTodo(user.id, todoId, completed);
      } catch (err) {
        console.error("[todo] Failed to toggle", err);
        setError("Toggle failed");
        setTodos((prev) =>
          prev.map((todo) =>
            todo.id === todoId ? { ...todo, completed: !completed } : todo
          )
        );
      }
    },
    [user]
  );

  const trashTodo = useCallback(
    async (todoId: string) => {
      if (!user) return;
      const current = todos.find((todo) => todo.id === todoId);
      if (!current) return;
      setTodos((prev) => prev.filter((todo) => todo.id !== todoId));
      setDeletedTodos((prev) => [current, ...prev]);
      try {
        await softDeleteTodo(user.id, todoId);
      } catch (err) {
        console.error("[todo] Failed to delete", err);
        setError("Delete failed");
        setTodos((prev) => [current, ...prev]);
        setDeletedTodos((prev) => prev.filter((todo) => todo.id !== todoId));
      }
    },
    [todos, user]
  );

  const restoreFromTrash = useCallback(
    async (todoId: string) => {
      if (!user) return;
      const trashed = deletedTodos.find((todo) => todo.id === todoId);
      if (!trashed) return;
      setDeletedTodos((prev) => prev.filter((todo) => todo.id !== todoId));
      setTodos((prev) => [trashed, ...prev]);
      try {
        await restoreTodo(user.id, todoId);
      } catch (err) {
        console.error("[todo] Failed to restore", err);
        setError("Restore failed");
        setDeletedTodos((prev) => [trashed, ...prev]);
        setTodos((prev) => prev.filter((todo) => todo.id !== todoId));
      }
    },
    [deletedTodos, user]
  );

  const shareTodo = useCallback(
    async (todoId: string) => {
      if (!user) return;
      try {
        const todo = await getShareLink(user.id, todoId);
        const url = `https://todo-overhaul-share/${todo.share_code}`;
        await Share.share({
          title: todo.title,
          message: `Check out my task "${todo.title}": ${url}`,
        });
        setTodos((prev) =>
          prev.map((item) =>
            item.id === todoId ? { ...mapRecord(todo) } : item
          )
        );
      } catch (err) {
        console.error("[todo] Failed to share", err);
        setError("Share failed");
      }
    },
    [user]
  );

  return useMemo<TodoContextValue>(
    () => ({
      todos,
      deletedTodos,
      loading,
      error,
      refresh,
      addTodo,
      toggleTodoCompletion,
      trashTodo,
      restoreFromTrash,
      shareTodo,
    }),
    [
      todos,
      deletedTodos,
      loading,
      error,
      refresh,
      addTodo,
      toggleTodoCompletion,
      trashTodo,
      restoreFromTrash,
      shareTodo,
    ]
  );
};

export const TodoProvider = ({ children }: PropsWithChildren) => {
  const value = useTodoProvider();
  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export const useTodos = () => {
  const ctx = useContext(TodoContext);
  if (!ctx) {
    throw new Error("useTodos must be used within TodoProvider");
  }
  return ctx;
};
