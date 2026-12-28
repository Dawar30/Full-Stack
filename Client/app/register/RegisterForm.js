"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, User, Mail, Lock } from "lucide-react";
import api from "@/lib/axios";
import { Input } from "@/components/ui/FormControls";
import Button from "@/components/ui/Button";

export default function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/register", formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.dispatchEvent(new Event("storage"));
      router.push("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md neu-card p-6 sm:p-9">
      <div className="text-center mb-7">
        <h1 className="text-page-title text-foreground mb-1.5">Create Account</h1>
        <p className="text-sm text-foreground-muted">
          Join thousands of students sharing verified study notes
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
          id="reg-name"
          label="Full Name"
          type="text"
          name="name"
          icon={User}
          required
          placeholder="John Doe"
          value={formData.name}
          onChange={handleChange}
        />

        <Input
          id="reg-email"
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
          id="reg-password"
          label="Password"
          type="password"
          name="password"
          icon={Lock}
          required
          placeholder="At least 6 characters"
          value={formData.password}
          onChange={handleChange}
        />

        <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
          <span>Create Account</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </form>

      <p className="mt-7 text-center text-foreground-muted text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline font-semibold">
          Sign in
        </Link>
      </p>
    </div>
  );
}
