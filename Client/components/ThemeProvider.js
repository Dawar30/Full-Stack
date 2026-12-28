"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const ThemeContext = createContext({
    theme: "system",
    resolvedTheme: "light",
    setTheme: () => {},
});

const STORAGE_KEY = "noteshare-theme";

function getSystemTheme() {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(() => {
        if (typeof window === "undefined") return "system";
        return localStorage.getItem(STORAGE_KEY) || "system";
    });
    const [systemTheme, setSystemTheme] = useState("light");

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const updateSystem = () => setSystemTheme(media.matches ? "dark" : "light");
        updateSystem();
        media.addEventListener("change", updateSystem);
        return () => media.removeEventListener("change", updateSystem);
    }, []);

    const resolvedTheme = theme === "system" ? systemTheme : theme;

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", resolvedTheme);
    }, [resolvedTheme]);

    const setTheme = useCallback((nextTheme) => {
        setThemeState(nextTheme);
        localStorage.setItem(STORAGE_KEY, nextTheme);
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
