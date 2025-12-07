import { StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";

const perkKeys = ["perks.item1", "perks.item2", "perks.item3"] as const;

export default function MembershipPerks() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{t("perks.title")}</Text>
      {perkKeys.map((perk) => (
        <View key={perk} style={styles.row}>
          <View style={styles.dot} />
          <Text style={styles.text}>{t(perk)}</Text>
        </View>
      ))}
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
      fontWeight: "800",
      color: theme.colors.text,
    },
    row: {
      flexDirection: "row",
      gap: 8,
      alignItems: "flex-start",
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.accentGreen,
      marginTop: 6,
    },
    text: {
      color: theme.colors.muted,
      flex: 1,
      lineHeight: 20,
    },
  });
