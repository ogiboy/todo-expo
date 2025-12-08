import { Feather } from "@expo/vector-icons";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { useNotifications } from "../../contexts/NotificationContext";
import { useTheme } from "../../contexts/ThemeContext";

/**
 * Renders toast stack and a simple modal overlay for app-wide notices.
 */
export default function NotificationHost() {
  const { notices, dismiss, modal, dismissModal } = useNotifications();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const pointer = Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null;

  return (
    <>
      <View pointerEvents="box-none" style={styles.toastLayer}>
        {notices.map((notice) => (
          <Animated.View
            key={notice.id}
            entering={FadeInDown.duration(200)}
            exiting={FadeOutUp.duration(200)}
            style={[
              styles.toast,
              styles[`toast_${notice.kind}` as const],
              notice.sticky && styles.toastSticky,
            ]}
          >
            <View style={styles.toastHeader}>
              {notice.title ? (
                <Text style={styles.toastTitle}>{notice.title}</Text>
              ) : null}
              <Pressable
                style={[styles.close, pointer ?? {}]}
                onPress={() => dismiss(notice.id)}
              >
                <Feather name="x" size={14} color={theme.colors.text} />
              </Pressable>
            </View>
            <Text style={styles.toastMessage}>{notice.message}</Text>
          </Animated.View>
        ))}
      </View>

      {modal ? (
        <View style={styles.modalLayer} pointerEvents="box-none">
          <Pressable style={styles.modalBackdrop} onPress={dismissModal} />
          <Animated.View entering={FadeInDown} style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modal.title}</Text>
              <Pressable
                style={[styles.close, pointer ?? {}]}
                onPress={dismissModal}
              >
                <Feather name="x" size={16} color={theme.colors.text} />
              </Pressable>
            </View>
            <Text style={styles.modalMessage}>{modal.message}</Text>
            <Pressable
              style={[styles.modalButton, pointer ?? {}]}
              onPress={dismissModal}
            >
              <Text style={styles.modalButtonLabel}>OK</Text>
            </Pressable>
          </Animated.View>
        </View>
      ) : null}
    </>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    toastLayer: {
      position: "absolute",
      top: Platform.OS === "web" ? 24 : 12,
      right: Platform.OS === "web" ? 24 : 12,
      left: Platform.OS === "web" ? undefined : 12,
      gap: 10,
      zIndex: 999,
    },
    toast: {
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      shadowColor: theme.colors.text,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      minWidth: 260,
      maxWidth: 360,
      gap: 6,
    },
    toastHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    toastTitle: {
      fontWeight: "800",
      color: theme.colors.text,
    },
    toastMessage: {
      color: theme.colors.text,
    },
    toast_success: {
      borderColor: theme.colors.success,
      backgroundColor: theme.colors.accentGreen,
    },
    toast_warning: {
      borderColor: theme.colors.warning,
      backgroundColor: "#fffbeb",
    },
    toast_error: {
      borderColor: theme.colors.danger,
      backgroundColor: "#fef2f2",
    },
    toast_info: {
      borderColor: theme.colors.accentBlue,
      backgroundColor: theme.colors.surfaceAlt,
    },
    toastSticky: {
      borderStyle: "dashed",
    },
    close: {
      padding: 6,
    },
    modalLayer: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 1000,
      alignItems: "center",
      justifyContent: "center",
    },
    modalBackdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.3)",
    },
    modalCard: {
      width: "86%",
      maxWidth: 420,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.card,
      padding: 18,
      gap: 12,
      shadowColor: theme.colors.text,
      shadowOpacity: 0.16,
      shadowRadius: 22,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: theme.colors.text,
    },
    modalMessage: {
      color: theme.colors.muted,
      lineHeight: 20,
    },
    modalButton: {
      alignSelf: "flex-end",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    modalButtonLabel: {
      color: theme.colors.primaryOn,
      fontWeight: "700",
    },
  });
