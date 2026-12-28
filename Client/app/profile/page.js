"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import NoteCard from "@/components/NoteCard";
import { EmptyState } from "@/components/ui/Primitives";
import { Input } from "@/components/ui/FormControls";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { User, Mail, FileText, Download, Heart, Save } from "lucide-react";

const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export default function ProfilePage() {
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

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [saving, setSaving] = useState(false);
  const [myNotes, setMyNotes] = useState([]);

  useEffect(() => {
    if (!rawUser) return;
    try {
      const parsed = JSON.parse(rawUser);
      setName(parsed?.name || "");
      setEmail(parsed?.email || "");
    } catch {
      // ignore invalid JSON
    }
  }, [rawUser]);

  useEffect(() => {
    if (!userId) return;
    api
      .get("/note?limit=50")
      .then((res) => {
        const all = res.data.notes || [];
        setMyNotes(all.filter((n) => (n.uploadedBy?._id || n.uploadedBy) === userId));
      })
      .catch(() => {});
  }, [userId]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!userId) return;
    try {
      setSaving(true);
      const res = await api.put(`/user/${userId}`, { name, email });
      const updated = res.data.user;
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: updated._id,
          name: updated.name,
          email: updated.email,
          role: updated.role,
        })
      );
      window.dispatchEvent(new Event("storage"));
      toast("Profile updated successfully", "success");
    } catch (err) {
      toast(err.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const totalDownloads = myNotes.reduce((sum, n) => sum + (n.downloads || 0), 0);
  const totalLikes = myNotes.reduce((sum, n) => sum + (n.likes?.length || 0), 0);

  return (
    <AppShell
      title="Profile"
      description="Manage your academic profile and view your shared contributions."
      breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Profile" }]}
    >
      {!user ? (
        <EmptyState
          icon={User}
          title="Sign in to view your profile"
          description="Log in to manage your student profile and view contribution statistics."
          action={
            <Link href="/login" className="btn-primary">
              Sign In
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {/* Profile Header + Stats */}
          <div className="neu-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl neu-inset flex items-center justify-center text-primary text-2xl font-bold shrink-0">
                {(user.name || "S").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-foreground truncate">{user.name}</h2>
                  <span className="badge badge-accent capitalize">{user.role}</span>
                </div>
                <p className="text-sm text-foreground-muted break-anywhere mt-0.5">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-5">
              <div className="p-3 rounded-xl bg-surface-subtle border border-border text-center">
                <FileText className="w-4 h-4 text-primary mx-auto mb-1" aria-hidden="true" />
                <p className="text-lg font-bold text-foreground">{myNotes.length}</p>
                <p className="text-[11px] text-foreground-muted">Notes</p>
              </div>
              <div className="p-3 rounded-xl bg-surface-subtle border border-border text-center">
                <Download className="w-4 h-4 text-primary mx-auto mb-1" aria-hidden="true" />
                <p className="text-lg font-bold text-foreground">{totalDownloads}</p>
                <p className="text-[11px] text-foreground-muted">Downloads</p>
              </div>
              <div className="p-3 rounded-xl bg-surface-subtle border border-border text-center">
                <Heart className="w-4 h-4 text-primary mx-auto mb-1" aria-hidden="true" />
                <p className="text-lg font-bold text-foreground">{totalLikes}</p>
                <p className="text-[11px] text-foreground-muted">Likes</p>
              </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          <div className="neu-card p-6 sm:p-8 max-w-2xl">
            <h2 className="text-section-title text-foreground mb-5">Edit Profile Details</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Full Name"
                icon={User}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" loading={saving}>
                <Save className="w-4 h-4" aria-hidden="true" />
                Save Changes
              </Button>
            </form>
          </div>

          {/* Uploaded Notes */}
          {myNotes.length > 0 && (
            <section>
              <h2 className="text-section-title text-foreground mb-4">Your Published Notes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myNotes.map((note) => (
                  <NoteCard key={note._id} note={note} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
