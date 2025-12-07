import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import ShareGallery from "../../components/todos/ShareGallery";
import TodoList from "../../components/todos/TodoList";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";

export default function ShareScreen() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar style={theme.mode === "dark" ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.shell}>
          <View style={styles.hero}>
            <Text style={styles.kicker}>{t("nav.share")}</Text>
            <Text style={styles.title}>{t("share.title")}</Text>
            <Text style={styles.subtitle}>{t("share.subtitle")}</Text>
          </View>
          <ShareGallery />
          <View style={styles.inlineList}>
            <Text style={styles.inlineHeading}>{t("nav.share")}</Text>
            <TodoList />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: 120,
    },
    content: {
      paddingBottom: 100,
      gap: 16,
    },
    shell: {
      maxWidth: 1120,
      width: "100%",
      alignSelf: "center",
      paddingHorizontal: 20,
      gap: 16,
    },
    hero: {
      backgroundColor: theme.colors.surfaceAlt,
      borderRadius: 24,
      padding: 22,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 8,
    },
    kicker: {
      textTransform: "uppercase",
      color: theme.colors.muted,
      fontWeight: "600",
      letterSpacing: 2,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.colors.text,
    },
    subtitle: {
      color: theme.colors.muted,
    },
    inlineList: {
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 16,
    },
    inlineHeading: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.colors.text,
    },
  });
