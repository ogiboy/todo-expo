import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import HeroCard from "../../components/dashboard/HeroCard";
import MembershipPerks from "../../components/dashboard/MembershipPerks";
import CategoryFilter from "../../components/todos/CategoryFilter";
import TodoComposer from "../../components/todos/TodoComposer";
import TodoList from "../../components/todos/TodoList";
import { useTodos } from "../../contexts/TodoContext";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme } from "../../contexts/ThemeContext";
import { TodoCategory } from "../../lib/neon/todos";

const AnimatedScrollView = Animated.ScrollView;

export default function HomeScreen() {
  const { loading } = useTodos();
  const [categoryFilter, setCategoryFilter] = useState<TodoCategory | "all">(
    "all"
  );
  const { theme } = useTheme();
  const { t } = useLocale();
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: scrollY.value * -0.05,
      },
    ],
    opacity: interpolate(scrollY.value, [0, 200], [1, 0.7]),
  }));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={theme.mode === "dark" ? "light" : "dark"} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
      >
        <AnimatedScrollView
          contentContainerStyle={[styles.content, { paddingBottom: theme.spacing.xl }]}
          showsVerticalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
        >
          <View style={styles.shell}>
            <Animated.View style={heroStyle}>
              <HeroCard />
            </Animated.View>
            <TodoComposer />
            <MembershipPerks />
            <View
              style={[
                styles.listContainer,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  shadowColor: theme.colors.primary,
                  shadowOpacity: theme.mode === "dark" ? 0.15 : 0.08,
                },
              ]}
            >
              <View style={styles.listHeader}>
                <Text style={[styles.listTitle, { color: theme.colors.text }]}>
                  {t("todos.heading")}
                </Text>
                {loading && (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                )}
              </View>
              <CategoryFilter value={categoryFilter} onChange={setCategoryFilter} />
              <TodoList filter={categoryFilter} />
            </View>
          </View>
        </AnimatedScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 120,
  },
  content: {
    gap: 20,
  },
  shell: {
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 20,
    gap: 20,
  },
  listContainer: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    minHeight: 200,
    gap: 16,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
});
