"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import NoteCard from "@/components/NoteCard";
import { NoteCardSkeleton, EmptyState } from "@/components/ui/Primitives";
import api from "@/lib/axios";
import { UploadCloud, Search, FileText } from "lucide-react";

const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export default function MyNotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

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

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("/note?limit=50");
        const all = res.data.notes || [];
        setNotes(userId ? all.filter((n) => (n.uploadedBy?._id || n.uploadedBy) === userId) : []);
      } catch (err) {
        console.error("Failed to load user notes", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const filtered = notes
    .filter((n) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        n.title?.toLowerCase().includes(q) ||
        n.subject?.toLowerCase().includes(q) ||
        n.university?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sort === "downloads") return (b.downloads || 0) - (a.downloads || 0);
      if (sort === "likes") return (b.likes?.length || 0) - (a.likes?.length || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  return (
    <AppShell
      title="My Notes"
      description="Manage the study materials you have shared with the community."
      breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "My Notes" }]}
      actions={
        <Link href="/upload" className="btn-primary">
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          Upload New Note
        </Link>
      }
    >
      {!user ? (
        <EmptyState
          icon={FileText}
          title="Sign in to view your notes"
          description="Log in with your student account to see your uploaded notes and engagement."
          action={
            <Link href="/login" className="btn-primary">
              Sign In
            </Link>
          }
        />
      ) : (
        <>
          <div className="neu-card p-4 mb-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                aria-label="Filter my notes"
                placeholder="Search your uploaded notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field !pl-10 text-sm"
              />
            </div>
            <select
              aria-label="Sort my notes"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input-field sm:w-48 text-sm cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="downloads">Most Downloaded</option>
              <option value="likes">Most Liked</option>
            </select>
          </div>

          {loading ? (
            <NoteCardSkeleton count={3} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No uploaded notes found"
              description={
                search
                  ? "No notes match your search filter."
                  : "You haven't published any notes yet. Share your first PDF!"
              }
              action={
                <Link href="/upload" className="btn-primary">
                  Upload Note
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((note) => (
                <NoteCard key={note._id} note={note} />
              ))}
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
