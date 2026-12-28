"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import NoteCard from "@/components/NoteCard";
import { NoteCardSkeleton, EmptyState, ErrorState, Pagination } from "@/components/ui/Primitives";
import api from "@/lib/axios";
import { Search, LayoutGrid, List, RotateCcw } from "lucide-react";

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialSubject = searchParams.get("subject") || "";

  const [notes, setNotes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNotes, setTotalNotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const [search, setSearch] = useState(initialSearch);
  const [subject, setSubject] = useState(initialSubject);
  const [semester, setSemester] = useState("");
  const [sort, setSort] = useState("newest");

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "9");
      if (search.trim()) params.set("search", search.trim());
      if (subject.trim()) params.set("subject", subject.trim());
      if (semester) params.set("semester", semester);
      if (sort !== "newest") params.set("sort", sort);

      const res = await api.get(`/note?${params.toString()}`);
      setNotes(res.data.notes || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalNotes(res.data.totalNotes || 0);
    } catch (err) {
      console.error("Explore fetch failed", err);
      setError("Failed to load study notes. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, search, subject, semester, sort]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleReset = () => {
    setSearch("");
    setSubject("");
    setSemester("");
    setSort("newest");
    setPage(1);
  };

  return (
    <AppShell
      title="Explore Notes"
      description="Search, filter, and download verified academic resources."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Explore Notes" }]}
      onSearch={(q) => {
        setSearch(q);
        setPage(1);
      }}
      actions={
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl neu-inset">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              viewMode === "grid" ? "bg-surface text-primary shadow-[var(--shadow-raised-sm)]" : "text-foreground-muted"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              viewMode === "list" ? "bg-surface text-primary shadow-[var(--shadow-raised-sm)]" : "text-foreground-muted"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      }
    >
      {/* Filters Bar */}
      <div className="neu-card p-4 sm:p-5 mb-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchNotes();
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-foreground-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search notes"
              placeholder="Search title, course, university..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field !pl-10 text-sm"
            />
          </div>

          <input
            type="text"
            aria-label="Filter by subject"
            placeholder="Subject (exact match)"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPage(1);
            }}
            className="input-field text-sm"
          />

          <select
            aria-label="Filter by semester"
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setPage(1);
            }}
            className="input-field text-sm cursor-pointer"
          >
            <option value="">All Semesters</option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort notes"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="input-field text-sm cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="downloads">Most Downloaded</option>
            <option value="likes">Most Liked</option>
          </select>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-border text-xs text-foreground-muted">
          <span>
            Showing <strong className="text-foreground">{notes.length}</strong> of{" "}
            <strong className="text-foreground">{totalNotes}</strong> approved notes
          </span>
          {(search || subject || semester || sort !== "newest") && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-primary font-semibold hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <NoteCardSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchNotes} />
      ) : notes.length === 0 ? (
        <EmptyState
          title="No matching notes found"
          description="Try clearing your filters or searching with broader keywords."
          action={
            <button type="button" onClick={handleReset} className="btn-secondary">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div
            className={
              viewMode === "list"
                ? "flex flex-col gap-4"
                : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            }
          >
            {notes.map((note) => (
              <NoteCard key={note._id} note={note} layout={viewMode} />
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </AppShell>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background p-8"><NoteCardSkeleton count={3} /></div>}>
      <ExploreContent />
    </Suspense>
  );
}
