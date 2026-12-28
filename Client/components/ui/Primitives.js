"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, FileText, X } from "lucide-react";

export function Card({ children, interactive = false, className = "", ...props }) {
    return (
        <div
            className={`neu-card ${interactive ? "neu-card-interactive" : ""} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

export function Badge({ children, variant = "default", className = "" }) {
    const variants = {
        default: "badge",
        accent: "badge badge-accent",
        success: "badge badge-success",
        error: "badge badge-error",
        warning: "badge badge-warning",
    };
    return <span className={`${variants[variant] || variants.default} ${className}`}>{children}</span>;
}

export function Tabs({ tabs, activeTab, onChange, className = "" }) {
    return (
        <div
            role="tablist"
            className={`inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl neu-inset ${className}`}
        >
            {tabs.map((tab) => {
                const active = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                    <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => onChange(tab.id)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-180 cursor-pointer ${
                            active
                                ? "bg-surface text-primary shadow-[var(--shadow-raised-sm)]"
                                : "text-foreground-muted hover:text-foreground"
                        }`}
                    >
                        {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        <span>{tab.label}</span>
                    </button>
                );
            })}
        </div>
    );
}

export function Pagination({ page, totalPages, onPageChange }) {
    if (!totalPages || totalPages <= 1) return null;

    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-8">
            <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label="Previous page"
                className="neu-btn !py-2 !px-3 !text-sm min-h-[40px]"
            >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Previous</span>
            </button>

            <span className="px-4 py-2 rounded-lg neu-inset text-xs sm:text-sm font-semibold text-foreground">
                Page {page} of {totalPages}
            </span>

            <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label="Next page"
                className="neu-btn !py-2 !px-3 !text-sm min-h-[40px]"
            >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
        </nav>
    );
}

export function EmptyState({ icon: Icon = FileText, title, description, action }) {
    return (
        <div className="neu-card p-10 sm:p-12 text-center max-w-lg mx-auto">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl neu-inset mb-4 text-foreground-muted">
                <Icon className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-1.5">{title}</h3>
            {description && <p className="text-sm text-foreground-muted mb-5 leading-relaxed">{description}</p>}
            {action}
        </div>
    );
}

export function ErrorState({ title = "Something went wrong", message, onRetry }) {
    return (
        <div role="alert" className="neu-card p-8 text-center max-w-lg mx-auto border-[var(--color-error)]/40">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--color-error-soft)] text-[var(--color-error)] mb-3">
                <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-foreground mb-1">{title}</h3>
            {message && <p className="text-sm text-foreground-muted mb-4">{message}</p>}
            {onRetry && (
                <button type="button" onClick={onRetry} className="btn-secondary !py-2 !px-4 !text-sm">
                    Try Again
                </button>
            )}
        </div>
    );
}

export function NoteCardSkeleton({ count = 3 }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading notes" aria-busy="true">
            {Array.from({ length: count }).map((_, idx) => (
                <div key={idx} className="neu-card p-6 space-y-4 animate-pulse">
                    <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl neu-inset shrink-0" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 w-24 rounded-md bg-border" />
                            <div className="h-5 w-3/4 rounded-md bg-border" />
                        </div>
                    </div>
                    <div className="h-4 w-full rounded-md bg-border" />
                    <div className="h-4 w-2/3 rounded-md bg-border" />
                    <div className="pt-4 border-t border-border flex justify-between items-center">
                        <div className="h-8 w-20 rounded-lg bg-border" />
                        <div className="h-9 w-24 rounded-xl bg-border" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }) {
    const closeRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        closeRef.current?.focus();
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-[80] neu-overlay flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className={`neu-modal w-full ${maxWidth} max-h-[90dvh] overflow-y-auto p-6`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="text-lg font-bold text-foreground">{title}</h2>
                    <button
                        ref={closeRef}
                        type="button"
                        aria-label="Close modal"
                        onClick={onClose}
                        className="neu-icon-btn w-9 h-9 shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = "Confirm", danger = true }) {
    const cancelRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        cancelRef.current?.focus();
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="fixed inset-0 z-[80] neu-overlay flex items-center justify-center p-4"
        >
            <div className="neu-modal w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 sm:p-7">
                <h3 id="confirm-dialog-title" className="text-lg font-bold text-foreground mb-2">
                    {title}
                </h3>
                <p className="text-sm text-foreground-muted mb-6 leading-relaxed">{message}</p>
                <div className="flex justify-end gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onClose}
                        className="btn-secondary !py-2 !px-4 !text-sm"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={async () => {
                            await onConfirm();
                            onClose();
                        }}
                        className={`btn-primary !py-2 !px-4 !text-sm ${
                            danger ? "!bg-[var(--color-error)] !text-white" : ""
                        }`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
