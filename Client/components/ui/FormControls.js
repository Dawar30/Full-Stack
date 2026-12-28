"use client";

import { useId } from "react";

export function Input({ label, error, hint, id, className = "", icon: Icon, ...props }) {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-semibold text-foreground mb-1.5">
                    {label}
                </label>
            )}
            <div className="relative">
                {Icon && (
                    <Icon
                        className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                    />
                )}
                <input
                    id={inputId}
                    aria-invalid={Boolean(error)}
                    className={`input-field ${Icon ? "!pl-10" : ""} ${error ? "!border-[var(--color-error)]" : ""} ${className}`}
                    {...props}
                />
            </div>
            {hint && !error && <p className="text-xs text-foreground-muted mt-1">{hint}</p>}
            {error && (
                <p role="alert" className="text-xs text-[var(--color-error)] mt-1 font-medium">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Textarea({ label, error, id, className = "", ...props }) {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-semibold text-foreground mb-1.5">
                    {label}
                </label>
            )}
            <textarea
                id={inputId}
                aria-invalid={Boolean(error)}
                className={`input-field resize-y ${error ? "!border-[var(--color-error)]" : ""} ${className}`}
                {...props}
            />
            {error && (
                <p role="alert" className="text-xs text-[var(--color-error)] mt-1 font-medium">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Select({ label, error, id, children, className = "", ...props }) {
    const generatedId = useId();
    const selectId = id || generatedId;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={selectId} className="block text-sm font-semibold text-foreground mb-1.5">
                    {label}
                </label>
            )}
            <select
                id={selectId}
                aria-invalid={Boolean(error)}
                className={`input-field cursor-pointer ${error ? "!border-[var(--color-error)]" : ""} ${className}`}
                {...props}
            >
                {children}
            </select>
            {error && (
                <p role="alert" className="text-xs text-[var(--color-error)] mt-1 font-medium">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Checkbox({ label, id, className = "", ...props }) {
    const generatedId = useId();
    const cbId = id || generatedId;

    return (
        <label htmlFor={cbId} className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${className}`}>
            <input
                id={cbId}
                type="checkbox"
                className="w-4 h-4 rounded accent-[var(--color-primary)] cursor-pointer"
                {...props}
            />
            {label && <span className="text-sm text-foreground">{label}</span>}
        </label>
    );
}

export function Radio({ label, id, className = "", ...props }) {
    const generatedId = useId();
    const radioId = id || generatedId;

    return (
        <label htmlFor={radioId} className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${className}`}>
            <input
                id={radioId}
                type="radio"
                className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
                {...props}
            />
            {label && <span className="text-sm text-foreground">{label}</span>}
        </label>
    );
}
