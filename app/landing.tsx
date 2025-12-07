import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInUp } from "react-native-reanimated";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "../contexts/AuthContext";
import { useLocale } from "../contexts/LocaleContext";
import { useTheme } from "../contexts/ThemeContext";

type LocalTodo = {
  id: string;
  title: string;
};

export default function LandingScreen() {
  const [title, setTitle] = useState("");
  const [localTodos, setLocalTodos] = useState<LocalTodo[]>([]);
  const router = useRouter();
  const { status } = useAuth();
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  const pointerStyle = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

  const handleAddLocal = () => {
    if (!title.trim()) return;
    setLocalTodos((prev) => [
      { id: Date.now().toString(), title: title.trim() },
      ...prev,
    ]);
    setTitle("");
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={theme.mode === "dark" ? "light" : "dark"} />
      <View style={styles.container}>
        <Animated.View entering={FadeInUp.springify().damping(15)} style={styles.hero}>
          <Text style={styles.preTitle}>{t("landing.preTitle")}</Text>
          <Text style={styles.title}>{t("landing.title")}</Text>
          <Text style={styles.subtitle}>{t("landing.subtitle")}</Text>
          <Pressable
            style={[styles.primaryButton, pointerStyle ?? {}]}
            onPress={() =>
              router.push(
                (status === "authenticated" ? "/(dashboard)/home" : "/(auth)/welcome") as any
              )
            }
          >
            <Text style={styles.primaryButtonText}>
              {status === "authenticated"
                ? t("landing.cta.dashboard")
                : t("landing.cta.auth")}
            </Text>
          </Pressable>
        </Animated.View>

        <View style={styles.composerCard}>
          <Text style={styles.cardTitle}>{t("landing.localTitle")}</Text>
          <TextInput
            placeholder={t("landing.inputPlaceholder")}
            placeholderTextColor="rgba(17,24,39,0.4)"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
            onSubmitEditing={handleAddLocal}
          />
          <Pressable
            style={[styles.secondaryButton, pointerStyle ?? {}]}
            onPress={handleAddLocal}
          >
            <Text style={styles.secondaryButtonText}>{t("landing.addLocal")}</Text>
          </Pressable>

          <FlatList
            data={localTodos}
            keyExtractor={(item) => item.id}
            style={{ marginTop: 16 }}
            ListEmptyComponent={
              <Text style={styles.emptyHint}>
                {t("landing.empty")}
              </Text>
            }
            renderItem={({ item }) => (
              <View style={styles.localItem}>
                <Text style={styles.localItemText}>{item.title}</Text>
              </View>
            )}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    container: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.lg,
      gap: theme.spacing.lg,
      maxWidth: 1120,
      width: "100%",
      alignSelf: "center",
    },
    hero: {
      backgroundColor: theme.colors.surfaceAlt,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.sm,
      shadowColor: theme.colors.primary,
      shadowOpacity: theme.mode === "dark" ? 0.15 : 0.08,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
    },
    preTitle: {
      textTransform: "uppercase",
      letterSpacing: 4,
      fontSize: 12,
      color: theme.colors.muted,
      fontWeight: "700",
    },
    title: {
      fontSize: 32,
      fontWeight: "900",
      color: theme.colors.text,
      letterSpacing: -0.5,
    },
    subtitle: {
      color: theme.colors.muted,
      lineHeight: 22,
      fontSize: 15,
    },
    primaryButton: {
      marginTop: 10,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.lg,
      paddingVertical: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    primaryButtonText: {
      color: theme.colors.primaryOn,
      fontSize: 16,
      fontWeight: "700",
    },
    composerCard: {
      flex: 1,
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.sm,
      shadowColor: theme.colors.primary,
      shadowOpacity: theme.mode === "dark" ? 0.18 : 0.08,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: theme.colors.text,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.lg,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.colors.text,
      marginBottom: 12,
      backgroundColor: theme.colors.surface,
    },
    secondaryButton: {
      backgroundColor: theme.colors.primaryMuted,
      borderRadius: theme.radius.md,
      paddingVertical: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    secondaryButtonText: {
      fontWeight: "700",
      color: theme.colors.text,
    },
    emptyHint: {
      color: theme.colors.muted,
      marginTop: 12,
      fontStyle: "italic",
    },
    localItem: {
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderColor: theme.colors.border,
    },
    localItemText: {
      color: theme.colors.text,
    },
  });
