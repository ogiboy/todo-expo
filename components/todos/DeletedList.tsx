import { Feather } from "@expo/vector-icons";
import { memo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTodos } from "../../contexts/TodoContext";
import { TodoCategory } from "../../lib/neon/todos";

const pointerStyle = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

const badgeColors: Record<TodoCategory, { bg: string; text: string }> = {
  short: { bg: "#dcfce7", text: "#14532d" },
  medium: { bg: "#fef3c7", text: "#92400e" },
  long: { bg: "#dbeafe", text: "#1e3a8a" },
  urgent: { bg: "#fee2e2", text: "#991b1b" },
};

const DeletedItem = memo(
  ({
    title,
    description,
    category,
    onRestore,
  }: {
    title: string;
    description: string | null;
    category: TodoCategory;
    onRestore: () => void;
  }) => {
    const { t } = useLocale();
    const { theme } = useTheme();
    const styles = makeStyles(theme);

    return (
      <View style={styles.item}>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: badgeColors[category].bg },
              ]}
            >
              <Text style={[styles.badgeLabel, { color: badgeColors[category].text }]}>
                {category.toUpperCase()}
              </Text>
            </View>
          </View>
          {description ? <Text style={styles.description}>{description}</Text> : null}
        </View>
        <Pressable
          style={[styles.restoreButton, pointerStyle ?? {}]}
          onPress={onRestore}
        >
          <Feather name="rotate-ccw" size={16} color={theme.colors.text} />
          <Text style={styles.restoreLabel}>{t("todos.restore")}</Text>
        </Pressable>
      </View>
    );
  }
);

DeletedItem.displayName = "DeletedItem";

/**
 * Shows soft-deleted todos with a restore action.
 */
export default function DeletedList() {
  const { deletedTodos, restoreFromTrash } = useTodos();
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  if (!deletedTodos.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{t("todos.deletedEmpty")}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ gap: 12 }}
      showsVerticalScrollIndicator={false}
    >
      {deletedTodos.map((todo) => (
        <DeletedItem
          key={todo.id}
          title={todo.title}
          description={todo.description}
          category={todo.category}
          onRestore={() => restoreFromTrash(todo.id)}
        />
      ))}
    </ScrollView>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    item: {
      flexDirection: "row",
      gap: 12,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      alignItems: "center",
    },
    title: {
      fontWeight: "700",
      color: theme.colors.danger,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    badge: {
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    badgeLabel: {
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1,
    },
    description: {
      color: theme.colors.muted,
      marginTop: 4,
    },
    restoreButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    restoreLabel: {
      fontWeight: "700",
      color: theme.colors.text,
    },
    empty: {
      padding: 30,
      alignItems: "center",
    },
    emptyText: {
      color: theme.colors.muted,
    },
  });
