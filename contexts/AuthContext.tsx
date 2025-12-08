import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import {
  AuthUser,
  SessionPayload,
  getUserFromToken,
  revokeSession,
  signIn,
  signUp,
} from "../lib/neon/auth";
import { ensureSchema } from "../lib/neon/client";
import { useNotifications } from "./NotificationContext";

type AuthStatus = "checking" | "authenticated" | "guest" | "error";

type AuthContextValue = {
  status: AuthStatus;
  isLoading: boolean;
  user: AuthUser | null;
  token: string | null;
  error: string | null;
  handleSignIn: (username: string, password: string) => Promise<void>;
  handleSignUp: (username: string, password: string) => Promise<void>;
  handleSignOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const STORAGE_KEY = "todo.session-token";

/**
 * Provides Neon-backed session handling and sign-in/up/out helpers.
 * Persists the session token to SecureStore (native) or localStorage (web).
 */
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const getWebStorage = () => {
  if (typeof window === "undefined" || !("localStorage" in window)) {
    return null;
  }
  return window.localStorage;
};

const persistToken = async (token: string | null) => {
  if (Platform.OS === "web") {
    try {
      const storage = getWebStorage();
      if (!storage) return;
      if (!token) {
        storage.removeItem(STORAGE_KEY);
      } else {
        storage.setItem(STORAGE_KEY, token);
      }
      return;
    } catch (error) {
      console.warn("[auth] Unable to persist token on web", error);
      return;
    }
  }

  if (!token) {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    return;
  }
  await SecureStore.setItemAsync(STORAGE_KEY, token);
};

const bootstrapToken = async () => {
  try {
    if (Platform.OS === "web") {
      const storage = getWebStorage();
      return storage?.getItem(STORAGE_KEY) ?? null;
    }
    return await SecureStore.getItemAsync(STORAGE_KEY);
  } catch (error) {
    console.warn("[auth] Failed to read session token", error);
    return null;
  }
};

const useAuthProvider = () => {
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { notifyError, notifySuccess, notifyInfo } = useNotifications();

  const applySession = useCallback(async (session: SessionPayload | null) => {
    if (!session) {
      setUser(null);
      setToken(null);
      setStatus("guest");
      await persistToken(null);
      return;
    }

    setUser(session.user);
    setToken(session.token);
    setStatus("authenticated");
    await persistToken(session.token);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) {
      setStatus("guest");
      setUser(null);
      return;
    }

    try {
      const nextUser = await getUserFromToken(token);
      if (nextUser) {
        setUser(nextUser);
        setStatus("authenticated");
      } else {
        await applySession(null);
      }
    } catch (err) {
      console.error("[auth] Failed to refresh user", err);
      setStatus("error");
      setError("Connection error");
      notifyError("Oturum doğrulanamadı. Lütfen tekrar giriş yapın.", "Bağlantı hatası");
    }
  }, [applySession, notifyError, token]);

  const handleSignIn = useCallback(
    async (username: string, password: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await signIn(username, password);
        await applySession(session);
        notifySuccess("Tekrar hoş geldin! Görevlerin senkronize.", "Giriş başarılı");
      } catch (err) {
        console.error("[auth] Sign in failed", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        notifyError("Giriş yapılamadı. Bilgileri kontrol et ve tekrar dene.", "Giriş hatası");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [applySession, notifyError, notifySuccess]
  );

  const handleSignUp = useCallback(
    async (username: string, password: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await signUp(username, password);
        await applySession(session);
        notifySuccess("Hesabın hazır! Görevler senkronize edilecek.", "Kayıt başarılı");
      } catch (err) {
        console.error("[auth] Sign up failed", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        notifyError("Üyelik oluşturulamadı. Daha sonra tekrar dene.", "Kayıt hatası");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [applySession, notifyError, notifySuccess]
  );

  const handleSignOut = useCallback(async () => {
    setIsLoading(true);
    try {
      await revokeSession(token);
    } catch (err) {
      console.error("[auth] revoke session failed", err);
    } finally {
      await applySession(null);
      notifyInfo("Çıkış yapıldı. Misafir moddasın.", "Bilgi");
      setIsLoading(false);
    }
  }, [applySession, notifyInfo, token]);

  useEffect(() => {
    // Attempt to ensure the Neon schema exists early to avoid relation errors
    ensureSchema().catch((error) => {
      console.warn("[auth] schema bootstrap skipped", error);
    });

    const hydrate = async () => {
      const savedToken = await bootstrapToken();
      if (savedToken) {
        setToken(savedToken);
        const savedUser = await getUserFromToken(savedToken);
        if (savedUser) {
          setUser(savedUser);
          setStatus("authenticated");
          return;
        }
        await persistToken(null);
      }
      setStatus("guest");
    };
    hydrate();
  }, []);

  return useMemo<AuthContextValue>(
    () => ({
      status,
      isLoading,
      user,
      token,
      error,
      handleSignIn,
      handleSignUp,
      handleSignOut,
      refreshUser,
    }),
    [
      status,
      isLoading,
      user,
      token,
      error,
      handleSignIn,
      handleSignUp,
      handleSignOut,
      refreshUser,
    ]
  );
};

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const value = useAuthProvider();
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
