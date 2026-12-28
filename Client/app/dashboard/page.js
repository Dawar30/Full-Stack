"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import NoteCard from "@/components/NoteCard";
import { NoteCardSkeleton, EmptyState } from "@/components/ui/Primitives";
import api from "@/lib/axios";
import { UploadCloud, FileText, Download, Heart, Compass, Bookmark } from "lucide-react";

const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export default function DashboardPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const rawUser = useSyncExternalStore(subscribe, () => localStorage.getItem("user"), () => null);
  let user = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      user = null;
    }
  }

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("/note?limit=20");
        setNotes(res.data.notes || []);
      } catch (err) {
        console.error("Dashboard load error", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const userId = user?._id || user?.id;
  const myNotes = userId ? notes.filter((n) => (n.uploadedBy?._id || n.uploadedBy) === userId) : [];
  const totalDownloads = myNotes.reduce((sum, n) => sum + (n.downloads || 0), 0);
  const totalLikes = myNotes.reduce((sum, n) => sum + (n.likes?.length || 0), 0);

  return (
    <AppShell
      title={user ? `Welcome back, ${user.name}` : "Student Dashboard"}
      description="Track your study contributions, downloads, and recommended notes."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Dashboard" }]}
      actions={
        <Link href="/upload" className="btn-primary">
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          Upload Note
        </Link>
      }
    >
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
        <div className="neu-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">My Uploads</p>
            <p className="text-2xl font-bold text-foreground mt-0.5">{myNotes.length}</p>
          </div>
        </div>

        <div className="neu-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
            <Download className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">My Downloads</p>
            <p className="text-2xl font-bold text-foreground mt-0.5">{totalDownloads}</p>
          </div>
        </div>

        <div className="neu-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
            <Heart className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">Likes Received</p>
            <p className="text-2xl font-bold text-foreground mt-0.5">{totalLikes}</p>
          </div>
        </div>

        <div className="neu-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">Library Total</p>
            <p className="text-2xl font-bold text-foreground mt-0.5">{notes.length}</p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link href="/explore" className="neu-card neu-card-interactive p-5 flex items-center justify-between">
          <div>
            <h2 className="text-card-title text-foreground">Explore Library</h2>
            <p className="text-xs text-foreground-muted mt-0.5">Browse approved study guides</p>
          </div>
          <Compass className="w-5 h-5 text-primary" aria-hidden="true" />
        </Link>
        <Link href="/saved" className="neu-card neu-card-interactive p-5 flex items-center justify-between">
          <div>
            <h2 className="text-card-title text-foreground">Saved Notes</h2>
            <p className="text-xs text-foreground-muted mt-0.5">Access your bookmarked PDFs</p>
          </div>
          <Bookmark className="w-5 h-5 text-primary" aria-hidden="true" />
        </Link>
        <Link href="/my-notes" className="neu-card neu-card-interactive p-5 flex items-center justify-between">
          <div>
            <h2 className="text-card-title text-foreground">My Notes</h2>
            <p className="text-xs text-foreground-muted mt-0.5">Review your shared uploads</p>
          </div>
          <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
        </Link>
      </div>

      {/* Recommended / Recent Notes */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-section-title text-foreground">Recommended Study Notes</h2>
          <Link href="/explore" className="text-sm font-semibold text-primary hover:underline">
            Explore all
          </Link>
        </div>

        {loading ? (
          <NoteCardSkeleton count={3} />
        ) : notes.length === 0 ? (
          <EmptyState
            title="No notes available"
            description="Upload a PDF to start building the study library."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.slice(0, 6).map((note) => (
              <NoteCard key={note._id} note={note} />
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
