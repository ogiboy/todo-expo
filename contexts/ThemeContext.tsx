import {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";

type ThemeMode = "light" | "dark";

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  primary: string;
  primaryMuted: string;
  primaryOn: string;
  text: string;
  muted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  accentPink: string;
  accentBlue: string;
  accentGreen: string;
};

export type ThemeShape = {
  mode: ThemeMode;
  colors: ThemeColors;
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
};

type ThemeContextValue = {
  theme: ThemeShape;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

const pastelLight: ThemeColors = {
  background: "#f6f5fb",
  surface: "#fefefe",
  surfaceAlt: "#f9f7ff",
  card: "#ffffff",
  primary: "#6f7cff",
  primaryMuted: "#e7e8ff",
  primaryOn: "#0f172a",
  text: "#131421",
  muted: "#5b6072",
  border: "rgba(19,20,33,0.12)",
  success: "#2f9e70",
  warning: "#d18f2f",
  danger: "#d04f5f",
  accentPink: "#f3b5d5",
  accentBlue: "#b8d3ff",
  accentGreen: "#bfe3cc",
};

const pastelDark: ThemeColors = {
  background: "#0f172a",
  surface: "#131a2e",
  surfaceAlt: "#1d2740",
  card: "#192136",
  primary: "#9fb2ff",
  primaryMuted: "#2c3655",
  primaryOn: "#0b1020",
  text: "#e5e7f3",
  muted: "#a3adc4",
  border: "rgba(229,231,243,0.15)",
  success: "#6ee7b7",
  warning: "#fcd34d",
  danger: "#fb7185",
  accentPink: "#c99cc6",
  accentBlue: "#7ab2ff",
  accentGreen: "#88d4b0",
};

const baseShape = {
  radius: { sm: 8, md: 12, lg: 18, xl: 24 },
  spacing: { xs: 6, sm: 10, md: 16, lg: 22, xl: 28 },
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/**
 * Provides a pastel light/dark theme with shared spacing/radius tokens.
 * Defaults to the system color scheme and exposes toggle + setter.
 */
export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const system = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(system === "dark" ? "dark" : "light");

  useEffect(() => {
    if (system) {
      setMode(system === "dark" ? "dark" : "light");
    }
  }, [system]);

  const toggleMode = () => setMode((prev) => (prev === "light" ? "dark" : "light"));

  const theme = useMemo<ThemeShape>(
    () => ({
      mode,
      colors: mode === "light" ? pastelLight : pastelDark,
      ...baseShape,
    }),
    [mode]
  );

  const value = useMemo(
    () => ({
      theme,
      mode,
      setMode,
      toggleMode,
    }),
    [mode, theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};
