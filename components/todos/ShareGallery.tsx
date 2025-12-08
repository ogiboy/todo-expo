import { Feather } from "@expo/vector-icons";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTodos } from "../../contexts/TodoContext";
import { TodoCategory } from "../../lib/neon/todos";

const pointerStyle = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

const colorByCategory: Record<TodoCategory, string> = {
  short: "#10b981",
  medium: "#d97706",
  long: "#2563eb",
  urgent: "#dc2626",
};

/**
 * Displays todos that already have share codes and lets the user copy/reshare.
 */
export default function ShareGallery() {
  const { todos, shareTodo } = useTodos();
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  const shareables = todos.filter((todo) => todo.shareCode);

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{t("share.title")}</Text>
      <Text style={styles.description}>{t("share.subtitle")}</Text>

      {shareables.length === 0 ? (
        <Text style={styles.emptyText}>{t("share.empty")}</Text>
      ) : (
        shareables.map((todo) => (
          <View key={todo.id} style={styles.shareRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.shareTitle}>{todo.title}</Text>
              <Text style={[styles.shareCode, { color: colorByCategory[todo.category] }]}>
                {todo.shareCode}
              </Text>
            </View>
            <Pressable
              style={[styles.shareButton, pointerStyle ?? {}]}
              onPress={() => shareTodo(todo.id)}
            >
              <Feather name="copy" size={16} color="#111827" />
              <Text style={styles.shareButtonLabel}>{t("share.copy")}</Text>
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 14,
    },
    heading: {
      fontSize: 22,
      fontWeight: "700",
      color: theme.colors.text,
    },
    description: {
      color: theme.colors.muted,
    },
    emptyText: {
      color: theme.colors.muted,
    },
    shareRow: {
      flexDirection: "row",
      gap: 12,
      alignItems: "center",
      paddingVertical: 8,
    },
    shareTitle: {
      fontWeight: "700",
      color: theme.colors.text,
    },
    shareCode: {
      fontFamily: "Courier",
      color: theme.colors.accentBlue,
    },
    shareButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: theme.colors.surface,
    },
    shareButtonLabel: {
      fontWeight: "700",
      color: theme.colors.text,
    },
  });
