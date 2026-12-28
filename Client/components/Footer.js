"use client";

import Link from "next/link";
import { Upload, LogIn, UserPlus, Search, Compass } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-surface border-t border-border mt-auto transition-colors">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div>
                        <div className="mb-3.5">
                            <BrandLogo href="/" size="sm" />
                        </div>
                        <p className="text-sm text-foreground-muted leading-relaxed">
                            A student-first academic platform for discovering, organizing, and sharing verified study notes.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-semibold text-foreground mb-3.5 text-xs uppercase tracking-wider">Platform</h4>
                        <ul className="space-y-2.5 text-sm text-foreground-muted">
                            <li>
                                <Link href="/explore" className="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                                    Explore Notes
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard" className="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                                    Student Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/upload" className="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                                    Upload Notes
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-foreground mb-3.5 text-xs uppercase tracking-wider">Account</h4>
                        <ul className="space-y-2.5 text-sm text-foreground-muted">
                            <li>
                                <Link href="/login" className="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                                    Sign In
                                </Link>
                            </li>
                            <li>
                                <Link href="/register" className="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                                    Create Account
                                </Link>
                            </li>
                            <li>
                                <Link href="/settings" className="hover:text-primary transition-colors">
                                    Theme & Settings
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-foreground mb-3.5 text-xs uppercase tracking-wider">Quality Standards</h4>
                        <p className="text-sm text-foreground-muted leading-relaxed">
                            PDF uploads only (max 10MB). Every submission is reviewed by moderators before appearing in Explore.
                        </p>
                    </div>
                </div>

                <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <p className="text-xs sm:text-sm text-foreground-muted">
                        © {currentYear} NoteShare. All rights reserved.
                    </p>
                    <p className="text-xs sm:text-sm text-foreground-muted">
                        Built for students, by students.
                    </p>
                </div>
            </div>
        </footer>
    );
}
