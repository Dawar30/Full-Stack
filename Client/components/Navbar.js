"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, LogOut, Plus, Menu, X, BookOpen, LayoutDashboard, ChevronDown, User } from "lucide-react";

export default function Navbar({ onSearch }) {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState(null);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const userMenuRef = useRef(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.removeItem("user");
            }
        }

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 12);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
        router.push("/login");
    };

    const submitSearch = (query) => {
        if (onSearch) {
            onSearch(query);
        } else {
            router.push(query.trim() ? `/?search=${encodeURIComponent(query.trim())}` : "/");
        }
    };

    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            submitSearch(searchQuery);
        }
    };

    const isActive = (path) => pathname === path;

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 bg-background transition-all duration-200 ${
                isScrolled
                    ? "py-3 shadow-[0_6px_16px_#C5CCD6] border-b border-white/50"
                    : "py-4 border-b border-border"
            }`}
        >
            <div className="container max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 lg:gap-4">
                {/* Brand */}
                <Link
                    href="/"
                    className="flex items-center gap-2.5 shrink-0 group"
                >
                    <span className="w-10 h-10 rounded-xl neu-surface-sm flex items-center justify-center text-accent group-hover:scale-[1.03] transition-transform">
                        <BookOpen className="w-5 h-5" />
                    </span>
                    <span className="text-xl font-bold tracking-tight text-foreground">
                        Note<span className="text-accent">Share</span>
                    </span>
                </Link>

                {/* Desktop Search & Nav */}
                <div className="hidden md:flex items-center gap-2.5 lg:gap-4 flex-1 justify-end min-w-0">
                    {/* Inset Search Field */}
                    <div className="relative w-44 lg:w-64 xl:w-72 shrink-0">
                        <Search className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            aria-label="Search notes"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            className="input-field !pl-10 !py-2 !rounded-xl text-sm"
                        />
                    </div>

                    {/* Nav Links */}
                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                                isActive("/")
                                    ? "neu-inset text-accent"
                                    : "text-foreground-muted hover:text-foreground"
                            }`}
                        >
                            Browse
                        </Link>

                        {user?.role === "student" && (
                            <Link
                                href="/upload"
                                className={`px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-all duration-200 ${
                                    isActive("/upload")
                                        ? "neu-inset text-accent"
                                        : "neu-btn !py-2 !px-4 !text-sm"
                                }`}
                            >
                                <Plus className="w-4 h-4" />
                                Upload
                            </Link>
                        )}

                        {user?.role === "admin" && (
                            <Link
                                href="/admin"
                                className={`px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-all duration-200 ${
                                    isActive("/admin")
                                        ? "neu-inset text-accent"
                                        : "neu-btn !py-2 !px-4 !text-sm"
                                }`}
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Dashboard
                            </Link>
                        )}
                    </div>

                    {/* Auth / User Dropdown */}
                    {user ? (
                        <div className="relative" ref={userMenuRef}>
                            <button
                                type="button"
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                aria-expanded={userMenuOpen}
                                aria-haspopup="menu"
                                className="neu-btn !py-2 !px-3.5 !text-sm flex items-center gap-2"
                            >
                                <span className="w-6 h-6 rounded-lg bg-accent/15 text-accent flex items-center justify-center">
                                    <User className="w-3.5 h-3.5" />
                                </span>
                                <span className="max-w-[120px] truncate text-foreground">
                                    {user.name}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-foreground-muted transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`} />
                            </button>

                            {userMenuOpen && (
                                <div
                                    role="menu"
                                    className="neu-modal absolute right-0 mt-2.5 w-52 max-w-[calc(100vw-2rem)] p-2 z-50"
                                >
                                    <div className="px-3 py-2 border-b border-border mb-1.5">
                                        <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                                        <p className="text-xs text-foreground-muted capitalize">{user.role} account</p>
                                    </div>

                                    {user.role === "student" && (
                                        <Link
                                            href="/upload"
                                            onClick={() => setUserMenuOpen(false)}
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground hover:text-accent hover:bg-white/40 transition-colors"
                                            role="menuitem"
                                        >
                                            <Plus className="w-4 h-4" />
                                            Upload Note
                                        </Link>
                                    )}

                                    {user.role === "admin" && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setUserMenuOpen(false)}
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground hover:text-accent hover:bg-white/40 transition-colors"
                                            role="menuitem"
                                        >
                                            <LayoutDashboard className="w-4 h-4" />
                                            Admin Dashboard
                                        </Link>
                                    )}

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] transition-colors text-left mt-0.5 cursor-pointer"
                                        role="menuitem"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                href="/login"
                                className={`neu-btn !py-2 !px-4 !text-sm ${isActive("/login") ? "neu-btn-active" : ""}`}
                            >
                                Log In
                            </Link>
                            <Link
                                href="/register"
                                className="btn-primary !py-2 !px-5 !text-sm"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    type="button"
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={mobileMenuOpen}
                    className="md:hidden neu-icon-btn w-11 h-11 shrink-0"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                >
                    {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden absolute top-full left-0 right-0 bg-background border-t border-border shadow-[0_12px_24px_#C5CCD6] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[calc(100dvh-72px)] overflow-y-auto">
                    <div className="relative">
                        <Search className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            aria-label="Search notes"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    submitSearch(searchQuery);
                                    setMobileMenuOpen(false);
                                }
                            }}
                            className="input-field !pl-10 !py-2.5 text-sm"
                        />
                    </div>

                    <Link
                        href="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${
                            isActive("/") ? "neu-inset text-accent" : "neu-btn justify-start"
                        }`}
                    >
                        Browse Notes
                    </Link>

                    {user ? (
                        <>
                            <div className="flex items-center justify-between px-4 py-3 neu-inset rounded-xl">
                                <div>
                                    <p className="text-sm font-semibold text-foreground">{user.name}</p>
                                    <p className="text-xs text-foreground-muted capitalize">{user.role}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="text-[var(--status-danger)] text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                            {user.role === "student" && (
                                <Link
                                    href="/upload"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="btn-primary text-center"
                                >
                                    <Plus className="w-4 h-4" />
                                    Upload Note
                                </Link>
                            )}
                            {user.role === "admin" && (
                                <Link
                                    href="/admin"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="btn-secondary text-center"
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    Dashboard
                                </Link>
                            )}
                        </>
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            <Link
                                href="/login"
                                onClick={() => setMobileMenuOpen(false)}
                                className="btn-secondary text-center"
                            >
                                Log In
                            </Link>
                            <Link
                                href="/register"
                                onClick={() => setMobileMenuOpen(false)}
                                className="btn-primary text-center"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}
