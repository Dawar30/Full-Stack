"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import NoteCard from "@/components/NoteCard";
import { EmptyState } from "@/components/ui/Primitives";
import { Bookmark, Search, Compass, Trash2 } from "lucide-react";

const subscribe = (cb) => {
  window.addEventListener("noteshare-saved-change", cb);
  return () => window.removeEventListener("noteshare-saved-change", cb);
};

export default function SavedNotesPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const savedRaw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("noteshare-saved-notes") || "[]",
    () => "[]"
  );

  let savedNotes = [];
  try {
    savedNotes = JSON.parse(savedRaw);
  } catch {
    savedNotes = [];
  }

  const handleClearAll = () => {
    localStorage.setItem("noteshare-saved-notes", "[]");
    window.dispatchEvent(new Event("noteshare-saved-change"));
  };

  const filtered = savedNotes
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
      title="Saved Notes"
      description="Your personal study bookmarks for quick exam revision."
      breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Saved Notes" }]}
      actions={
        savedNotes.length > 0 && (
          <button type="button" onClick={handleClearAll} className="btn-secondary !text-xs">
            <Trash2 className="w-3.5 h-3.5 text-[var(--color-error)]" aria-hidden="true" />
            Clear Saved
          </button>
        )
      }
    >
      {savedNotes.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved notes yet"
          description="Click the bookmark icon on any note card to save it here for quick access."
          action={
            <Link href="/explore" className="btn-primary">
              <Compass className="w-4 h-4" aria-hidden="true" />
              Explore Notes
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
                aria-label="Search saved notes"
                placeholder="Search your saved notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field !pl-10 text-sm"
              />
            </div>
            <select
              aria-label="Sort saved notes"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input-field sm:w-48 text-sm cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="downloads">Most Downloaded</option>
              <option value="likes">Most Liked</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((note) => (
              <NoteCard key={note._id} note={note} />
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}
