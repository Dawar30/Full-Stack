"use client";

import Link from "next/link";
import { Github, Twitter, Linkedin, Mail, BookOpen } from "lucide-react";

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-background border-t border-border mt-16">
            <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Brand Section */}
                    <div>
                        <div className="flex items-center gap-2.5 mb-4">
                            <span className="w-9 h-9 rounded-xl neu-surface-sm flex items-center justify-center text-accent">
                                <BookOpen className="w-4 h-4" />
                            </span>
                            <h3 className="text-xl font-bold text-foreground">
                                Note<span className="text-accent">Share</span>
                            </h3>
                        </div>
                        <p className="text-sm text-foreground-muted leading-relaxed mb-5">
                            Share knowledge and ace your exams. A calm, collaborative space for students to exchange verified study notes.
                        </p>
                        <div className="flex gap-3">
                            <a href="#" aria-label="GitHub" className="neu-icon-btn w-10 h-10">
                                <Github className="w-4 h-4" />
                            </a>
                            <a href="#" aria-label="Twitter" className="neu-icon-btn w-10 h-10">
                                <Twitter className="w-4 h-4" />
                            </a>
                            <a href="#" aria-label="LinkedIn" className="neu-icon-btn w-10 h-10">
                                <Linkedin className="w-4 h-4" />
                            </a>
                            <a href="#" aria-label="Email" className="neu-icon-btn w-10 h-10">
                                <Mail className="w-4 h-4" />
                            </a>
                        </div>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">Company</h4>
                        <ul className="space-y-2.5 text-sm text-foreground-muted">
                            <li>
                                <Link href="/about" className="hover:text-accent transition-colors">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/mission" className="hover:text-accent transition-colors">
                                    Our Mission
                                </Link>
                            </li>
                            <li>
                                <Link href="/careers" className="hover:text-accent transition-colors">
                                    Careers
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-accent transition-colors">
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">Resources</h4>
                        <ul className="space-y-2.5 text-sm text-foreground-muted">
                            <li>
                                <Link href="/help" className="hover:text-accent transition-colors">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link href="/guidelines" className="hover:text-accent transition-colors">
                                    Upload Guidelines
                                </Link>
                            </li>
                            <li>
                                <Link href="/blog" className="hover:text-accent transition-colors">
                                    Blog
                                </Link>
                            </li>
                            <li>
                                <Link href="/faq" className="hover:text-accent transition-colors">
                                    FAQ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">Legal</h4>
                        <ul className="space-y-2.5 text-sm text-foreground-muted">
                            <li>
                                <Link href="/privacy" className="hover:text-accent transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="hover:text-accent transition-colors">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link href="/cookies" className="hover:text-accent transition-colors">
                                    Cookie Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/copyright" className="hover:text-accent transition-colors">
                                    Copyright
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <p className="text-sm text-foreground-muted">
                        © {currentYear} NoteShare. All rights reserved.
                    </p>
                    <p className="text-sm text-foreground-muted">
                        Built for students, by students.
                    </p>
                </div>
            </div>
        </footer>
    );
}
