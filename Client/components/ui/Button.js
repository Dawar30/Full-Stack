"use client";

import { Loader2 } from "lucide-react";

export default function Button({
    children,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    className = "",
    type = "button",
    ...props
}) {
    const variantClasses = {
        primary: "btn-primary",
        secondary: "btn-secondary",
        ghost:
            "bg-transparent text-foreground-muted hover:text-foreground hover:bg-surface-subtle border border-transparent rounded-[10px] font-semibold inline-flex items-center justify-center gap-2 transition-all duration-180 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed",
        danger:
            "bg-[var(--color-error)] text-white hover:opacity-90 rounded-[10px] font-semibold inline-flex items-center justify-center gap-2 transition-all duration-180 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed",
    };

    const sizeClasses = {
        sm: "!py-1.5 !px-3.5 !text-xs min-h-[36px]",
        md: "!py-2.5 !px-5 !text-sm min-h-[42px]",
        lg: "!py-3 !px-6 !text-base min-h-[46px]",
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`${variantClasses[variant] || variantClasses.primary} ${sizeClasses[size] || sizeClasses.md} ${className}`}
            {...props}
        >
            {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
            {children}
        </button>
    );
}
