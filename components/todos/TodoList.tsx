import { Feather } from "@expo/vector-icons";
import { memo, useMemo } from "react";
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

const categoryPalette: Record<
  TodoCategory,
  { label: string; background: string; color: string }
> = {
  short: { label: "category.short", background: "#dcfce7", color: "#166534" },
  medium: { label: "category.medium", background: "#fef9c3", color: "#92400e" },
  long: { label: "category.long", background: "#dbeafe", color: "#1d4ed8" },
  urgent: { label: "category.urgent", background: "#fee2e2", color: "#b91c1c" },
};

type TodoListProps = {
  filter?: TodoCategory | "all";
};

const pointerStyle = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

/**
 * Renders the primary todo list with completion/delete/share controls.
 */
const TodoItem = memo(
  ({
    id,
    title,
    description,
    category,
    completed,
    onToggle,
    onDelete,
    onShare,
  }: {
    id: string;
    title: string;
    description: string | null;
    category: TodoCategory;
    completed: boolean;
    onToggle: () => void;
    onDelete: () => void;
    onShare: () => void;
  }) => {
    const { t } = useLocale();
    const { theme } = useTheme();
    const styles = useMemo(() => makeStyles(theme), [theme]);
    const palette = categoryPalette[category];
    return (
      <View style={[styles.item, completed && styles.itemCompleted]}>
        <Pressable style={[styles.circle, pointerStyle ?? {}]} onPress={onToggle}>
          {completed && <Feather name="check" color="#fff" size={16} />}
        </Pressable>
        <View style={{ flex: 1 }}>
          <View style={styles.itemHeadingRow}>
            <Text style={[styles.itemTitle, completed && styles.itemTitleDone]}>
              {title}
            </Text>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: palette.background },
              ]}
            >
              <Text style={[styles.categoryBadgeLabel, { color: palette.color }]}>
                {t(palette.label)}
              </Text>
            </View>
          </View>
          {description ? (
            <Text style={styles.itemDescription}>{description}</Text>
          ) : null}
        </View>
        <View style={styles.itemActions}>
          <Pressable onPress={onShare} style={[styles.iconButton, pointerStyle ?? {}]}>
            <Feather name="share-2" size={18} color={theme.colors.text} />
          </Pressable>
          <Pressable onPress={onDelete} style={[styles.iconButton, pointerStyle ?? {}]}>
            <Feather name="trash-2" size={18} color={theme.colors.danger} />
          </Pressable>
        </View>
      </View>
    );
  }
);

TodoItem.displayName = "TodoItem";

export default function TodoList({ filter = "all" }: TodoListProps) {
  const { todos, toggleTodoCompletion, trashTodo, shareTodo } = useTodos();
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const filtered = useMemo(() => {
    if (filter === "all") return todos;
    return todos.filter((todo) => todo.category === filter);
  }, [filter, todos]);

  if (!filtered.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{t("todos.empty")}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ gap: 12 }}
      showsVerticalScrollIndicator={false}
    >
      {filtered.map((todo) => (
        <TodoItem
          key={todo.id}
          id={todo.id}
          title={todo.title}
          description={todo.description}
          category={todo.category}
          completed={todo.completed}
          onToggle={() => toggleTodoCompletion(todo.id, !todo.completed)}
          onDelete={() => trashTodo(todo.id)}
          onShare={() => shareTodo(todo.id)}
        />
      ))}
    </ScrollView>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    item: {
      flexDirection: "row",
      gap: 14,
      padding: 16,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      alignItems: "center",
    },
    itemCompleted: {
      backgroundColor: theme.colors.accentGreen,
      borderColor: theme.colors.success,
    },
    circle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.colors.text,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.primaryMuted,
    },
    itemTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.colors.text,
    },
    itemTitleDone: {
      textDecorationLine: "line-through",
      color: theme.colors.success,
    },
    itemHeadingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    categoryBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    categoryBadgeLabel: {
      fontSize: 12,
      fontWeight: "700",
    },
    itemDescription: {
      color: theme.colors.muted,
      marginTop: 4,
    },
    itemActions: {
      flexDirection: "row",
      gap: 8,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
    },
    empty: {
      padding: 30,
      alignItems: "center",
    },
    emptyText: {
      color: theme.colors.muted,
    },
  });
