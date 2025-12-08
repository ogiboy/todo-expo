import { Platform, StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";

/**
 * Placeholder card for promo / announcement slots.
 */
export default function AdSpot() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{t("ad.label")}</Text>
      <Text style={styles.title}>{t("ad.title")}</Text>
      <Text style={styles.copy}>{t("ad.copy")}</Text>
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    card: {
      borderWidth: 2,
      borderStyle: Platform.OS === "web" ? ("dashed" as const) : "solid",
      borderColor: theme.colors.accentBlue,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.surfaceAlt,
      gap: 8,
    },
    label: {
      textTransform: "uppercase",
      letterSpacing: 4,
      fontSize: 12,
      color: theme.colors.muted,
      fontWeight: "800",
    },
    title: {
      fontSize: 20,
      fontWeight: "800",
      color: theme.colors.text,
    },
    copy: {
      color: theme.colors.muted,
      lineHeight: 20,
    },
  });
