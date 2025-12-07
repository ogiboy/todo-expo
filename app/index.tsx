import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

export default function Index() {
  const { status } = useAuth();
  const { theme } = useTheme();

  if (status === "checking") {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (status === "authenticated") {
    return <Redirect href={"/(dashboard)/home" as any} />;
  }

  return <Redirect href={"/landing" as any} />;
}
