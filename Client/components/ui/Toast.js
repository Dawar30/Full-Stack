"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

const ToastContext = createContext({
    toast: () => {},
});

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback((message, type = "info") => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => removeToast(id), 4000);
    }, [removeToast]);

    const icons = {
        success: <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0" aria-hidden="true" />,
        error: <AlertCircle className="w-4 h-4 text-[var(--color-error)] shrink-0" aria-hidden="true" />,
        warning: <AlertTriangle className="w-4 h-4 text-[var(--color-warning)] shrink-0" aria-hidden="true" />,
        info: <Info className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />,
    };

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div
                aria-live="polite"
                aria-atomic="true"
                className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2.5 max-w-[calc(100vw-2rem)] w-80 pointer-events-none"
            >
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        role={t.type === "error" ? "alert" : "status"}
                        className="neu-modal p-3.5 flex items-start gap-2.5 pointer-events-auto"
                    >
                        {icons[t.type] || icons.info}
                        <p className="text-sm font-medium text-foreground flex-1 break-anywhere">
                            {t.message}
                        </p>
                        <button
                            type="button"
                            aria-label="Dismiss notification"
                            onClick={() => removeToast(t.id)}
                            className="text-foreground-muted hover:text-foreground p-0.5 cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}
