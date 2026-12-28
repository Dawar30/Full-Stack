"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Compass,
    FileText,
    UploadCloud,
    Bookmark,
    User,
    Settings,
    Shield,
    PanelLeftClose,
    PanelLeftOpen,
    X,
    ChevronRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const subscribe = (cb) => {
    window.addEventListener("storage", cb);
    return () => window.removeEventListener("storage", cb);
};

export default function AppShell({
    children,
    title,
    description,
    breadcrumbs,
    actions,
    onSearch,
    showSidebar = true,
}) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

    const rawUser = useSyncExternalStore(subscribe, () => localStorage.getItem("user"), () => null);
    let user = null;
    if (rawUser) {
        try {
            user = JSON.parse(rawUser);
        } catch {
            user = null;
        }
    }

    const navItems = [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/explore", label: "Explore Notes", icon: Compass },
        { href: "/my-notes", label: "My Notes", icon: FileText },
        { href: "/upload", label: "Upload Notes", icon: UploadCloud },
        { href: "/saved", label: "Saved Notes", icon: Bookmark },
        { href: "/profile", label: "Profile", icon: User },
        { href: "/settings", label: "Settings", icon: Settings },
    ];

    if (user?.role === "admin") {
        navItems.push({ href: "/admin", label: "Admin Console", icon: Shield });
    }

    const renderNavList = (isMobile = false) => (
        <nav aria-label="Workspace navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href === "/explore" && pathname.startsWith("/notes/"));
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => isMobile && setMobileDrawerOpen(false)}
                        aria-current={active ? "page" : undefined}
                        title={collapsed && !isMobile ? item.label : undefined}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-semibold transition-all duration-180 min-h-[42px] ${
                            active
                                ? "bg-[var(--color-primary-soft)] text-primary shadow-[var(--shadow-inset)] border border-[var(--color-primary)]/25"
                                : "text-foreground-muted hover:text-foreground hover:bg-surface-subtle border border-transparent"
                        } ${collapsed && !isMobile ? "justify-center px-2" : ""}`}
                    >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </Link>
                );
            })}
        </nav>
    );

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Navbar
                onSearch={onSearch}
                showSidebarToggle={showSidebar}
                onToggleSidebar={() => setMobileDrawerOpen((prev) => !prev)}
            />

            <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
                {/* Desktop Left Sidebar */}
                {showSidebar && (
                    <aside
                        className={`hidden lg:flex flex-col justify-between shrink-0 border-r border-border bg-surface/60 transition-all duration-180 sticky top-[68px] h-[calc(100vh-68px)] p-3 ${
                            collapsed ? "w-[74px]" : "w-[250px]"
                        }`}
                    >
                        <div className="space-y-3 overflow-y-auto">
                            {renderNavList(false)}
                        </div>

                        <button
                            type="button"
                            onClick={() => setCollapsed((prev) => !prev)}
                            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                            className="neu-btn !py-2 !px-3 !text-xs w-full mt-4"
                        >
                            {collapsed ? (
                                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                            ) : (
                                <>
                                    <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
                                    <span>Collapse</span>
                                </>
                            )}
                        </button>
                    </aside>
                )}

                {/* Mobile / Tablet Sidebar Drawer */}
                {showSidebar && mobileDrawerOpen && (
                    <div
                        className="lg:hidden fixed inset-0 z-50 neu-overlay flex"
                        onClick={() => setMobileDrawerOpen(false)}
                    >
                        <aside
                            aria-label="Mobile navigation drawer"
                            className="w-[260px] max-w-[82vw] h-full bg-surface border-r border-border p-4 flex flex-col justify-between shadow-[var(--shadow-raised-lg)] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div>
                                <div className="flex items-center justify-between pb-3 mb-3 border-b border-border">
                                    <span className="text-sm font-bold text-foreground">Workspace</span>
                                    <button
                                        type="button"
                                        aria-label="Close navigation drawer"
                                        onClick={() => setMobileDrawerOpen(false)}
                                        className="neu-icon-btn w-9 h-9"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                                {renderNavList(true)}
                            </div>
                        </aside>
                    </div>
                )}

                {/* Main Content */}
                <main id="main-content" className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                    {(breadcrumbs || title || actions) && (
                        <div className="mb-6 sm:mb-8">
                            {breadcrumbs && breadcrumbs.length > 0 && (
                                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-foreground-muted mb-2">
                                    {breadcrumbs.map((crumb, idx) => (
                                        <span key={idx} className="inline-flex items-center gap-1.5">
                                            {idx > 0 && <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />}
                                            {crumb.href ? (
                                                <Link href={crumb.href} className="hover:text-primary transition-colors">
                                                    {crumb.label}
                                                </Link>
                                            ) : (
                                                <span className="text-foreground font-medium">{crumb.label}</span>
                                            )}
                                        </span>
                                    ))}
                                </nav>
                            )}

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    {title && <h1 className="text-page-title text-foreground">{title}</h1>}
                                    {description && (
                                        <p className="text-sm sm:text-base text-foreground-muted mt-1">{description}</p>
                                    )}
                                </div>
                                {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
                            </div>
                        </div>
                    )}

                    {children}
                </main>
            </div>

            <Footer />
        </div>
    );
}
