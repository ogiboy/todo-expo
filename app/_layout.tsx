import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "react-native-reanimated";
import { AuthProvider } from "../contexts/AuthContext";
import { NotificationProvider } from "../contexts/NotificationContext";
import { LocaleProvider } from "../contexts/LocaleContext";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";
import { TodoProvider } from "../contexts/TodoContext";
import NotificationHost from "../components/notifications/NotificationHost";

const ThemedStack = () => {
  const { theme } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    />
  );
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <NotificationProvider>
            <LocaleProvider>
              <AuthProvider>
                <TodoProvider>
                  <ThemedStack />
                  <NotificationHost />
                </TodoProvider>
              </AuthProvider>
            </LocaleProvider>
          </NotificationProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
