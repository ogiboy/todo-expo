import { Feather } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTodos } from "../../contexts/TodoContext";
import { TodoCategory } from "../../lib/neon/todos";

const categories: { key: TodoCategory; labelKey: string; accent: string }[] = [
  { key: "short", labelKey: "category.short", accent: "#34d399" },
  { key: "medium", labelKey: "category.medium", accent: "#fbbf24" },
  { key: "long", labelKey: "category.long", accent: "#60a5fa" },
  { key: "urgent", labelKey: "category.urgent", accent: "#fb7185" },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Animated form for creating todos with title/description/category.
 */
export default function TodoComposer() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TodoCategory>("short");
  const [busy, setBusy] = useState(false);
  const { addTodo } = useTodos();
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const canSubmit = title.trim().length > 0;

  const intro = useSharedValue(0);
  const titleFocus = useSharedValue(0);
  const descriptionFocus = useSharedValue(0);
  const buttonScale = useSharedValue(1);

  useEffect(() => {
    intro.value = withTiming(1, { duration: 600 });
  }, [intro]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: intro.value,
    transform: [
      {
        translateY: withTiming(intro.value === 1 ? 0 : 18),
      },
      { scale: withTiming(intro.value === 1 ? 1 : 0.95) },
    ],
  }));

  const titleInputStyle = useAnimatedStyle(() => ({
    borderColor:
      titleFocus.value > 0 ? theme.colors.primary : theme.colors.border,
    shadowOpacity: titleFocus.value > 0 ? 0.2 : 0,
    transform: [{ scale: withTiming(titleFocus.value > 0 ? 1.01 : 1) }],
  }));

  const descriptionInputStyle = useAnimatedStyle(() => ({
    borderColor:
      descriptionFocus.value > 0 ? theme.colors.accentBlue : theme.colors.border,
    shadowOpacity: descriptionFocus.value > 0 ? 0.15 : 0,
    transform: [{ scale: withTiming(descriptionFocus.value > 0 ? 1.01 : 1) }],
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const pointerStyle = useMemo(
    () => (Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null),
    []
  );

  const handleSubmit = async () => {
    if (!canSubmit || busy) return;
    setBusy(true);
    await addTodo(title.trim(), description.trim() || undefined, category);
    setTitle("");
    setDescription("");
    setCategory("short");
    setBusy(false);
  };

  return (
    <Animated.View style={[styles.card, cardStyle]}>
      <View style={styles.header}>
        <Text style={styles.heading}>{t("composer.heading")} 👋</Text>
        <Text style={styles.tagline}>{t("composer.tagline")}</Text>
      </View>

      <Animated.View style={[styles.inputWrapper, titleInputStyle]}>
        <TextInput
          placeholder={t("composer.titlePlaceholder")}
          value={title}
          onChangeText={setTitle}
          placeholderTextColor={theme.colors.muted}
          style={styles.input}
          onFocus={() => (titleFocus.value = withTiming(1))}
          onBlur={() => (titleFocus.value = withTiming(0))}
        />
      </Animated.View>

      <Animated.View style={[styles.inputWrapper, descriptionInputStyle]}>
        <TextInput
          placeholder={t("composer.descPlaceholder")}
          value={description}
          onChangeText={setDescription}
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, styles.textarea]}
          multiline
          onFocus={() => (descriptionFocus.value = withTiming(1))}
          onBlur={() => (descriptionFocus.value = withTiming(0))}
        />
      </Animated.View>

      <View>
        <Text style={styles.sectionTitle}>{t("composer.categoryLabel")}</Text>
        <View style={styles.categoryRow}>
          {categories.map((item) => (
            <Pressable
              key={item.key}
              onPress={() => setCategory(item.key)}
              style={[
                styles.categoryChip,
                { borderColor: item.accent },
                category === item.key && { backgroundColor: `${item.accent}22` },
                pointerStyle ?? {},
              ]}
            >
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: item.accent },
                ]}
              />
              <Text
                style={[
                  styles.categoryLabel,
                  category === item.key && { color: theme.colors.text },
                ]}
              >
                {t(item.labelKey)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <AnimatedPressable
        style={[
          styles.submit,
          (!canSubmit || busy) && styles.disabled,
          buttonStyle,
          pointerStyle ?? {},
        ]}
        onPress={handleSubmit}
        disabled={!canSubmit || busy}
        onPressIn={() => (buttonScale.value = withSpring(0.97))}
        onPressOut={() => (buttonScale.value = withSpring(1))}
      >
        <Feather name="send" size={18} color={theme.colors.primaryOn} />
        <Text style={styles.submitLabel}>
          {busy ? t("composer.saving") : t("composer.submit")}
        </Text>
      </AnimatedPressable>
    </Animated.View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: 22,
      gap: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.primary,
      shadowOpacity: theme.mode === "dark" ? 0.22 : 0.1,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
    },
    header: {
      gap: 6,
    },
    heading: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.colors.text,
      letterSpacing: -0.4,
    },
    tagline: {
      color: theme.colors.muted,
    },
    inputWrapper: {
      borderWidth: 1,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
      shadowColor: theme.colors.primary,
    },
    input: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.colors.text,
    },
    textarea: {
      minHeight: 90,
      textAlignVertical: "top",
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: "700",
      color: theme.colors.muted,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 8,
    },
    categoryRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
    categoryChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
    },
    categoryDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    categoryLabel: {
      fontWeight: "600",
      color: theme.colors.muted,
      letterSpacing: 0.2,
    },
    submit: {
      marginTop: 12,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.lg,
      paddingVertical: 14,
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "center",
      gap: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: theme.mode === "dark" ? 0.35 : 0.25,
      shadowRadius: 10,
    },
    submitLabel: {
      fontWeight: "700",
      color: theme.colors.primaryOn,
      fontSize: 16,
    },
    disabled: {
      opacity: 0.5,
    },
  });
