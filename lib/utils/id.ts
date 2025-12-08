/**
 * Lightweight ID generator for UI keys / notifications.
 * Uses `crypto.randomUUID` when available, falls back to a timestamp-based slug.
 */
export const nanoid = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;
};
