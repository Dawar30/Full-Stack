"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import NoteCard from "@/components/NoteCard";
import GradientBlob from "@/components/GradientBlob";
import Footer from "@/components/Footer";
import api from "@/lib/axios";
import { motion } from "framer-motion";
import { Loader2, FileText, Users, Download, ArrowRight } from "lucide-react";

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
      setNotes(res.data.notes);
    } catch (err) {
      console.error("Failed to fetch notes", err);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchNotes(searchQuery.trim());
    } else {
      fetchNotes();
    }
  };

  // Calculate stats
  const totalNotes = notes.length;
  const totalDownloads = notes.reduce((sum, note) => sum + note.downloads, 0);
  const totalLikes = notes.reduce((sum, note) => sum + note.likes.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onSearch={(query) => {
        setSearchQuery(query);
        fetchNotes(query);
      }} />

      {/* Hero Section with Purple Background */}
      <section className="hero-section relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Gradient Blobs */}
        <GradientBlob
          variant="pink-purple"
          size={400}
          position={{ top: "-10%", right: "-5%" }}
        />
        <GradientBlob
          variant="yellow-green"
          size={350}
          position={{ bottom: "-15%", left: "-10%" }}
        />
        <GradientBlob
          variant="orange"
          size={250}
          position={{ top: "30%", left: "10%" }}
        />

        <div className="container mx-auto text-center max-w-4xl relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 text-white leading-tight"
          >
            Grow smarter together
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto"
          >
            Share and discover high-quality verified notes from top students across universities. Download, learn, and contribute to the community.
          </motion.p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto"
          >
            <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-xl p-2 flex flex-col md:flex-row gap-2">
              <input
                type="text"
                placeholder="Search for notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field flex-1 border-0 focus:shadow-none"
              />
              <button
                type="submit"
                disabled={searchLoading}
                className="btn-primary whitespace-nowrap flex items-center gap-2 justify-center disabled:opacity-50"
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
          </motion.div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="container mx-auto px-6 -mt-16 relative z-20 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="card p-8 text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gradient-pink to-gradient-purple mb-4">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-4xl font-bold text-foreground mb-2">{totalNotes}+</h3>
            <p className="text-foreground-muted font-medium">Study Documents</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="card p-8 text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gradient-green to-gradient-yellow mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-4xl font-bold text-foreground mb-2">{totalLikes}+</h3>
            <p className="text-foreground-muted font-medium">Students Helped</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="card p-8 text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-blue mb-4">
              <Download className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-4xl font-bold text-foreground mb-2">{totalDownloads}+</h3>
            <p className="text-foreground-muted font-medium">Downloads</p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="container mx-auto px-6 mb-20">
        <div className="card p-12 text-center max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Prepare your notes for studying
          </h2>
          <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
            Upload and organize your study materials with ease. Join thousands of students sharing knowledge and helping each other succeed.
          </p>
        </div>
      </section>

      {/* Notes Grid */}
      <section className="container mx-auto px-6 pb-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Recent Notes</h2>
            <p className="text-foreground-muted">Discover the latest study materials from our community</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary-blue" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.length > 0 ? (
              notes.map((note) => <NoteCard key={note._id} note={note} />)
            ) : (
              <div className="col-span-full text-center py-20">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-background-light mb-4">
                  <FileText className="w-10 h-10 text-foreground-muted" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No notes found</h3>
                <p className="text-foreground-muted">Be the first to upload and share your knowledge!</p>
              </div>
            )}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
