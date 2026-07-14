import { useCallback, useEffect, useState } from "react";

const VALID = new Set(["light", "dark"]);

function readTheme(storageKey, fallback) {
  try {
    const stored = localStorage.getItem(storageKey);
    if (VALID.has(stored)) return stored;
  } catch {
    /* ignore */
  }
  return fallback;
}

/**
 * Persist panel appearance (light | dark) per workspace key.
 */
export default function usePanelTheme(
  storageKey = "panel-theme",
  fallback = "light"
) {
  const [theme, setThemeState] = useState(() =>
    readTheme(storageKey, fallback)
  );

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      /* ignore */
    }
  }, [storageKey, theme]);

  const setTheme = useCallback((next) => {
    setThemeState(VALID.has(next) ? next : "light");
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  return { theme, setTheme, toggleTheme };
}
