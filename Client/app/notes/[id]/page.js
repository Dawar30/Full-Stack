"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import NoteCard from "@/components/NoteCard";
import { ErrorState, NoteCardSkeleton } from "@/components/ui/Primitives";
import { useToast } from "@/components/ui/Toast";
import api from "@/lib/axios";
import {
  Download,
  Heart,
  Bookmark,
  Share2,
  ExternalLink,
  Calendar,
  User,
  Building2,
  BookOpen,
  MessageSquare,
  Send,
  Loader2,
} from "lucide-react";

export default function NoteDetailsPage({ params }) {
  const { id } = use(params);
  const { toast } = useToast();

  const [note, setNote] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [downloads, setDownloads] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const loadNoteDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const [notesRes, commentsRes] = await Promise.all([
          api.get("/note?limit=50"),
          api.get(`/comment/${id}`).catch(() => ({ data: [] })),
        ]);

        const allNotes = notesRes.data.notes || [];
        const found = allNotes.find((n) => n._id === id);

        if (!found) {
          setError("Note not found or is still awaiting approval.");
          return;
        }

        setNote(found);
        setLikes(found.likes?.length || 0);
        setDownloads(found.downloads || 0);
        setComments(commentsRes.data || []);

        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          const uid = parsed?._id || parsed?.id;
          if (uid && Array.isArray(found.likes)) {
            setIsLiked(found.likes.includes(uid));
          }
        }

        const saved = JSON.parse(localStorage.getItem("noteshare-saved-notes") || "[]");
        setIsSaved(saved.some((s) => s._id === found._id));

        setRelated(
          allNotes
            .filter((n) => n._id !== found._id && n.subject === found.subject)
            .slice(0, 3)
        );
      } catch (err) {
        console.error("Failed to load note details", err);
        setError("Could not load note details.");
      } finally {
        setLoading(false);
      }
    };

    loadNoteDetails();
  }, [id]);

  const handleDownload = async () => {
    if (!note || downloading) return;
    try {
      setDownloading(true);
      const res = await api.get(`/download/${note._id}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      const safeTitle = note.title.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "note";
      link.setAttribute("download", `${safeTitle}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      setDownloads((prev) => prev + 1);
      toast("Download started", "success");
    } catch {
      toast("Failed to download PDF", "error");
    } finally {
      setDownloading(false);
    }
  };

  const handleLike = async () => {
    if (!localStorage.getItem("token")) {
      toast("Please sign in to like notes.", "warning");
      return;
    }
    try {
      const res = await api.patch(`/note/${note._id}/like`);
      setLikes(res.data.length);
      setIsLiked((prev) => !prev);
    } catch {
      toast("Failed to update like.", "error");
    }
  };

  const handleToggleSave = () => {
    if (!note) return;
    const saved = JSON.parse(localStorage.getItem("noteshare-saved-notes") || "[]");
    const next = isSaved ? saved.filter((s) => s._id !== note._id) : [note, ...saved];
    localStorage.setItem("noteshare-saved-notes", JSON.stringify(next));
    window.dispatchEvent(new Event("noteshare-saved-change"));
    setIsSaved(!isSaved);
    toast(isSaved ? "Removed from Saved Notes" : "Saved to your library", "info");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Link copied to clipboard", "success");
    } catch {
      toast("Copy the URL from your address bar to share", "info");
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem("token")) {
      toast("Please sign in to post a comment.", "warning");
      return;
    }
    if (!commentText.trim()) return;
    try {
      setPostingComment(true);
      await api.post("/comment", { noteId: note._id, text: commentText.trim() });
      const refreshed = await api.get(`/comment/${note._id}`);
      setComments(refreshed.data || []);
      setCommentText("");
      toast("Comment posted", "success");
    } catch {
      toast("Failed to post comment", "error");
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <AppShell
      title={note ? note.title : "Note Details"}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Explore", href: "/explore" },
        { label: note ? note.title : "Details" },
      ]}
    >
      {loading ? (
        <NoteCardSkeleton count={2} />
      ) : error ? (
        <ErrorState
          title="Note Unavailable"
          message={error}
          onRetry={() => window.location.reload()}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Document Preview */}
            <div className="lg:col-span-8 neu-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-2 bg-surface-subtle">
                <span className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" aria-hidden="true" />
                  Document Preview
                </span>
                <a
                  href={note.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  Open PDF in new tab
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="w-full h-[460px] sm:h-[600px] bg-surface-subtle">
                <iframe
                  src={note.fileUrl}
                  title={`Preview of ${note.title}`}
                  className="w-full h-full border-0"
                />
              </div>
            </div>

            {/* Metadata & Actions */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="neu-card p-6 space-y-5">
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-accent">{note.subject}</span>
                  {note.semester && <span className="badge">Semester {note.semester}</span>}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-foreground mb-2">Description</h2>
                  <p className="text-sm text-foreground-muted leading-relaxed break-anywhere">
                    {note.description || "No description provided for this document."}
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-border text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground-muted inline-flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" aria-hidden="true" /> Author
                    </span>
                    <span className="font-semibold text-foreground truncate">
                      {note.uploadedBy?.name || "Student Contributor"}
                    </span>
                  </div>
                  {note.university && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-foreground-muted inline-flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-primary" aria-hidden="true" /> University
                      </span>
                      <span className="font-semibold text-foreground">{note.university}</span>
                    </div>
                  )}
                  {note.department && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-foreground-muted">Department</span>
                      <span className="font-semibold text-foreground">{note.department}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground-muted inline-flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" aria-hidden="true" /> Published
                    </span>
                    <span className="font-semibold text-foreground">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground-muted inline-flex items-center gap-2">
                      <Download className="w-4 h-4 text-primary" aria-hidden="true" /> Downloads
                    </span>
                    <span className="font-semibold text-foreground">{downloads}</span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="btn-primary w-full min-h-[44px]"
                  >
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="w-4 h-4" aria-hidden="true" />
                    )}
                    {downloading ? "Downloading..." : "Download PDF"}
                  </button>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleLike}
                      aria-pressed={isLiked}
                      className={`neu-btn !px-2 !py-2 !text-xs min-h-[40px] ${isLiked ? "neu-btn-active !text-primary" : ""}`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-current" : ""}`} aria-hidden="true" />
                      {likes}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleSave}
                      aria-pressed={isSaved}
                      className={`neu-btn !px-2 !py-2 !text-xs min-h-[40px] ${isSaved ? "neu-btn-active !text-primary" : ""}`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
                      {isSaved ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="neu-btn !px-2 !py-2 !text-xs min-h-[40px]"
                    >
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Share
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Comments Section */}
          <section className="neu-card p-6">
            <h2 className="text-section-title text-foreground mb-4 inline-flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" aria-hidden="true" />
              Discussion ({comments.length})
            </h2>

            <form onSubmit={handleCommentSubmit} className="flex flex-col sm:flex-row gap-3 mb-6">
              <input
                type="text"
                aria-label="Write a comment"
                placeholder="Ask a question or thank the author..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="input-field flex-1"
              />
              <button type="submit" disabled={postingComment} className="btn-primary min-h-[42px]">
                <Send className="w-4 h-4" aria-hidden="true" />
                {postingComment ? "Posting..." : "Post"}
              </button>
            </form>

            {comments.length === 0 ? (
              <p className="text-sm text-foreground-muted">No comments yet. Start the discussion!</p>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div key={c._id} className="p-4 rounded-xl bg-surface-subtle border border-border">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-foreground">{c.user?.name || "Student"}</span>
                      <span className="text-xs text-foreground-muted">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground-muted break-anywhere">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Related Notes */}
          {related.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-section-title text-foreground">Related in {note.subject}</h2>
                <Link href={`/explore?subject=${encodeURIComponent(note.subject)}`} className="text-sm font-semibold text-primary hover:underline">
                  See more
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((item) => (
                  <NoteCard key={item._id} note={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
