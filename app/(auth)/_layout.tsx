import { Stack } from "expo-router";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";

export default function AuthLayout() {
  return (
    <BottomSheetModalProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          presentation: "transparentModal",
          animation: "fade_from_bottom",
          gestureDirection: "vertical",
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          contentStyle: { backgroundColor: "transparent" },
        }}
      />
    </BottomSheetModalProvider>
  );
}
