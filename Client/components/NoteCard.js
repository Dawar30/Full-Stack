"use client";

import { motion } from "framer-motion";
import { Download, Heart, FileText, Calendar, BookOpen } from "lucide-react";
import api from "@/lib/axios";
import { useState } from "react";

export default function NoteCard({ note }) {
    const [likes, setLikes] = useState(note.likes.length);
    const [isLiked, setIsLiked] = useState(false);
    const [downloads, setDownloads] = useState(note.downloads);

    const handleDownload = async () => {
        try {
            // Fetch the file as a blob
            const res = await api.get(`/download/${note._id}`, {
                responseType: 'blob'
            });

            // Create a blob URL for the downloaded file
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;

            // Set filename based on note title
            // Note: We could parse Content-Disposition header here for exact filename if needed
            // but relying on note.title is simpler and consistent
            const safeTitle = note.title.replace(/[^a-zA-Z0-9-_ ]/g, "").trim();
            link.setAttribute('download', `${safeTitle}.pdf`);

            document.body.appendChild(link);
            link.click();

            // Cleanup
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

            setDownloads(prev => prev + 1);
        } catch (error) {
            console.error("Download failed", error);
            alert("Failed to download. Please try again or contact support.");
        }
    };

    const handleLike = async () => {
        try {
            const res = await api.patch(`/note/${note._id}/like`);
            setLikes(res.data.length);
            setIsLiked(!isLiked);
        } catch (error) {
            console.error("Like failed", error);
            alert("Please login to like notes");
        }
    };

    // Color variants for subjects
    const getSubjectColor = () => {
        const colors = ["blue", "purple", "pink", "green"];
        const index = note.subject.length % colors.length;
        return colors[index];
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ y: -8 }}
            className="card group cursor-pointer"
        >
            {/* Header */}
            <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-primary-blue/10 to-gradient-purple/10 text-primary-blue group-hover:from-primary-blue group-hover:to-gradient-purple group-hover:text-white transition-all">
                            <FileText className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg text-foreground mb-1 line-clamp-2 group-hover:text-primary-blue transition-colors">
                                {note.title}
                            </h3>
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={`badge badge-${getSubjectColor()}`}>
                                    {note.subject}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-foreground-muted line-clamp-2 mb-4 min-h-[40px]">
                    {note.description || "No description provided."}
                </p>

                {/* Meta Info */}
                <div className="flex items-center gap-3 text-xs text-foreground-muted mb-4">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background-light">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span className="font-medium">{note.university}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border bg-background-light/50 rounded-b-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleLike}
                        className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isLiked ? 'text-red-500' : 'text-foreground-muted hover:text-red-500'
                            }`}
                    >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                        <span>{likes}</span>
                    </button>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-foreground-muted">
                        <Download className="w-4 h-4" />
                        <span>{downloads}</span>
                    </div>
                </div>

                <button
                    onClick={handleDownload}
                    className="btn-primary py-2 px-4 text-xs rounded-lg flex items-center gap-2 hover:scale-105 transition-transform"
                    title="Download PDF"
                >
                    <Download className="w-4 h-4" />
                    Download
                </button>
            </div>
        </motion.div>
    );
}
