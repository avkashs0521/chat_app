import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const THEME_KEY = "app_theme";

const lightColors = {
  background: "#ffffff",
  surface: "#ffffff",
  surfaceAlt: "#f1f5f9",
  inputBg: "#f8fafc",
  text: "#0f172a",
  textSecondary: "#64748b",
  textMuted: "#94a3b8",
  border: "#e2e8f0",
  primary: "#2563eb",
  theirsBubble: "#ffffff",
  mineBubble: "#2563eb",
};

const darkColors = {
  background: "#0f172a",
  surface: "#1e293b",
  surfaceAlt: "#020617",
  inputBg: "#0f172a",
  text: "#f8fafc",
  textSecondary: "#94a3b8",
  textMuted: "#64748b",
  border: "#334155",
  primary: "#3b82f6",
  theirsBubble: "#1e293b",
  mineBubble: "#2563eb",
};

const ThemeContext = createContext({
  isDark: false,
  colors: lightColors,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((val) => {
        if (val === "dark") setIsDark(true);
      })
      .catch(() => {});
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem(THEME_KEY, next ? "dark" : "light").catch(() => {});
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{ isDark, colors: isDark ? darkColors : lightColors, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
