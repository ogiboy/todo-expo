import { Redirect, Slot, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FloatingNavbar from "../../components/navigation/FloatingNavbar";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";

export default function DashboardLayout() {
  const { status } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();

  useEffect(() => {
    if (status === "guest" || status === "error") {
      router.replace("/landing" as any);
    }
  }, [router, status]);

  if (status === "checking") {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.container, styles.center]}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (status === "guest" || status === "error") {
    return <Redirect href={"/landing" as any} />;
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <FloatingNavbar />
        <Slot />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    position: "relative",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
