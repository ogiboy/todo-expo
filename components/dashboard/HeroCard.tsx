import { StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";

export default function HeroCard() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>{t("hero.kicker")}</Text>
      <Text style={styles.title}>{t("hero.title")}</Text>
      <Text style={styles.body}>{t("hero.body")}</Text>
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surfaceAlt,
      borderRadius: theme.radius.xl,
      padding: 24,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 12,
    },
    kicker: {
      textTransform: "uppercase",
      fontWeight: "700",
      color: theme.colors.muted,
    },
    title: {
      fontSize: 26,
      fontWeight: "800",
      color: theme.colors.text,
      letterSpacing: -0.4,
    },
    body: {
      color: theme.colors.muted,
      fontSize: 15,
      lineHeight: 22,
    },
  });
