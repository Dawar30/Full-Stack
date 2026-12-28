"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, Lock } from "lucide-react";
import api from "@/lib/axios";
import BrandLogo from "@/components/BrandLogo";
import { Input } from "@/components/ui/FormControls";
import Button from "@/components/ui/Button";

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
            window.dispatchEvent(new Event("storage"));

            if (res.data.user.role === "admin") {
                router.push("/admin");
            } else {
                router.push("/dashboard");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main id="main-content" className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
            <div className="mb-8">
                <BrandLogo href="/" size="lg" />
            </div>

            <div className="w-full max-w-md neu-card p-6 sm:p-9">
                <div className="text-center mb-7">
                    <h1 className="text-page-title text-foreground mb-1.5">Welcome Back</h1>
                    <p className="text-sm text-foreground-muted">
                        Sign in to access your study workspace and saved notes
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mb-5 p-3.5 rounded-xl bg-[var(--color-error-soft)] border border-[var(--color-error)]/30 text-[var(--color-error)] text-sm text-center font-medium break-anywhere"
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        id="login-email"
                        label="Email Address"
                        type="email"
                        name="email"
                        icon={Mail}
                        required
                        placeholder="student@university.edu"
                        value={formData.email}
                        onChange={handleChange}
                    />

                    <Input
                        id="login-password"
                        label="Password"
                        type="password"
                        name="password"
                        icon={Lock}
                        required
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                    />

                    <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                </form>

                <p className="mt-7 text-center text-foreground-muted text-sm">
                    Don&apos;t have an account?{" "}
                    <Link href="/register" className="text-primary hover:underline font-semibold">
                        Register now
                    </Link>
                </p>
            </div>
        </main>
    );
}
