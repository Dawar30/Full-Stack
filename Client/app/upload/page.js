"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import api from "@/lib/axios";
import { Loader2, UploadCloud, X } from "lucide-react";
import { motion } from "framer-motion";

export default function Upload() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            alert("Please select a PDF file");
            return;
        }

        setLoading(true);

        // Use FormData for file upload
        const data = new FormData();
        data.append("file", file);
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });

        try {
            await api.post("/note", data, {
                headers: { "Content-Type": "multipart/form-data" }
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
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            <div className="container mx-auto px-6 pt-28 pb-10 flex justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-2xl glass p-8 rounded-2xl border border-white/20 shadow-xl"
                >
                    <h1 className="text-3xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-gradient-purple">
                        Upload Note
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* File Drop Area */}
                        <div className="border-2 border-dashed border-border rounded-xl p-10 text-center hover:border-primary/50 transition-colors bg-secondary/20">
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={handleFileChange}
                                className="hidden"
                                id="file-upload"
                            />
                            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-4">
                                <div className="p-4 rounded-full bg-primary-blue/10 text-primary-blue">
                                    <UploadCloud className="w-8 h-8" />
                                </div>
                                <div>
                                    {file ? (
                                        <span className="font-medium text-foreground flex items-center gap-2">
                                            {file.name}
                                            <button onClick={(e) => { e.preventDefault(); setFile(null); }} className="p-1 hover:bg-red-500/20 text-red-500 rounded-full"><X className="w-4 h-4" /></button>
                                        </span>
                                    ) : (
                                        <>
                                            <span className="font-medium text-foreground">Click to upload PDF</span>
                                            <p className="text-sm text-muted-foreground mt-1">Max file size 10MB</p>
                                        </>
                                    )}
                                </div>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Title</label>
                                <input name="title" required onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-border focus:border-primary outline-none" placeholder="e.g. Calculus I Midterm" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Subject</label>
                                <input name="subject" required onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-border focus:border-primary outline-none" placeholder="e.g. Mathematics" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">University</label>
                                <input name="university" required onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-border focus:border-primary outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Department</label>
                                <input name="department" required onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-border focus:border-primary outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Semester</label>
                                <input type="number" name="semester" required onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-border focus:border-primary outline-none" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Description</label>
                            <textarea name="description" rows="3" onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-border focus:border-primary outline-none" placeholder="Brief description of the notes..." />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-3"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upload Note"}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
