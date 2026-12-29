"use client";

import { createContext, useContext, useEffect, useCallback, useSyncExternalStore } from "react";

const ThemeContext = createContext({
    theme: "system",
    resolvedTheme: "light",
    setTheme: () => {},
});

const STORAGE_KEY = "noteshare-theme";
const THEME_EVENT = "noteshare-theme-change";

const subscribeTheme = (cb) => {
    window.addEventListener("storage", cb);
    window.addEventListener(THEME_EVENT, cb);
    return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener(THEME_EVENT, cb);
    };
};

const getThemeSnapshot = () => localStorage.getItem(STORAGE_KEY) || "system";
const getThemeServerSnapshot = () => "system";

const subscribeSystemTheme = (cb) => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", cb);
    return () => media.removeEventListener("change", cb);
};

const getSystemThemeSnapshot = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

const getSystemThemeServerSnapshot = () => "light";

export function ThemeProvider({ children }) {
    const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
    const systemTheme = useSyncExternalStore(
        subscribeSystemTheme,
        getSystemThemeSnapshot,
        getSystemThemeServerSnapshot
    );

    const resolvedTheme = theme === "system" ? systemTheme : theme;

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", resolvedTheme);
    }, [resolvedTheme]);

    const setTheme = useCallback((nextTheme) => {
        localStorage.setItem(STORAGE_KEY, nextTheme);
        window.dispatchEvent(new Event(THEME_EVENT));
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}
