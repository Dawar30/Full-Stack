"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Search,
    LogOut,
    Plus,
    Menu,
    Bell,
    Sun,
    Moon,
    Monitor,
    ChevronDown,
    User,
    Settings,
    LayoutDashboard,
    Bookmark,
    FileText,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { useTheme } from "@/components/ThemeProvider";

const subscribeToStorage = (callback) => {
    window.addEventListener("storage", callback);
    return () => window.removeEventListener("storage", callback);
};

const getUserSnapshot = () => localStorage.getItem("user");
const getServerSnapshot = () => null;

export default function Navbar({ onSearch, onToggleSidebar, showSidebarToggle = false }) {
    const router = useRouter();
    const { theme, resolvedTheme, setTheme } = useTheme();
    const rawUser = useSyncExternalStore(subscribeToStorage, getUserSnapshot, getServerSnapshot);

    let user = null;
    if (rawUser) {
        try {
            user = JSON.parse(rawUser);
        } catch {
            user = null;
        }
    }

    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [themeMenuOpen, setThemeMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const userMenuRef = useRef(null);
    const themeMenuRef = useRef(null);
    const notifRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setUserMenuOpen(false);
            if (themeMenuRef.current && !themeMenuRef.current.contains(event.target)) setThemeMenuOpen(false);
            if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setUserMenuOpen(false);
                setThemeMenuOpen(false);
                setNotifOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("storage"));
        setUserMenuOpen(false);
        router.push("/login");
    };

    const submitSearch = (query) => {
        const trimmed = query.trim();
        if (onSearch) {
            onSearch(trimmed);
        } else {
            router.push(trimmed ? `/explore?search=${encodeURIComponent(trimmed)}` : "/explore");
        }
    };

    const ThemeIcon = theme === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;

    return (
        <header className="sticky top-0 z-40 h-[68px] bg-surface/95 backdrop-blur-md border-b border-border transition-colors">
            <div className="h-full max-w-[1440px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
                {/* Left: Sidebar toggle (mobile/tablet) + Brand */}
                <div className="flex items-center gap-2.5 shrink-0">
                    {showSidebarToggle && (
                        <button
                            type="button"
                            onClick={onToggleSidebar}
                            aria-label="Toggle navigation sidebar"
                            className="lg:hidden neu-icon-btn w-10 h-10 shrink-0"
                        >
                            <Menu className="w-5 h-5" aria-hidden="true" />
                        </button>
                    )}
                    <BrandLogo href="/" size="md" />
                </div>

                {/* Center: Global Search (md+) */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        submitSearch(searchQuery);
                    }}
                    className="hidden md:flex flex-1 max-w-md mx-2"
                >
                    <div className="relative w-full">
                        <Search
                            className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            aria-label="Global search notes"
                            placeholder="Search notes, subjects, universities..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input-field !pl-10 !py-2 text-sm"
                        />
                    </div>
                </form>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                    {/* Quick Explore link on landing/desktop */}
                    <Link
                        href="/explore"
                        className="hidden xl:inline-flex px-3 py-2 rounded-[10px] text-sm font-semibold text-foreground-muted hover:text-primary transition-colors"
                    >
                        Explore
                    </Link>

                    {/* Theme Switcher */}
                    <div className="relative" ref={themeMenuRef}>
                        <button
                            type="button"
                            onClick={() => setThemeMenuOpen((prev) => !prev)}
                            aria-label="Change color theme"
                            aria-expanded={themeMenuOpen}
                            aria-haspopup="menu"
                            className="neu-icon-btn w-10 h-10"
                            title={`Theme: ${theme}`}
                        >
                            <ThemeIcon className="w-4 h-4" aria-hidden="true" />
                        </button>

                        {themeMenuOpen && (
                            <div
                                role="menu"
                                aria-label="Theme options"
                                className="neu-modal absolute right-0 mt-2 w-40 max-w-[calc(100vw-2rem)] p-1.5 z-50"
                            >
                                {[
                                    { id: "light", label: "Light", icon: Sun },
                                    { id: "dark", label: "Dark", icon: Moon },
                                    { id: "system", label: "System", icon: Monitor },
                                ].map((opt) => {
                                    const Icon = opt.icon;
                                    const active = theme === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            role="menuitemradio"
                                            aria-checked={active}
                                            onClick={() => {
                                                setTheme(opt.id);
                                                setThemeMenuOpen(false);
                                            }}
                                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                                active
                                                    ? "bg-[var(--color-primary-soft)] text-primary font-semibold"
                                                    : "text-foreground hover:bg-surface-subtle"
                                            }`}
                                        >
                                            <Icon className="w-4 h-4" aria-hidden="true" />
                                            <span>{opt.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Notifications */}
                    <div className="relative" ref={notifRef}>
                        <button
                            type="button"
                            onClick={() => setNotifOpen((prev) => !prev)}
                            aria-label="Notifications"
                            aria-expanded={notifOpen}
                            className="neu-icon-btn w-10 h-10 relative"
                        >
                            <Bell className="w-4 h-4" aria-hidden="true" />
                            <span className="w-2 h-2 rounded-full bg-primary absolute top-2 right-2" aria-hidden="true" />
                        </button>

                        {notifOpen && (
                            <div className="neu-modal absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] p-3.5 z-50">
                                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-border">
                                    <span className="text-sm font-bold text-foreground">Notifications</span>
                                    <span className="badge badge-accent">Live</span>
                                </div>
                                <div className="space-y-2.5 text-xs text-foreground-muted">
                                    <p className="p-2.5 rounded-lg bg-surface-subtle border border-border text-foreground">
                                        Approved study notes are now searchable by subject, semester, and likes.
                                    </p>
                                    {user ? (
                                        <p className="p-2.5 rounded-lg bg-surface-subtle border border-border">
                                            Signed in as <span className="font-semibold text-foreground">{user.name}</span> ({user.role}).
                                        </p>
                                    ) : (
                                        <p className="p-2.5 rounded-lg bg-surface-subtle border border-border">
                                            Sign in to upload PDFs, like notes, and manage your saved library.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User Menu or Auth CTAs */}
                    {user ? (
                        <div className="relative" ref={userMenuRef}>
                            <button
                                type="button"
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                aria-expanded={userMenuOpen}
                                aria-haspopup="menu"
                                className="neu-btn !py-1.5 !px-3 !text-sm min-h-[40px]"
                            >
                                <span className="w-6 h-6 rounded-lg bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                                <span className="hidden sm:inline max-w-[110px] truncate text-foreground">
                                    {user.name}
                                </span>
                                <ChevronDown
                                    className={`w-4 h-4 text-foreground-muted transition-transform duration-180 ${
                                        userMenuOpen ? "rotate-180" : ""
                                    }`}
                                    aria-hidden="true"
                                />
                            </button>

                            {userMenuOpen && (
                                <div
                                    role="menu"
                                    className="neu-modal absolute right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] p-2 z-50"
                                >
                                    <div className="px-3 py-2 border-b border-border mb-1.5">
                                        <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                                        <p className="text-xs text-foreground-muted capitalize">{user.role} account</p>
                                    </div>

                                    <Link
                                        href="/dashboard"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                        role="menuitem"
                                    >
                                        <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                                        Dashboard
                                    </Link>
                                    <Link
                                        href="/my-notes"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                        role="menuitem"
                                    >
                                        <FileText className="w-4 h-4" aria-hidden="true" />
                                        My Notes
                                    </Link>
                                    <Link
                                        href="/saved"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                        role="menuitem"
                                    >
                                        <Bookmark className="w-4 h-4" aria-hidden="true" />
                                        Saved Notes
                                    </Link>
                                    {user.role === "student" && (
                                        <Link
                                            href="/upload"
                                            onClick={() => setUserMenuOpen(false)}
                                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                            role="menuitem"
                                        >
                                            <Plus className="w-4 h-4" aria-hidden="true" />
                                            Upload Note
                                        </Link>
                                    )}
                                    {user.role === "admin" && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setUserMenuOpen(false)}
                                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                            role="menuitem"
                                        >
                                            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                                            Admin Console
                                        </Link>
                                    )}
                                    <Link
                                        href="/profile"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                        role="menuitem"
                                    >
                                        <User className="w-4 h-4" aria-hidden="true" />
                                        Profile
                                    </Link>
                                    <Link
                                        href="/settings"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-surface-subtle hover:text-primary transition-colors"
                                        role="menuitem"
                                    >
                                        <Settings className="w-4 h-4" aria-hidden="true" />
                                        Settings
                                    </Link>

                                    <div className="border-t border-border mt-1.5 pt-1.5">
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--color-error)] hover:bg-[var(--color-error-soft)] transition-colors text-left cursor-pointer"
                                            role="menuitem"
                                        >
                                            <LogOut className="w-4 h-4" aria-hidden="true" />
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link href="/login" className="neu-btn !py-2 !px-3.5 !text-sm min-h-[40px]">
                                Log In
                            </Link>
                            <Link href="/register" className="btn-primary !py-2 !px-4 !text-sm min-h-[40px] hidden sm:inline-flex">
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
