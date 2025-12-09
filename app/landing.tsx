import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  ActivityIndicator,
  Platform,
  Pressable,
  FlatList,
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
import { useTodos } from "../contexts/TodoContext";

export default function LandingScreen() {
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { status } = useAuth();
  const { todos, addTodo, toggleTodoCompletion, trashTodo, loading } = useTodos();
  const { t } = useLocale();
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  const isAuthenticated = status === "authenticated";

  const pointerStyle = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

  const handleAddTodo = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await addTodo(title.trim(), undefined, "short");
      setTitle("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={theme.mode === "dark" ? "light" : "dark"} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.container}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <>
              <Animated.View entering={FadeInUp.springify().damping(15)} style={styles.hero}>
                <Text style={styles.preTitle}>{t("landing.preTitle")}</Text>
                <Text style={styles.title}>{t("landing.title")}</Text>
                <Text style={styles.subtitle}>{t("landing.subtitle")}</Text>
                <Pressable
                  style={[styles.primaryButton, pointerStyle ?? {}]}
                  onPress={() =>
                    router.push(
                      (isAuthenticated ? "/(dashboard)/home" : "/(auth)/welcome") as any
                    )
                  }
                >
                  <Text style={styles.primaryButtonText}>
                    {isAuthenticated ? t("landing.cta.dashboard") : t("landing.cta.auth")}
                  </Text>
                </Pressable>
                {!isAuthenticated && (
                  <Pressable
                    style={[styles.heroGhostButton, pointerStyle ?? {}]}
                    onPress={() => router.push("/(dashboard)/home" as any)}
                  >
                    <Text style={styles.heroGhostLabel}>{t("landing.cta.guest")}</Text>
                  </Pressable>
                )}
              </Animated.View>

              <View style={styles.composerCard}>
                <Text style={styles.cardTitle}>{t("landing.localTitle")}</Text>
                <Text style={styles.cardSubtitle}>{t("landing.guestHint")}</Text>
                <TextInput
                  placeholder={t("landing.inputPlaceholder")}
                  placeholderTextColor="rgba(17,24,39,0.4)"
                  value={title}
                  onChangeText={setTitle}
                  style={styles.input}
                  onSubmitEditing={handleAddTodo}
                />
                <Pressable
                  style={[styles.secondaryButton, pointerStyle ?? {}]}
                  onPress={handleAddTodo}
                  disabled={!title.trim() || saving}
                >
                  {saving ? (
                    <ActivityIndicator color={theme.colors.text} />
                  ) : (
                    <Text style={styles.secondaryButtonText}>{t("landing.addLocal")}</Text>
                  )}
                </Pressable>
                {loading ? (
                  <ActivityIndicator
                    style={{ marginTop: 10 }}
                    color={theme.colors.primary}
                  />
                ) : null}
                {!todos.length ? (
                  <Text style={[styles.emptyHint, { marginTop: 16 }]}>
                    {t("landing.empty")}
                  </Text>
                ) : null}
              </View>
            </>
          }
          renderItem={({ item }) => (
            <View style={styles.localItem}>
              <Pressable
                style={[styles.localIcon, pointerStyle ?? {}]}
                onPress={() => toggleTodoCompletion(item.id, !item.completed)}
              >
                <Feather
                  name={item.completed ? "check-circle" : "circle"}
                  size={18}
                  color={item.completed ? theme.colors.success : theme.colors.muted}
                />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.localItemText,
                    item.completed && styles.localItemDone,
                  ]}
                >
                  {item.title}
                </Text>
              </View>
              <Pressable
                style={[styles.localIcon, pointerStyle ?? {}]}
                onPress={() => trashTodo(item.id)}
              >
                <Feather name="trash-2" size={16} color={theme.colors.danger} />
              </Pressable>
            </View>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    container: {
      flexGrow: 1,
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
    heroGhostButton: {
      marginTop: 10,
      borderRadius: theme.radius.lg,
      paddingVertical: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    heroGhostLabel: {
      fontWeight: "700",
      color: theme.colors.text,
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
    cardSubtitle: {
      color: theme.colors.muted,
      marginBottom: 6,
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
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    localItemText: {
      color: theme.colors.text,
      fontWeight: "600",
    },
    localItemDone: {
      textDecorationLine: "line-through",
      color: theme.colors.muted,
    },
    localIcon: {
      padding: 4,
    },
  });
