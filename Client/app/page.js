"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import NoteCard from "@/components/NoteCard";
import Footer from "@/components/Footer";
import api from "@/lib/axios";
import { Loader2, FileText, Users, Download, ArrowRight, Search, Upload } from "lucide-react";

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  const fetchNotes = async (search = "") => {
    try {
      setSearchLoading(true);
      const url = search ? `/note?search=${encodeURIComponent(search)}` : "/note";
      const res = await api.get(url);
      setNotes(res.data.notes || []);
    } catch (err) {
      console.error("Failed to fetch notes", err);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialSearch = params.get("search") || "";
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
    fetchNotes(initialSearch);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchNotes(searchQuery.trim());
  };

  const totalNotes = notes.length;
  const totalDownloads = notes.reduce((sum, note) => sum + (note.downloads || 0), 0);
  const totalLikes = notes.reduce((sum, note) => sum + (note.likes?.length || 0), 0);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar
        onSearch={(query) => {
          setSearchQuery(query);
          fetchNotes(query);
        }}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-32 pb-14 px-4 sm:px-6">
          <div className="container mx-auto max-w-4xl text-center">
            <span className="badge mb-5 px-3.5 py-1.5 text-xs">
              Academic Notes Community
            </span>

            <h1 className="neu-heading-hero font-extrabold tracking-tight text-foreground mb-5">
              Grow smarter <span className="text-accent">together</span>
            </h1>

            <p className="text-base sm:text-lg text-foreground-muted mb-10 max-w-2xl mx-auto leading-relaxed">
              Share and discover high-quality verified study notes from students across universities. Search, download, and contribute in one calm workspace.
            </p>

            {/* Inset Search Bar */}
            <form
              onSubmit={handleSearch}
              className="neu-card p-2 sm:p-2.5 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-5 h-5 text-foreground-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search for notes by title or subject"
                  placeholder="Search notes by title, subject, or university..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field !pl-12 !py-3"
                />
              </div>
              <button
                type="submit"
                disabled={searchLoading}
                className="btn-primary !py-3 !px-6 min-h-[44px] whitespace-nowrap"
              >
                {searchLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    Search Notes
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="container max-w-7xl mx-auto px-4 sm:px-6 mb-14 sm:mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 max-w-5xl mx-auto">
            <div className="neu-card p-5 lg:p-6 flex items-center gap-4">
              <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl neu-inset flex items-center justify-center text-accent shrink-0">
                <FileText className="w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground leading-none mb-1">{totalNotes}+</h3>
                <p className="text-xs sm:text-sm text-foreground-muted font-medium">Study Documents</p>
              </div>
            </div>

            <div className="neu-card p-5 lg:p-6 flex items-center gap-4">
              <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl neu-inset flex items-center justify-center text-accent shrink-0">
                <Users className="w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground leading-none mb-1">{totalLikes}+</h3>
                <p className="text-xs sm:text-sm text-foreground-muted font-medium">Students Helped</p>
              </div>
            </div>

            <div className="neu-card p-5 lg:p-6 flex items-center gap-4">
              <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl neu-inset flex items-center justify-center text-accent shrink-0">
                <Download className="w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground leading-none mb-1">{totalDownloads}+</h3>
                <p className="text-xs sm:text-sm text-foreground-muted font-medium">Downloads</p>
              </div>
            </div>
          </div>
        </section>

        {/* Notes Grid */}
        <section className="container max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="neu-heading-section font-bold text-foreground mb-1.5">Recent Notes</h2>
              <p className="text-sm sm:text-base text-foreground-muted">
                Discover the latest study materials shared by our community
              </p>
            </div>
            <Link href="/upload" className="neu-btn !py-2.5 !px-4 !text-sm min-h-[44px] self-start sm:self-auto">
              <Upload className="w-4 h-4 text-accent" />
              Share Your Notes
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="neu-surface-sm p-4 rounded-2xl">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {notes.length > 0 ? (
                notes.map((note) => <NoteCard key={note._id} note={note} />)
              ) : (
                <div className="col-span-full neu-card p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl neu-inset mb-4 text-foreground-muted">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No notes found</h3>
                  <p className="text-sm text-foreground-muted mb-6">
                    {searchQuery
                      ? "Try adjusting your search keywords or clear the filter."
                      : "Be the first to upload and share your knowledge!"}
                  </p>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        fetchNotes("");
                      }}
                      className="neu-btn !text-sm"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
