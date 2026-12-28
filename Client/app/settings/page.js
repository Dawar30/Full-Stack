"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import { useTheme } from "@/components/ThemeProvider";
import { Input, Checkbox } from "@/components/ui/FormControls";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { Sun, Moon, Monitor, Lock, Bell, Shield, User } from "lucide-react";

const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const rawUser = useSyncExternalStore(subscribe, () => localStorage.getItem("user"), () => null);
  let user = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      user = null;
    }
  }
  const userId = user?._id || user?.id;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPass, setUpdatingPass] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [approvalAlerts, setApprovalAlerts] = useState(true);
  const [showProfilePublic, setShowProfilePublic] = useState(true);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!userId) {
      toast("Sign in to update your password.", "warning");
      return;
    }
    if (newPassword.length < 6) {
      toast("Password must be at least 6 characters.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast("Passwords do not match.", "error");
      return;
    }

    try {
      setUpdatingPass(true);
      await api.put(`/user/${userId}`, { password: newPassword });
      setNewPassword("");
      setConfirmPassword("");
      toast("Password updated successfully", "success");
    } catch (err) {
      toast(err.response?.data?.message || "Failed to update password", "error");
    } finally {
      setUpdatingPass(false);
    }
  };

  return (
    <AppShell
      title="Settings"
      description="Customize your appearance, security, and notification preferences."
      breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]}
    >
      <div className="max-w-3xl space-y-6">
        {/* Appearance */}
        <section className="neu-card p-6">
          <h2 className="text-section-title text-foreground mb-1">Appearance</h2>
          <p className="text-sm text-foreground-muted mb-5">
            Choose Light, Dark, or match your operating system preference.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: "light", label: "Light Theme", desc: "Clean daylight slate", icon: Sun },
              { id: "dark", label: "Dark Theme", desc: "Low-glare study mode", icon: Moon },
              { id: "system", label: "System Default", desc: "Follow OS setting", icon: Monitor },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTheme(opt.id);
                    toast(`Theme set to ${opt.label}`, "info");
                  }}
                  aria-pressed={active}
                  className={`p-4 rounded-xl text-left transition-all duration-180 cursor-pointer border ${
                    active
                      ? "bg-[var(--color-primary-soft)] border-primary shadow-[var(--shadow-inset)]"
                      : "bg-surface-subtle border-border hover:border-secondary"
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-2 ${active ? "text-primary" : "text-foreground-muted"}`} aria-hidden="true" />
                  <p className={`text-sm font-bold ${active ? "text-primary" : "text-foreground"}`}>{opt.label}</p>
                  <p className="text-xs text-foreground-muted mt-0.5">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Account & Security */}
        <section className="neu-card p-6">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-section-title text-foreground">Account & Security</h2>
          </div>
          <p className="text-sm text-foreground-muted mb-5">
            Update your account password or manage your profile details.
          </p>

          {user ? (
            <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                required
              />
              <Button type="submit" loading={updatingPass}>
                Update Password
              </Button>
            </form>
          ) : (
            <div className="p-4 rounded-xl bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-foreground-muted inline-flex items-center gap-2">
                <User className="w-4 h-4" aria-hidden="true" />
                Sign in to manage account security.
              </span>
              <Link href="/login" className="btn-primary !py-2 !px-4 !text-xs">
                Sign In
              </Link>
            </div>
          )}
        </section>

        {/* Notifications & Privacy */}
        <section className="neu-card p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Bell className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-section-title text-foreground">Notifications & Privacy</h2>
            </div>
            <p className="text-sm text-foreground-muted">
              Control in-app alerts and how your author attribution is displayed.
            </p>
          </div>

          <div className="space-y-3">
            <Checkbox
              label="Notify me when uploaded notes are approved"
              checked={approvalAlerts}
              onChange={(e) => setApprovalAlerts(e.target.checked)}
            />
            <div>
              <Checkbox
                label="Show activity notifications in navbar"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
              />
            </div>
            <div>
              <Checkbox
                label="Display my name as author on approved study notes"
                checked={showProfilePublic}
                onChange={(e) => setShowProfilePublic(e.target.checked)}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-border flex items-center gap-2 text-xs text-foreground-muted">
            <Shield className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Your password is always hashed with bcrypt and never stored in plain text.</span>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
