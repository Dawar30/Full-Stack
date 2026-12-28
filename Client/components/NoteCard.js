"use client";

import { Download, Heart, FileText, Calendar, User, Building2, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { useState } from "react";

export default function NoteCard({ note }) {
    const [likes, setLikes] = useState(note.likes?.length || 0);
    const [isLiked, setIsLiked] = useState(false);
    const [downloads, setDownloads] = useState(note.downloads || 0);
    const [downloading, setDownloading] = useState(false);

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
        } catch (error) {
            console.error("Download failed", error);
            alert("Failed to download. Please try again or contact support.");
        } finally {
            setDownloading(false);
        }
    };

    const handleLike = async () => {
        try {
            const res = await api.patch(`/note/${note._id}/like`);
            setLikes(res.data.length);
            setIsLiked((prev) => !prev);
        } catch (error) {
            console.error("Like failed", error);
            alert("Please login to like notes");
        }
    };

    const authorName = note.uploadedBy?.name || "Student Contributor";
    const fileType = getFileType();

    return (
        <article className="neu-card neu-card-interactive flex flex-col justify-between h-full">
            {/* Body */}
            <div className="p-4 sm:p-6 pb-4">
                {/* Top Row: Icon + Subject & File Type */}
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-accent shrink-0">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <span className="badge badge-accent mb-1.5 max-w-full truncate">
                                {note.subject}
                            </span>
                            <h3 className="font-bold text-base sm:text-lg text-foreground leading-snug line-clamp-2 break-anywhere">
                                {note.title}
                            </h3>
                        </div>
                    </div>

                    <span className="badge shrink-0 text-[11px] font-bold tracking-wider">
                        {fileType}
                    </span>
                </div>

                {/* Description */}
                <p className="text-sm text-foreground-muted line-clamp-2 mb-5 min-h-[40px] leading-relaxed break-anywhere">
                    {note.description || "No description provided."}
                </p>

                {/* Metadata */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-muted">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <User className="w-3.5 h-3.5 text-accent" />
                        <span className="truncate max-w-[140px]">{authorName}</span>
                    </span>
                    {note.university && (
                        <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>{note.university}</span>
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                    </span>
                </div>
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleLike}
                        aria-label={isLiked ? "Unlike note" : "Like note"}
                        className={`neu-btn !py-2 !px-3 !text-xs !rounded-lg min-h-[40px] ${
                            isLiked ? "neu-btn-active !text-accent" : "text-foreground-muted"
                        }`}
                    >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-current" : ""}`} />
                        <span>{likes}</span>
                    </button>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted px-1.5">
                        <Download className="w-3.5 h-3.5" />
                        <span>{downloads}</span>
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="btn-primary !py-2 !px-4 !text-xs !rounded-xl min-h-[40px]"
                    title={`Download ${fileType}`}
                >
                    {downloading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                        <Download className="w-3.5 h-3.5" />
                    )}
                    {downloading ? "Downloading..." : "Download"}
                </button>
            </div>
        </article>
    );
}
