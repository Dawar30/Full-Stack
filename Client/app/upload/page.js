"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import api from "@/lib/axios";
import { Loader2, UploadCloud, X, FileText, CheckCircle2 } from "lucide-react";

export default function Upload() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        subject: "",
        semester: "",
        university: "",
        department: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            if (droppedFile.type !== "application/pdf") {
                alert("Please upload a PDF file.");
                return;
            }
            setFile(droppedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            alert("Please select a PDF file");
            return;
        }

        setLoading(true);

        const data = new FormData();
        data.append("file", file);
        Object.keys(formData).forEach((key) => {
            data.append(key, formData[key]);
        });

        try {
            await api.post("/note", data, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            alert("Note uploaded! pending approval.");
            router.push("/");
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Navbar />

            <main className="flex-1 container max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12 flex justify-center">
                <div className="w-full max-w-2xl neu-card p-5 sm:p-9">
                    <div className="mb-8">
                        <span className="badge badge-accent mb-3">Contribute</span>
                        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1.5">
                            Upload Study Note
                        </h1>
                        <p className="text-sm text-foreground-muted">
                            Share your PDF notes with fellow students. Submissions are reviewed before publishing.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Drag-and-Drop File Area */}
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`neu-inset rounded-2xl p-5 sm:p-8 text-center transition-all duration-200 border-2 border-dashed ${
                                isDragging
                                    ? "border-accent bg-accent/5"
                                    : file
                                    ? "border-accent/50"
                                    : "border-border hover:border-accent/60"
                            }`}
                        >
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={handleFileChange}
                                className="hidden"
                                id="file-upload"
                            />
                            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-3.5">
                                <div className="w-14 h-14 rounded-2xl neu-surface-sm flex items-center justify-center text-accent">
                                    {file ? <CheckCircle2 className="w-7 h-7" /> : <UploadCloud className="w-7 h-7" />}
                                </div>

                                {file ? (
                                    <div className="neu-surface-sm px-3.5 py-2.5 rounded-xl inline-flex items-center gap-2.5 max-w-full min-w-0">
                                        <FileText className="w-4 h-4 text-accent shrink-0" />
                                        <span className="font-semibold text-sm text-foreground truncate min-w-0 max-w-[180px] sm:max-w-xs">
                                            {file.name}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Remove selected file"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setFile(null);
                                            }}
                                            className="neu-icon-btn w-8 h-8 shrink-0 text-[var(--status-danger)]"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        <p className="font-semibold text-foreground text-sm sm:text-base">
                                            Drag and drop your PDF here, or{" "}
                                            <span className="text-accent underline underline-offset-2">browse</span>
                                        </p>
                                        <p className="text-xs text-foreground-muted mt-1">
                                            PDF documents only, max file size 10MB
                                        </p>
                                    </div>
                                )}
                            </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="note-title" className="block text-sm font-semibold mb-2 text-foreground">
                                    Title
                                </label>
                                <input
                                    id="note-title"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. Calculus I Midterm"
                                />
                            </div>
                            <div>
                                <label htmlFor="note-subject" className="block text-sm font-semibold mb-2 text-foreground">
                                    Subject
                                </label>
                                <input
                                    id="note-subject"
                                    name="subject"
                                    required
                                    value={formData.subject}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. Mathematics"
                                />
                            </div>
                            <div>
                                <label htmlFor="note-university" className="block text-sm font-semibold mb-2 text-foreground">
                                    University
                                </label>
                                <input
                                    id="note-university"
                                    name="university"
                                    required
                                    value={formData.university}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. UMT"
                                />
                            </div>
                            <div>
                                <label htmlFor="note-department" className="block text-sm font-semibold mb-2 text-foreground">
                                    Department
                                </label>
                                <input
                                    id="note-department"
                                    name="department"
                                    required
                                    value={formData.department}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. Computer Science"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="note-semester" className="block text-sm font-semibold mb-2 text-foreground">
                                    Semester
                                </label>
                                <input
                                    id="note-semester"
                                    type="number"
                                    min="1"
                                    max="12"
                                    name="semester"
                                    required
                                    value={formData.semester}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. 5"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="note-description" className="block text-sm font-semibold mb-2 text-foreground">
                                Description
                            </label>
                            <textarea
                                id="note-description"
                                name="description"
                                rows="3"
                                value={formData.description}
                                onChange={handleChange}
                                className="input-field resize-none"
                                placeholder="Brief overview of the topics covered in these notes..."
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full !py-3.5 min-h-[44px]"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Uploading Note...
                                </>
                            ) : (
                                <>
                                    <UploadCloud className="w-5 h-5" />
                                    Upload Note
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </main>

            <Footer />
        </div>
    );
}
