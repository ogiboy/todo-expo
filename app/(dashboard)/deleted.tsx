import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import DeletedList from "../../components/todos/DeletedList";

export default function DeletedScreen() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar style={theme.mode === "dark" ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.shell}>
          <View style={styles.card}>
            <Text style={styles.heading}>{t("deleted.title")}</Text>
            <Text style={styles.description}>{t("deleted.description")}</Text>
          </View>
          <DeletedList />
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
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 22,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 8,
    },
    heading: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.colors.text,
    },
    description: {
      color: theme.colors.muted,
    },
  });
