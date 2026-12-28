"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, BookOpen, Mail, Lock } from "lucide-react";
import api from "@/lib/axios";

export default function Login() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await api.post("/auth/login", formData);
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data.user));

            if (res.data.user.role === "admin") {
                router.push("/admin");
            } else {
                router.push("/");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
            <Link href="/" className="flex items-center gap-2.5 mb-8 group">
                <span className="w-10 h-10 rounded-xl neu-surface-sm flex items-center justify-center text-accent group-hover:scale-[1.03] transition-transform">
                    <BookOpen className="w-5 h-5" />
                </span>
                <span className="text-xl font-bold tracking-tight text-foreground">
                    Note<span className="text-accent">Share</span>
                </span>
            </Link>

            <div className="w-full max-w-md neu-card p-6 sm:p-9">
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                        Welcome Back
                    </h1>
                    <p className="text-sm text-foreground-muted">
                        Sign in to continue sharing and downloading notes
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mb-6 p-3.5 rounded-xl neu-inset text-[var(--status-danger)] text-sm text-center font-medium break-anywhere"
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="login-email" className="block text-sm font-semibold mb-2 text-foreground">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                required
                                className="input-field !pl-10"
                                placeholder="student@university.edu"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="login-password" className="block text-sm font-semibold mb-2 text-foreground">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                id="login-password"
                                type="password"
                                name="password"
                                required
                                className="input-field !pl-10"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full !py-3 min-h-[44px] mt-2"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Sign In
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-7 text-center text-foreground-muted text-sm">
                    Don&apos;t have an account?{" "}
                    <Link href="/register" className="text-accent hover:text-accent-hover font-semibold transition-colors">
                        Register now
                    </Link>
                </p>
            </div>
        </div>
    );
}
