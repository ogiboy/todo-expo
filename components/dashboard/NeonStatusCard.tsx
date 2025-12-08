import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import { ensureSchema, getNeonClient } from "../../lib/neon/client";
import { useNotifications } from "../../contexts/NotificationContext";

/**
 * Quick connectivity check card for Neon database status.
 */
export default function NeonStatusCard() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const { t } = useLocale();
  const { theme } = useTheme();
  const { notifySuccess, notifyError } = useNotifications();
  const styles = makeStyles(theme);
  const [message, setMessage] = useState(t("neon.message.idle"));

  useEffect(() => {
    if (status === "idle") {
      setMessage(t("neon.message.idle"));
    }
  }, [status, t]);

  const handleTest = async () => {
    setStatus("loading");
    setMessage(t("neon.message.loading"));
    try {
      await ensureSchema();
      const sql = getNeonClient();
      const rows = (await sql`SELECT COUNT(*) FROM todos;`) as {
        count: string;
      }[];
      const count = rows.length ? Number(rows[0].count) : 0;
      setStatus("success");
      setMessage(t("neon.message.success", { count }));
      notifySuccess("Neon bağlantısı başarılı.", "Bağlantı");
    } catch (err) {
      console.error("[neon] test failed", err);
      setStatus("error");
      setMessage(t("neon.message.error"));
      notifyError("Neon bağlantısı kurulamadı.", "Bağlantı hatası");
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{t("neon.title")}</Text>
      <Text
        style={[
          styles.message,
          status === "success" && styles.success,
          status === "error" && styles.error,
        ]}
      >
        {message}
      </Text>
      <Pressable
        onPress={handleTest}
        style={[styles.button, status === "loading" && styles.disabled]}
        disabled={status === "loading"}
      >
        {status === "loading" ? (
          <ActivityIndicator color={theme.colors.primaryOn} />
        ) : (
          <Text style={styles.buttonText}>{t("neon.button")}</Text>
        )}
      </Pressable>
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 10,
    },
    heading: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.colors.text,
    },
    message: {
      color: theme.colors.muted,
      minHeight: 40,
    },
    success: {
      color: theme.colors.success,
    },
    error: {
      color: theme.colors.danger,
    },
    button: {
      marginTop: 8,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    buttonText: {
      color: theme.colors.primaryOn,
      fontWeight: "700",
    },
    disabled: {
      opacity: 0.7,
    },
  });
