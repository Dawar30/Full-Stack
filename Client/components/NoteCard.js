"use client";

import { memo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Download, Heart, FileText, Calendar, User, Building2, Loader2, Bookmark, ArrowUpRight } from "lucide-react";
import api from "@/lib/axios";
import { useToast } from "@/components/ui/Toast";

function getCurrentUserId() {
    if (typeof window === "undefined") return null;
    try {
        const stored = localStorage.getItem("user");
        return stored ? JSON.parse(stored)?._id || JSON.parse(stored)?.id || null : null;
    } catch {
        return null;
    }
}

const subscribeSaved = (cb) => {
    window.addEventListener("noteshare-saved-change", cb);
    return () => window.removeEventListener("noteshare-saved-change", cb);
};

function getSavedSnapshot() {
    if (typeof window === "undefined") return "[]";
    return localStorage.getItem("noteshare-saved-notes") || "[]";
}

function NoteCard({ note, layout = "grid" }) {
    const { toast } = useToast();
    const userId = getCurrentUserId();
    const initialLiked = Boolean(userId && Array.isArray(note.likes) && note.likes.includes(userId));

    const [likes, setLikes] = useState(note.likes?.length || 0);
    const [isLiked, setIsLiked] = useState(initialLiked);
    const [downloads, setDownloads] = useState(note.downloads || 0);
    const [downloading, setDownloading] = useState(false);

    const savedRaw = useSyncExternalStore(subscribeSaved, getSavedSnapshot, () => "[]");
    let savedList = [];
    try {
        savedList = JSON.parse(savedRaw);
    } catch {
        savedList = [];
    }
    const isSaved = savedList.some((item) => item._id === note._id);

    const getFileType = () => {
        if (!note.fileUrl) return "PDF";
        const cleanUrl = note.fileUrl.split("?")[0];
        const ext = cleanUrl.split(".").pop();
        if (ext && ext.length <= 5 && /^[a-zA-Z0-9]+$/.test(ext)) {
            return ext.toUpperCase();
        }
        return "PDF";
    };

    const handleDownload = async () => {
        if (downloading) return;
        try {
            setDownloading(true);
            const res = await api.get(`/download/${note._id}`, {
                responseType: "blob",
            });

            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a");
            link.href = url;

            const safeTitle = note.title.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "note";
            const fileExt = getFileType().toLowerCase();
            link.setAttribute("download", `${safeTitle}.${fileExt}`);

            document.body.appendChild(link);
            link.click();

            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

            setDownloads((prev) => prev + 1);
            toast(`Downloaded "${note.title}"`, "success");
        } catch (error) {
            console.error("Download failed", error);
            toast("Failed to download. Please try again.", "error");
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
        } catch (error) {
            console.error("Like failed", error);
            toast("Failed to update like status.", "error");
        }
    };

    const handleToggleSave = () => {
        const next = isSaved
            ? savedList.filter((item) => item._id !== note._id)
            : [note, ...savedList];
        localStorage.setItem("noteshare-saved-notes", JSON.stringify(next));
        window.dispatchEvent(new Event("noteshare-saved-change"));
        toast(isSaved ? "Removed from Saved Notes" : "Saved to your library", "info");
    };

    const authorName = note.uploadedBy?.name || "Student Contributor";
    const fileType = getFileType();

    return (
        <article
            className={`neu-card neu-card-interactive flex ${
                layout === "list" ? "flex-col md:flex-row md:items-center justify-between" : "flex-col justify-between h-full"
            }`}
        >
            {/* Body */}
            <div className={`p-5 sm:p-6 ${layout === "list" ? "flex-1 min-w-0" : "pb-4"}`}>
                <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-11 h-11 rounded-[12px] neu-inset flex items-center justify-center text-primary shrink-0">
                            <FileText className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                <span className="badge badge-accent max-w-full truncate">{note.subject}</span>
                                {note.semester && <span className="badge">Sem {note.semester}</span>}
                            </div>
                            <Link
                                href={`/notes/${note._id}`}
                                className="group inline-flex items-start gap-1 text-card-title text-foreground hover:text-primary transition-colors break-anywhere"
                            >
                                <span className="line-clamp-2">{note.title}</span>
                                <ArrowUpRight className="w-4 h-4 shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    <span className="badge shrink-0 text-[11px] font-bold tracking-wider">{fileType}</span>
                </div>

                <p className="text-sm text-foreground-muted line-clamp-2 mb-4 min-h-[40px] leading-relaxed break-anywhere">
                    {note.description || "No description provided."}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-muted">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <User className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                        <span className="truncate max-w-[140px]">{authorName}</span>
                    </span>
                    {note.university && (
                        <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{note.university}</span>
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                    </span>
                </div>
            </div>

            {/* Footer */}
            <div
                className={`px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2.5 ${
                    layout === "list"
                        ? "border-t md:border-t-0 md:border-l border-border shrink-0"
                        : "border-t border-border"
                }`}
            >
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleLike}
                        aria-pressed={isLiked}
                        aria-label={`${isLiked ? "Unlike" : "Like"} ${note.title}, ${likes} likes`}
                        className={`neu-btn !py-1.5 !px-3 !text-xs min-h-[38px] ${
                            isLiked ? "neu-btn-active !text-primary" : "text-foreground-muted"
                        }`}
                    >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-current" : ""}`} aria-hidden="true" />
                        <span>{likes}</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleToggleSave}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Remove ${note.title} from saved notes` : `Save ${note.title}`}
                        className={`neu-icon-btn w-9 h-9 ${isSaved ? "!text-primary !border-[var(--color-primary)]/40" : ""}`}
                        title={isSaved ? "Saved" : "Save note"}
                    >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
                    </button>

                    <span
                        className="inline-flex items-center gap-1 text-xs font-medium text-foreground-muted px-1"
                        aria-label={`${downloads} downloads`}
                    >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{downloads}</span>
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="btn-primary !py-2 !px-4 !text-xs min-h-[38px]"
                    title={`Download ${fileType}`}
                >
                    {downloading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {downloading ? "Downloading..." : "Download"}
                </button>
            </div>
        </article>
    );
}

export default memo(NoteCard);
