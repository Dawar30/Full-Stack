"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, LogOut, User, Plus, Menu, X } from "lucide-react";

export default function Navbar({ onSearch }) {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        // Check auth state
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        // Scroll handler for shadow effect
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        router.push("/login");
    };

    const handleSearch = (e) => {
        if (e.key === "Enter" && onSearch) {
            onSearch(searchQuery);
        }
    };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
                    ? "bg-white/95 backdrop-blur-md shadow-md py-3"
                    : "bg-white/80 backdrop-blur-sm py-4"
                }`}
        >
            <div className="container mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link
                    href="/"
                    className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-gradient-purple hover:opacity-80 transition-opacity"
                >
                    NoteShare
                </Link>

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center gap-6">
                    <div className="relative group">
                        <Search className="w-5 h-5 text-foreground-muted absolute left-4 top-1/2 -translate-y-1/2 group-hover:text-primary-blue transition-colors" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                            className="pl-12 pr-4 py-2.5 rounded-full bg-background-light border border-transparent focus:border-primary-blue focus:bg-white outline-none transition-all w-72 text-sm"
                        />
                    </div>

                    {user ? (
                        <>
                            {user.role === "student" && (
                                <Link href="/upload">
                                    <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-purple/10 text-gradient-purple hover:bg-gradient-purple/20 transition-all font-semibold text-sm">
                                        <Plus className="w-4 h-4" /> Upload
                                    </button>
                                </Link>
                            )}
                            {user.role === "admin" && (
                                <Link href="/admin">
                                    <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-orange/10 text-gradient-orange hover:bg-gradient-orange/20 transition-all font-semibold text-sm">
                                        Dashboard
                                    </button>
                                </Link>
                            )}

                            <div className="flex items-center gap-4 pl-4 border-l border-border">
                                <span className="text-sm font-semibold text-foreground">{user.name}</span>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-full hover:bg-red-50 text-foreground-muted hover:text-red-500 transition-colors"
                                    title="Logout"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link
                                href="/login"
                                className="text-foreground-muted hover:text-foreground transition-colors font-semibold text-sm"
                            >
                                Log In
                            </Link>
                            <Link
                                href="/register"
                                className="px-6 py-2.5 rounded-full btn-primary text-sm"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden p-2 text-foreground hover:text-primary-blue transition-colors"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-border p-6 flex flex-col gap-4 shadow-xl"
                >
                    {/* Mobile Search */}
                    <div className="relative">
                        <Search className="w-5 h-5 text-foreground-muted absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            className="w-full pl-12 pr-4 py-2.5 rounded-full bg-background-light border border-transparent focus:border-primary-blue outline-none transition-all text-sm"
                        />
                    </div>

                    {user ? (
                        <>
                            <div className="flex items-center justify-between pb-4 border-b border-border">
                                <span className="font-semibold">{user.name}</span>
                                <button onClick={handleLogout} className="text-red-500 text-sm font-semibold">
                                    Logout
                                </button>
                            </div>
                            {user.role === "student" && (
                                <Link href="/upload" className="btn-primary text-center">
                                    Upload Note
                                </Link>
                            )}
                            {user.role === "admin" && (
                                <Link href="/admin" className="btn-secondary text-center">
                                    Dashboard
                                </Link>
                            )}
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="btn-secondary text-center">
                                Log In
                            </Link>
                            <Link href="/register" className="btn-primary text-center">
                                Sign Up
                            </Link>
                        </>
                    )}
                </motion.div>
            )}
        </motion.nav>
    );
}
