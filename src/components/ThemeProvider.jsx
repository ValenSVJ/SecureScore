"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("surescore-theme");
      const initial = saved === "light" ? "light" : "dark";
      setThemeState(initial);
      document.documentElement.classList.toggle("dark", initial === "dark");
    } catch {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const setTheme = (next) => {
    const val = next === "light" ? "light" : "dark";
    setThemeState(val);
    document.documentElement.classList.toggle("dark", val === "dark");
    try {
      localStorage.setItem("surescore-theme", val);
    } catch {}
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
