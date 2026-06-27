import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

type TTheme = "light" | "dark";

const STORAGE_KEY = "spacetime-sql-client.theme";

type TThemeContext = {
  theme: TTheme;
  toggleTheme: () => void;
  setTheme: (theme: TTheme) => void;
};

const ThemeContext = createContext<TThemeContext | null>(null);

function readInitialTheme(): TTheme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "dark" || stored === "light") return stored;
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<TTheme>(readInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const value: TThemeContext = {
    theme,
    setTheme: (next) => setThemeState(next),
    toggleTheme: () => setThemeState((prev) => (prev === "light" ? "dark" : "light")),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): TThemeContext {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
