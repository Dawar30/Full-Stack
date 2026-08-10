"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import api from "@/lib/axios";
import { Loader2, Check, X, Clock, FileText, Trash2, Shield, AlertTriangle, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [stats, setStats] = useState(null);
    const [pendingNotes, setPendingNotes] = useState([]);
    const [allNotes, setAllNotes] = useState([]);
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, pendingRes] = await Promise.all([
                api.get("/note/stats"),
                api.get("/note/pending")
            ]);
            setStats(statsRes.data);
            setPendingNotes(pendingRes.data);

            if (activeTab === "users") {
                const userRes = await api.get("/user");
                setUsers(userRes.data);
            } else if (activeTab === "notes") {
                const notesRes = await api.get("/note/all");
                setAllNotes(notesRes.data);
            } else if (activeTab === "reports") {
                const reportRes = await api.get("/report");
                setReports(reportRes.data);
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const handleNoteAction = async (id, action) => {
        try {
            if (action === 'approve') await api.patch(`/note/${id}/approve`);
            else if (action === 'reject') await api.patch(`/note/${id}/reject`, { reason: "Admin rejected" });
            else if (action === 'delete') {
                if (!confirm("Are you sure? This cannot be undone.")) return;
                await api.delete(`/note/${id}`);
            }

            // Refresh data after action
            await fetchData();
        } catch (error) {
            console.error("Action error:", error);
            alert(error.response?.data?.message || `Failed to ${action} note`);
        }
    };

    const handleUserDelete = async (id) => {
        if (!confirm("Are you sure? This cannot be undone.")) return;
        try {
            await api.delete(`/user/${id}`);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    const handleResolveReport = async (id) => {
        try {
            await api.patch(`/report/${id}/resolve`);
            fetchData();
        } catch (error) {
            alert("Failed to resolve");
        }
    }

    const TabButton = ({ id, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 ${activeTab === id
                ? "bg-primary-blue text-white shadow-lg shadow-primary-blue/25"
                : "text-foreground-muted hover:bg-background-light hover:text-foreground"
                }`}
        >
            <Icon className="w-4 h-4" /> {label}
        </button>
    );

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            <Navbar />

            <div className="container mx-auto px-6 pt-28 pb-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-gradient-purple">
                        Admin Dashboard
                    </h1>
                    <div className="flex items-center gap-2 text-sm text-foreground-muted bg-background-light px-4 py-2 rounded-full border border-border">
                        <Shield className="w-4 h-4 text-primary" />
                        <span>Super Admin Access</span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: "Total Notes", value: stats?.totalNotes, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
                        { label: "Pending", value: stats?.pendingNotes, color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
                        { label: "Approved", value: stats?.approvedNotes, color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20" },
                        { label: "Rejected", value: stats?.rejectedNotes, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" },
                    ].map((stat, i) => (
                        <div key={i} className={`p-5 rounded-2xl border ${stat.border} ${stat.bg} backdrop-blur-sm transition-transform hover:scale-[1.02]`}>
                            <p className="text-sm font-medium opacity-80">{stat.label}</p>
                            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value ?? "-"}</p>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
                    <TabButton id="overview" label="Overview" icon={Clock} />
                    <TabButton id="users" label="Users" icon={User} />
                    <TabButton id="notes" label="Content" icon={FileText} />
                    <TabButton id="reports" label="Reports" icon={AlertTriangle} />
                </div>

                {/* Content Area */}
                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                ) : (
                    <AnimatePresence mode="wait">
                        {activeTab === "overview" && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="overview" className="space-y-4">
                                <div className="flex items-center justify-between mb-2">
                                    <h2 className="text-xl font-bold">Pending Approvals</h2>
                                    <span className="text-sm text-muted-foreground">{pendingNotes.length} pending</span>
                                </div>

                                {pendingNotes.length === 0 ? (
                                    <div className="p-10 border border-dashed border-border rounded-2xl text-center text-muted-foreground bg-secondary/10">
                                        No pending notes to review.
                                    </div>
                                ) : (
                                    <div className="grid gap-4">
                                        {pendingNotes.map(note => (
                                            <div key={note._id} className="glass p-5 rounded-xl border border-white/10 hover:border-primary/30 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group">
                                                <div className="flex items-start gap-4">
                                                    <div className="p-3 bg-secondary rounded-xl group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                                        <FileText className="w-6 h-6" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-lg text-foreground">{note.title}</h3>
                                                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                                                            <span className="bg-secondary px-2 py-0.5 rounded text-xs">{note.subject}</span>
                                                            <span>•</span>
                                                            <span>{note.uploadedBy?.name}</span>
                                                        </p>
                                                        <a href={note.fileUrl} target="_blank" className="text-xs text-primary font-medium hover:underline mt-1.5 inline-flex items-center gap-1">
                                                            View Document
                                                        </a>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 w-full md:w-auto">
                                                    <button onClick={() => handleNoteAction(note._id, 'approve')} className="flex-1 md:flex-none px-4 py-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20 font-medium transition-colors flex items-center justify-center gap-2">
                                                        <Check className="w-4 h-4" /> Approve
                                                    </button>
                                                    <button onClick={() => handleNoteAction(note._id, 'reject')} className="flex-1 md:flex-none px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 font-medium transition-colors flex items-center justify-center gap-2">
                                                        <X className="w-4 h-4" /> Reject
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === "users" && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="users">
                                <div className="glass rounded-xl border border-white/10 overflow-hidden">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-secondary/40 border-b border-border">
                                            <tr>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">User</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">Email</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">Role</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {users.map(user => (
                                                <tr key={user._id} className="hover:bg-secondary/20 transition-colors">
                                                    <td className="p-4 font-medium">{user.name}</td>
                                                    <td className="p-4 text-muted-foreground">{user.email}</td>
                                                    <td className="p-4">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'admin'
                                                            ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20'
                                                            : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                                            }`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <button
                                                            onClick={() => handleUserDelete(user._id)}
                                                            className="text-muted-foreground hover:text-red-500 transition-colors p-2 hover:bg-red-500/10 rounded-lg"
                                                            title="Delete User"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === "notes" && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="notes">
                                <div className="glass rounded-xl border border-white/10 overflow-hidden">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-secondary/40 border-b border-border">
                                            <tr>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">Title</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">Uploader</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">Status</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm">Stats</th>
                                                <th className="p-4 font-medium text-muted-foreground text-sm text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {allNotes.map(note => (
                                                <tr key={note._id} className="hover:bg-secondary/20 transition-colors">
                                                    <td className="p-4">
                                                        <div className="font-medium text-foreground">{note.title}</div>
                                                        <div className="text-xs text-muted-foreground">{note.subject}</div>
                                                    </td>
                                                    <td className="p-4 text-sm text-muted-foreground">{note.uploadedBy?.name}</td>
                                                    <td className="p-4">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${note.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                            note.status === 'rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                                'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                                            }`}>
                                                            {note.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-sm text-muted-foreground">
                                                        {note.downloads} Downloads
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <div className="flex gap-2 justify-end">
                                                            {note.status === 'pending' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleNoteAction(note._id, 'approve')}
                                                                        className="text-green-500 hover:text-green-400 transition-colors p-2 hover:bg-green-500/10 rounded-lg"
                                                                        title="Approve Note"
                                                                    >
                                                                        <Check className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleNoteAction(note._id, 'reject')}
                                                                        className="text-yellow-500 hover:text-yellow-400 transition-colors p-2 hover:bg-yellow-500/10 rounded-lg"
                                                                        title="Reject Note"
                                                                    >
                                                                        <X className="w-4 h-4" />
                                                                    </button>
                                                                </>
                                                            )}
                                                            <button
                                                                onClick={() => handleNoteAction(note._id, 'delete')}
                                                                className="text-muted-foreground hover:text-red-500 transition-colors p-2 hover:bg-red-500/10 rounded-lg"
                                                                title="Delete Note"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === "reports" && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="reports" className="space-y-4">
                                {reports.length === 0 ? <p className="text-muted-foreground text-center py-10">No reports found.</p> : reports.map(report => (
                                    <div key={report._id} className="glass p-6 rounded-xl border border-white/10 flex flex-col md:flex-row justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium border ${report.status === 'resolved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                                    {report.status}
                                                </span>
                                                <span className="text-xs text-muted-foreground">{new Date(report.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <h3 className="font-bold text-foreground">Report: {report.note?.title || "Deleted Note"}</h3>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                <span className="font-medium text-foreground">Reason:</span> {report.reason}
                                            </p>
                                            <p className="text-sm text-muted-foreground mt-1 bg-secondary/50 p-2 rounded-lg inline-block">
                                                &quot;{report.message}&quot;
                                            </p>
                                        </div>
                                        <div className="flex items-center">
                                            <button
                                                onClick={() => handleResolveReport(report._id)}
                                                disabled={report.status === 'resolved'}
                                                className="px-4 py-2 bg-primary/10 text-primary text-sm font-medium rounded-lg hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                {report.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
}
