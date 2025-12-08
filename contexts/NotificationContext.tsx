import { PropsWithChildren, createContext, useCallback, useContext, useMemo, useState } from "react";
import { nanoid } from "../lib/utils/id";

export type NoticeKind = "info" | "success" | "warning" | "error";

export type Notice = {
  id: string;
  title?: string;
  message: string;
  kind: NoticeKind;
  sticky?: boolean;
  durationMs?: number;
};

export type ModalNotice = {
  id: string;
  title: string;
  message: string;
  kind?: NoticeKind;
};

type NotificationContextValue = {
  notices: Notice[];
  modal: ModalNotice | null;
  notify: (message: string, options?: Partial<Omit<Notice, "id" | "message">>) => string;
  notifySuccess: (message: string, title?: string) => string;
  notifyWarning: (message: string, title?: string) => string;
  notifyError: (message: string, title?: string) => string;
  notifyInfo: (message: string, title?: string) => string;
  showModal: (payload: Omit<ModalNotice, "id">) => string;
  dismiss: (id: string) => void;
  dismissModal: () => void;
};

/**
 * NotificationContext exposes toast-style notices and a lightweight modal channel.
 * Components can call `notify*` helpers or `showModal` for richer messages.
 */
const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider = ({ children }: PropsWithChildren) => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [modal, setModal] = useState<ModalNotice | null>(null);

  const dismiss = useCallback((id: string) => {
    setNotices((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, options?: Partial<Omit<Notice, "id" | "message">>) => {
      const id = nanoid();
      const kind = options?.kind ?? "info";
      const durationMs = options?.durationMs ?? 3400;
      const sticky = options?.sticky ?? false;
      const next: Notice = {
        id,
        message,
        kind,
        title: options?.title,
        durationMs,
        sticky,
      };
      setNotices((prev) => [...prev, next]);
      if (!sticky && durationMs > 0) {
        setTimeout(() => dismiss(id), durationMs);
      }
      return id;
    },
    [dismiss]
  );

  const notifySuccess = useCallback(
    (message: string, title?: string) => notify(message, { kind: "success", title }),
    [notify]
  );

  const notifyWarning = useCallback(
    (message: string, title?: string) => notify(message, { kind: "warning", title }),
    [notify]
  );

  const notifyError = useCallback(
    (message: string, title?: string) => notify(message, { kind: "error", title, sticky: true }),
    [notify]
  );

  const notifyInfo = useCallback(
    (message: string, title?: string) => notify(message, { kind: "info", title }),
    [notify]
  );

  const showModal = useCallback((payload: Omit<ModalNotice, "id">) => {
    const id = nanoid();
    setModal({ ...payload, id });
    return id;
  }, []);

  const dismissModal = useCallback(() => setModal(null), []);

  const value = useMemo(
    () => ({
      notices,
      modal,
      notify,
      notifySuccess,
      notifyWarning,
      notifyError,
      notifyInfo,
      showModal,
      dismiss,
      dismissModal,
    }),
    [dismiss, dismissModal, modal, notify, notifyError, notifyInfo, notifySuccess, notifyWarning, showModal]
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications must be used inside NotificationProvider");
  }
  return ctx;
};
