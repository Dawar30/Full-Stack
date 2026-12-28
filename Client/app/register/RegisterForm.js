"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ArrowRight, User, Mail, Lock, Shield } from "lucide-react";
import api from "@/lib/axios";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAdminSignup, setIsAdminSignup] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  useEffect(() => {
    const adminParam = searchParams.get("admin");
    setIsAdminSignup(adminParam === "true");
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = isAdminSignup ? "/auth/register?admin=true" : "/auth/register";
      const res = await api.post(url, formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      router.push("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md neu-card p-6 sm:p-9">
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
          Create Account
        </h1>
        <p className="text-sm text-foreground-muted">
          Join the community of students sharing notes
        </p>
        {isAdminSignup && (
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl neu-inset text-accent text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Admin Account Creation
          </div>
        )}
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
          <label htmlFor="reg-name" className="block text-sm font-semibold mb-2 text-foreground">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-name"
              type="text"
              name="name"
              required
              className="input-field !pl-10"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-semibold mb-2 text-foreground">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-email"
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
          <label htmlFor="reg-password" className="block text-sm font-semibold mb-2 text-foreground">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-password"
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
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-foreground-muted text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:text-accent-hover font-semibold transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
