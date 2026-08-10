"use client";

import Link from "next/link";
import { Github, Twitter, Linkedin, Mail, Heart } from "lucide-react";

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-background-light border-t border-border mt-20">
            <div className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand Section */}
                    <div className="col-span-1 md:col-span-1">
                        <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-gradient-purple mb-4">
                            NoteShare
                        </h3>
                        <p className="text-sm text-foreground-muted mb-4">
                            Share knowledge. Ace exams. Join thousands of students helping each other succeed.
                        </p>
                        <div className="flex gap-3">
                            <a href="#" className="p-2 rounded-lg hover:bg-background transition-colors text-foreground-muted hover:text-primary-blue">
                                <Github className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 rounded-lg hover:bg-background transition-colors text-foreground-muted hover:text-primary-blue">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 rounded-lg hover:bg-background transition-colors text-foreground-muted hover:text-primary-blue">
                                <Linkedin className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 rounded-lg hover:bg-background transition-colors text-foreground-muted hover:text-primary-blue">
                                <Mail className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-semibold text-foreground mb-4">Company</h4>
                        <ul className="space-y-2 text-sm text-foreground-muted">
                            <li>
                                <Link href="/about" className="hover:text-primary-blue transition-colors">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/mission" className="hover:text-primary-blue transition-colors">
                                    Our Mission
                                </Link>
                            </li>
                            <li>
                                <Link href="/careers" className="hover:text-primary-blue transition-colors">
                                    Careers
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-primary-blue transition-colors">
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h4 className="font-semibold text-foreground mb-4">Resources</h4>
                        <ul className="space-y-2 text-sm text-foreground-muted">
                            <li>
                                <Link href="/help" className="hover:text-primary-blue transition-colors">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link href="/guidelines" className="hover:text-primary-blue transition-colors">
                                    Upload Guidelines
                                </Link>
                            </li>
                            <li>
                                <Link href="/blog" className="hover:text-primary-blue transition-colors">
                                    Blog
                                </Link>
                            </li>
                            <li>
                                <Link href="/faq" className="hover:text-primary-blue transition-colors">
                                    FAQ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="font-semibold text-foreground mb-4">Legal</h4>
                        <ul className="space-y-2 text-sm text-foreground-muted">
                            <li>
                                <Link href="/privacy" className="hover:text-primary-blue transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="hover:text-primary-blue transition-colors">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link href="/cookies" className="hover:text-primary-blue transition-colors">
                                    Cookie Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/copyright" className="hover:text-primary-blue transition-colors">
                                    Copyright
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-foreground-muted">
                        © {currentYear} NoteShare. All rights reserved.
                    </p>
                    <p className="text-sm text-foreground-muted flex items-center gap-1">
                        Made with <Heart className="w-4 h-4 text-red-500 fill-current" /> for students
                    </p>
                </div>
            </div>
        </footer>
    );
}
