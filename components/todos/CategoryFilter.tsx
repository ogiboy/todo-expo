import { useMemo } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import { TodoCategory } from "../../lib/neon/todos";

type CategoryFilterProps = {
  value: TodoCategory | "all";
  onChange: (value: TodoCategory | "all") => void;
};

const options: { key: TodoCategory | "all"; labelKey: string }[] = [
  { key: "all", labelKey: "filter.all" },
  { key: "short", labelKey: "filter.short" },
  { key: "medium", labelKey: "filter.medium" },
  { key: "long", labelKey: "filter.long" },
  { key: "urgent", labelKey: "filter.urgent" },
];

export default function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  const pointerStyle = useMemo(
    () => (Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null),
    []
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{t("filter.label")}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {options.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            style={[
              styles.chip,
              value === option.key && styles.chipActive,
              pointerStyle ?? {},
            ]}
          >
            <Text
              style={[
                styles.chipLabel,
                value === option.key && styles.chipLabelActive,
              ]}
            >
              {t(option.labelKey)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    wrapper: {
      gap: 8,
    },
    label: {
      textTransform: "uppercase",
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 1,
      color: theme.colors.muted,
    },
    row: {
      gap: 8,
      paddingVertical: 4,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    chipActive: {
      backgroundColor: theme.colors.primaryMuted,
      borderColor: theme.colors.primary,
    },
    chipLabel: {
      fontWeight: "600",
      color: theme.colors.muted,
    },
    chipLabelActive: {
      color: theme.colors.text,
    },
  });
