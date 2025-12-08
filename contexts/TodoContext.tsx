import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
import {
  clearGuestTodos,
  loadGuestTodos,
  saveGuestTodos,
} from "../lib/storage/guestTodos";
import { useNotifications } from "./NotificationContext";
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
 * and exposes in-memory lists for active + deleted records. Guest todos persist locally.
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

const createLocalId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;

const useTodoProvider = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState<TodoModel[]>([]);
  const [deletedTodos, setDeletedTodos] = useState<TodoModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notifyError, notifySuccess, notifyInfo } = useNotifications();
  const lastMergedUserId = useRef<string | null>(null);
  const todosRef = useRef<TodoModel[]>([]);
  const deletedRef = useRef<TodoModel[]>([]);

  useEffect(() => {
    todosRef.current = todos;
  }, [todos]);

  useEffect(() => {
    deletedRef.current = deletedTodos;
  }, [deletedTodos]);

  const persistGuestSnapshot = useCallback(
    async (nextTodos?: TodoModel[], nextDeleted?: TodoModel[]) => {
      const active = nextTodos ?? todosRef.current;
      const removed = nextDeleted ?? deletedRef.current;
      try {
        await saveGuestTodos([...active, ...removed]);
      } catch (err) {
        console.warn("[todo] Failed to persist guest todos", err);
      }
    },
    []
  );

  const hydrateGuestTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const stored = (await loadGuestTodos()) as TodoModel[];
      const active = stored.filter((todo) => !todo.deleted);
      const removed = stored.filter((todo) => todo.deleted);
      setTodos(active);
      setDeletedTodos(removed);
    } catch (err) {
      console.warn("[todo] Failed to hydrate guest todos", err);
      setError("Guest todos could not be loaded");
      notifyError("Misafir görevler yüklenemedi.", "Yerel veri");
    } finally {
      setLoading(false);
    }
  }, [notifyError]);

  const mergeGuestTodosIntoAccount = useCallback(
    async (accountId: string) => {
      const stored = (await loadGuestTodos()) as TodoModel[];
      if (!stored.length) return;
      const active = stored.filter((todo) => !todo.deleted);
      if (!active.length) {
        await clearGuestTodos();
        return;
      }

      try {
        const created: TodoModel[] = [];
        for (const todo of active) {
          const createdRow = await createTodo(
            accountId,
            todo.title,
            todo.description ?? undefined,
            todo.category,
            todo.completed
          );
          created.push(mapRecord(createdRow));
        }
        await clearGuestTodos();
        setTodos((prev) => [...created, ...prev]);
        notifySuccess(
          `${created.length} misafir görevin hesabına aktarıldı.`,
          "Senkron tamamlandı"
        );
      } catch (err) {
        console.error("[todo] Failed to merge guest todos", err);
        setError("Guest todos could not be merged");
        notifyError("Misafir görevler taşınamadı.", "Senkron hatası");
      }
    },
    [notifyError, notifySuccess]
  );

  const refresh = useCallback(async () => {
    if (!user) {
      lastMergedUserId.current = null;
      await hydrateGuestTodos();
      return;
    }

    setLoading(true);
    setError(null);

    if (lastMergedUserId.current !== user.id) {
      await mergeGuestTodosIntoAccount(user.id);
      lastMergedUserId.current = user.id;
    }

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
      notifyError("Görevler senkronize edilemedi.", "Neon hatası");
    } finally {
      setLoading(false);
    }
  }, [hydrateGuestTodos, mergeGuestTodosIntoAccount, notifyError, user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTodo = useCallback(
    async (title: string, description: string | undefined, category: TodoCategory) => {
      const now = new Date().toISOString();
      if (!user) {
        const newTodo: TodoModel = {
          id: createLocalId(),
          title,
          description: description ?? null,
          category,
          completed: false,
          deleted: false,
          shareCode: null,
          createdAt: now,
          updatedAt: now,
        };
        const nextTodos = [newTodo, ...todosRef.current];
        setTodos(nextTodos);
        await persistGuestSnapshot(nextTodos, deletedRef.current);
        return;
      }

      try {
        const newTodo = await createTodo(
          user.id,
          title,
          description,
          category,
          false
        );
        setTodos((prev) => [mapRecord(newTodo), ...prev]);
        notifySuccess("Görev eklendi.", "Başarılı");
      } catch (err) {
        console.error("[todo] Failed to create", err);
        setError("Failed to create todo");
        notifyError("Görev oluşturulamadı.", "Hata");
      }
    },
    [notifyError, notifySuccess, persistGuestSnapshot, user]
  );

  const toggleTodoCompletion = useCallback(
    async (todoId: string, completed: boolean) => {
      if (!user) {
        const nextTodos = todosRef.current.map((todo) =>
          todo.id === todoId
            ? { ...todo, completed, updatedAt: new Date().toISOString() }
            : todo
        );
        setTodos(nextTodos);
        await persistGuestSnapshot(nextTodos, deletedRef.current);
        return;
      }

      setTodos((prev) =>
        prev.map((todo) => (todo.id === todoId ? { ...todo, completed } : todo))
      );
      try {
        await toggleTodo(user.id, todoId, completed);
        notifyInfo(completed ? "Görev tamamlandı." : "Görev tekrar açıldı.");
      } catch (err) {
        console.error("[todo] Failed to toggle", err);
        setError("Toggle failed");
        setTodos((prev) =>
          prev.map((todo) =>
            todo.id === todoId ? { ...todo, completed: !completed } : todo
          )
        );
        notifyError("Görev güncellenemedi.", "Hata");
      }
    },
    [notifyError, notifyInfo, persistGuestSnapshot, user]
  );

  const trashTodo = useCallback(
    async (todoId: string) => {
      if (!user) {
        const current = todosRef.current.find((todo) => todo.id === todoId);
        if (!current) return;
        const trashed = { ...current, deleted: true, updatedAt: new Date().toISOString() };
        const nextTodos = todosRef.current.filter((todo) => todo.id !== todoId);
        const nextDeleted = [trashed, ...deletedRef.current];
        setTodos(nextTodos);
        setDeletedTodos(nextDeleted);
        await persistGuestSnapshot(nextTodos, nextDeleted);
        return;
      }

      const current = todosRef.current.find((todo) => todo.id === todoId);
      if (!current) return;
      setTodos((prev) => prev.filter((todo) => todo.id !== todoId));
      setDeletedTodos((prev) => [current, ...prev]);
      try {
        await softDeleteTodo(user.id, todoId);
        notifyInfo("Görev çöpe taşındı.");
      } catch (err) {
        console.error("[todo] Failed to delete", err);
        setError("Delete failed");
        setTodos((prev) => [current, ...prev]);
        setDeletedTodos((prev) => prev.filter((todo) => todo.id !== todoId));
        notifyError("Görev silinemedi.", "Hata");
      }
    },
    [notifyError, notifyInfo, persistGuestSnapshot, user]
  );

  const restoreFromTrash = useCallback(
    async (todoId: string) => {
      if (!user) {
        const trashed = deletedRef.current.find((todo) => todo.id === todoId);
        if (!trashed) return;
        const restored = { ...trashed, deleted: false, updatedAt: new Date().toISOString() };
        const nextDeleted = deletedRef.current.filter((todo) => todo.id !== todoId);
        const nextTodos = [restored, ...todosRef.current];
        setDeletedTodos(nextDeleted);
        setTodos(nextTodos);
        await persistGuestSnapshot(nextTodos, nextDeleted);
        return;
      }

      const trashed = deletedRef.current.find((todo) => todo.id === todoId);
      if (!trashed) return;
      setDeletedTodos((prev) => prev.filter((todo) => todo.id !== todoId));
      setTodos((prev) => [trashed, ...prev]);
      try {
        await restoreTodo(user.id, todoId);
        notifySuccess("Görev geri alındı.", "Başarılı");
      } catch (err) {
        console.error("[todo] Failed to restore", err);
        setError("Restore failed");
        setDeletedTodos((prev) => [trashed, ...prev]);
        setTodos((prev) => prev.filter((todo) => todo.id !== todoId));
        notifyError("Görev geri alınamadı.", "Hata");
      }
    },
    [notifyError, notifySuccess, persistGuestSnapshot, user]
  );

  const shareTodo = useCallback(
    async (todoId: string) => {
      if (!user) {
        setError("Sign in to share todos");
        notifyInfo("Paylaşmak için önce giriş yapmalısın.", "Paylaşım");
        return;
      }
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
        notifyError("Görev paylaşılamadı.", "Hata");
      }
    },
    [notifyError, notifyInfo, user]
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
