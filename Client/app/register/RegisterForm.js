"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, ArrowRight } from "lucide-react";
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md p-8 glass rounded-2xl shadow-2xl z-10 mx-4"
    >
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-gradient-purple mb-2">
          Create Account
        </h1>
        <p className="text-foreground-muted">Join the community of students</p>
        {isAdminSignup && (
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-orange/10 border border-gradient-orange/30 rounded-full text-gradient-orange text-xs font-semibold">
            <span className="w-2 h-2 bg-gradient-orange rounded-full animate-pulse"></span>
            Admin Account Creation
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm text-center">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font medium mb-2 text-foreground/80">Full Name</label>
          <input type="text" name="name" required className="input-field" placeholder="John Doe" value={formData.name} onChange={handleChange} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground/80">Email Address</label>
          <input type="email" name="email" required className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50" placeholder="student@university.edu" value={formData.email} onChange={handleChange} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground/80">Password</label>
          <input type="password" name="password" required className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50" placeholder="••••••••" value={formData.password} onChange={handleChange} />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Create Account</span> <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>

      <p className="mt-8 text-center text-foreground-muted text-sm">
        Already have an account? {" "}
        <Link href="/login" className="text-primary-blue hover:text-gradient-purple font-semibold transition-colors">Sign in</Link>
      </p>
    </motion.div>
  );
}