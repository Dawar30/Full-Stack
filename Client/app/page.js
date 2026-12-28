"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import NoteCard from "@/components/NoteCard";
import Footer from "@/components/Footer";
import { NoteCardSkeleton, EmptyState, ErrorState } from "@/components/ui/Primitives";
import api from "@/lib/axios";
import {
  FileText,
  Users,
  Download,
  ArrowRight,
  Search,
  UploadCloud,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Compass,
} from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchNotes = async (search = "") => {
    try {
      setLoading(true);
      setError("");
      const url = search ? `/note?search=${encodeURIComponent(search)}` : "/note";
      const res = await api.get(url);
      setNotes(res.data.notes || []);
    } catch (err) {
      console.error("Failed to fetch notes", err);
      setError("Unable to load notes right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/explore?search=${encodeURIComponent(q)}` : "/explore");
  };

  const totalNotes = notes.length;
  const totalDownloads = notes.reduce((sum, n) => sum + (n.downloads || 0), 0);
  const totalLikes = notes.reduce((sum, n) => sum + (n.likes?.length || 0), 0);

  const subjects = Array.from(new Set(notes.map((n) => n.subject).filter(Boolean))).slice(0, 6);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16">
          <div className="max-w-3xl mx-auto text-center">
            <span className="badge badge-accent mb-4 px-3.5 py-1.5">
              Student-First Academic Library
            </span>

            <h1 className="text-hero text-foreground mb-5">
              Study smarter with{" "}
              <span className="text-primary">verified student notes</span>
            </h1>

            <p className="text-base sm:text-lg text-foreground-muted mb-8 leading-relaxed max-w-2xl mx-auto">
              Discover peer-shared lecture summaries, exam guides, and course PDFs from universities—reviewed for quality and organized by subject.
            </p>

            {/* Prominent Search */}
            <form
              onSubmit={handleHeroSearch}
              className="neu-card p-2 sm:p-2.5 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center mb-6"
            >
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-5 h-5 text-foreground-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search study notes"
                  placeholder="Search by course, subject, or university..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field !pl-11 !py-3"
                />
              </div>
              <button type="submit" className="btn-primary !py-3 !px-6 min-h-[44px] whitespace-nowrap">
                Search Notes
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/explore" className="btn-primary min-h-[44px]">
                <Compass className="w-4 h-4" aria-hidden="true" />
                Explore Library
              </Link>
              <Link href="/upload" className="btn-secondary min-h-[44px]">
                <UploadCloud className="w-4 h-4 text-primary" aria-hidden="true" />
                Share Your Notes
              </Link>
            </div>
          </div>
        </section>

        {/* Live Statistics */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mb-14">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
            <div className="neu-card p-5 sm:p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-foreground leading-none">{totalNotes}+</p>
                <p className="text-xs sm:text-sm text-foreground-muted mt-1 font-medium">Verified Documents</p>
              </div>
            </div>

            <div className="neu-card p-5 sm:p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-foreground leading-none">{totalLikes}+</p>
                <p className="text-xs sm:text-sm text-foreground-muted mt-1 font-medium">Community Likes</p>
              </div>
            </div>

            <div className="neu-card p-5 sm:p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
                <Download className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-foreground leading-none">{totalDownloads}+</p>
                <p className="text-xs sm:text-sm text-foreground-muted mt-1 font-medium">Total Downloads</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Subjects */}
        {subjects.length > 0 && (
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mb-14">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-section-title text-foreground">Featured Subjects</h2>
              <Link href="/explore" className="text-sm font-semibold text-primary hover:underline">
                View all subjects
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {subjects.map((subj) => (
                <Link
                  key={subj}
                  href={`/explore?subject=${encodeURIComponent(subj)}`}
                  className="neu-btn !py-2 !px-4 !text-sm"
                >
                  <BookOpen className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>{subj}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recently Shared Notes */}
        <section id="recent-notes" className="max-w-[1440px] mx-auto px-4 sm:px-6 mb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-section-title text-foreground">Recently Shared Resources</h2>
              <p className="text-sm text-foreground-muted mt-1">
                Approved study PDFs ready to preview and download
              </p>
            </div>
            <Link href="/explore" className="btn-secondary !py-2 !px-4 !text-sm self-start sm:self-auto">
              Browse All
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <NoteCardSkeleton count={3} />
          ) : error ? (
            <ErrorState message={error} onRetry={() => fetchNotes()} />
          ) : notes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {notes.slice(0, 6).map((note) => (
                <NoteCard key={note._id} note={note} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No notes published yet"
              description="Be the first student to upload and share your study notes."
              action={
                <Link href="/upload" className="btn-primary">
                  Upload First Note
                </Link>
              }
            />
          )}
        </section>

        {/* Platform Benefits & How It Works */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-16">
          <div className="neu-card p-6 sm:p-10">
            <div className="max-w-2xl mb-8">
              <span className="badge badge-accent mb-2.5">How NoteShare Works</span>
              <h2 className="text-section-title text-foreground">Built for focused academic collaboration</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-surface-subtle border border-border">
                <div className="w-10 h-10 rounded-xl neu-surface-sm flex items-center justify-center text-primary mb-3.5">
                  <UploadCloud className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-card-title text-foreground mb-1.5">1. Upload PDFs</h3>
                <p className="text-sm text-foreground-muted leading-relaxed">
                  Share lecture summaries and exam prep guides with subject, university, and semester metadata.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-surface-subtle border border-border">
                <div className="w-10 h-10 rounded-xl neu-surface-sm flex items-center justify-center text-primary mb-3.5">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-card-title text-foreground mb-1.5">2. Moderator Review</h3>
                <p className="text-sm text-foreground-muted leading-relaxed">
                  Every submission is checked for PDF integrity and relevance before appearing in the public library.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-surface-subtle border border-border">
                <div className="w-10 h-10 rounded-xl neu-surface-sm flex items-center justify-center text-primary mb-3.5">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-card-title text-foreground mb-1.5">3. Learn & Bookmark</h3>
                <p className="text-sm text-foreground-muted leading-relaxed">
                  Preview documents, like helpful guides, save notes to your study list, and download anytime.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
