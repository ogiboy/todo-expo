import { Feather } from "@expo/vector-icons";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useNotifications } from "../../contexts/NotificationContext";
import { useTheme } from "../../contexts/ThemeContext";

/**
 * HeroCard introduces the app and provides a quick info reveal about membership vs guest modes.
 */
export default function HeroCard() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const { showModal } = useNotifications();
  const styles = makeStyles(theme);
  const pointer = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>{t("hero.kicker")}</Text>
      <Text style={styles.title}>{t("hero.title")}</Text>
      <Text style={styles.body}>{t("hero.body")}</Text>
      <Pressable
        style={[styles.infoChip, pointer ?? {}]}
        onPress={() =>
          showModal({
            title: t("perks.title"),
            message:
              `${t("perks.item1")} ${t("perks.item2")} ${t("perks.item3")}`,
            kind: "info",
          })
        }
      >
        <Feather name="info" size={16} color={theme.colors.text} />
        <Text style={styles.infoLabel}>{t("nav.anon").toUpperCase()} / PRO</Text>
      </Pressable>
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
    infoChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      marginTop: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: theme.colors.surface,
    },
    infoLabel: {
      fontWeight: "700",
      color: theme.colors.text,
      letterSpacing: 0.3,
      fontSize: 12,
    },
  });
