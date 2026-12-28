"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import api from "@/lib/axios";
import {
    Loader2,
    Check,
    X,
    Clock,
    FileText,
    Trash2,
    Shield,
    AlertTriangle,
    User,
    ExternalLink,
    ChevronDown,
} from "lucide-react";

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [stats, setStats] = useState(null);
    const [pendingNotes, setPendingNotes] = useState([]);
    const [allNotes, setAllNotes] = useState([]);
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmModal, setConfirmModal] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, pendingRes] = await Promise.all([
                api.get("/note/stats"),
                api.get("/note/pending"),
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
            if (action === "approve") await api.patch(`/note/${id}/approve`);
            else if (action === "reject") await api.patch(`/note/${id}/reject`, { reason: "Admin rejected" });
            else if (action === "delete") await api.delete(`/note/${id}`);

            await fetchData();
        } catch (error) {
            console.error("Action error:", error);
            alert(error.response?.data?.message || `Failed to ${action} note`);
        }
    };

    const handleUserDelete = async (id) => {
        try {
            await api.delete(`/user/${id}`);
            await fetchData();
        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    const handleResolveReport = async (id) => {
        try {
            await api.patch(`/report/${id}/resolve`);
            await fetchData();
        } catch (error) {
            alert("Failed to resolve");
        }
    };

    const navItems = [
        { id: "overview", label: "Pending Approvals", icon: Clock },
        { id: "users", label: "Users", icon: User },
        { id: "notes", label: "All Content", icon: FileText },
        { id: "reports", label: "Reports", icon: AlertTriangle },
    ];

    const activeNavItem = navItems.find((item) => item.id === activeTab) || navItems[0];
    const ActiveNavIcon = activeNavItem.icon;

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                    <div>
                        <h1 className="neu-heading-page font-bold text-foreground">
                            Admin Dashboard
                        </h1>
                        <p className="text-sm text-foreground-muted mt-1">
                            Review submissions, manage users, and resolve community reports
                        </p>
                    </div>
                    <div className="neu-surface-sm inline-flex items-center gap-2 text-xs font-semibold text-accent px-4 py-2.5 self-start sm:self-auto">
                        <Shield className="w-4 h-4" />
                        <span>Super Admin Access</span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
                    {[
                        { label: "Total Notes", value: stats?.totalNotes, color: "text-accent" },
                        { label: "Pending", value: stats?.pendingNotes, color: "text-[var(--status-warning)]" },
                        { label: "Approved", value: stats?.approvedNotes, color: "text-[var(--status-success)]" },
                        { label: "Rejected", value: stats?.rejectedNotes, color: "text-[var(--status-danger)]" },
                    ].map((stat, i) => (
                        <div key={i} className="neu-card p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                                {stat.label}
                            </p>
                            <p className={`text-2xl sm:text-3xl font-bold mt-1.5 ${stat.color}`}>
                                {stat.value ?? "-"}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Sidebar + Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Mobile / Tablet Collapsible Drawer */}
                    <div className="lg:hidden neu-card p-3">
                        <button
                            type="button"
                            aria-expanded={mobileNavOpen}
                            onClick={() => setMobileNavOpen((prev) => !prev)}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl neu-inset text-sm font-semibold text-accent min-h-[44px] cursor-pointer"
                        >
                            <span className="flex items-center gap-2.5">
                                <ActiveNavIcon className="w-4 h-4 shrink-0" />
                                <span>{activeNavItem.label}</span>
                            </span>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileNavOpen ? "rotate-180" : ""}`} />
                        </button>

                        {mobileNavOpen && (
                            <nav aria-label="Admin sections mobile" className="mt-2.5 flex flex-col gap-1.5">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = activeTab === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => {
                                                setActiveTab(item.id);
                                                setMobileNavOpen(false);
                                            }}
                                            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] transition-all duration-200 cursor-pointer ${
                                                active
                                                    ? "neu-inset text-accent"
                                                    : "text-foreground-muted hover:text-foreground hover:bg-white/35"
                                            }`}
                                        >
                                            <Icon className="w-4 h-4 shrink-0" />
                                            <span>{item.label}</span>
                                        </button>
                                    );
                                })}
                            </nav>
                        )}
                    </div>

                    {/* Desktop Sticky Sidebar */}
                    <aside className="hidden lg:block lg:col-span-3 neu-card p-3 lg:sticky lg:top-24">
                        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                            Navigation
                        </p>
                        <nav aria-label="Admin sections" className="flex flex-col gap-2">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const active = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveTab(item.id)}
                                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                                            active
                                                ? "neu-inset text-accent"
                                                : "text-foreground-muted hover:text-foreground hover:bg-white/35"
                                        }`}
                                    >
                                        <Icon className="w-4 h-4 shrink-0" />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>

                    {/* Content Panel */}
                    <section className="lg:col-span-9 min-w-0">
                        {loading ? (
                            <div className="neu-card p-16 flex justify-center">
                                <Loader2 className="w-8 h-8 animate-spin text-accent" />
                            </div>
                        ) : (
                            <>
                                {activeTab === "overview" && (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-xl font-bold text-foreground">Pending Approvals</h2>
                                            <span className="badge">{pendingNotes.length} pending</span>
                                        </div>

                                        {pendingNotes.length === 0 ? (
                                            <div className="neu-inset p-12 rounded-2xl text-center text-foreground-muted">
                                                No pending notes to review.
                                            </div>
                                        ) : (
                                            <div className="grid gap-4">
                                                {pendingNotes.map((note) => (
                                                    <div
                                                        key={note._id}
                                                        className="neu-card p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                                                    >
                                                        <div className="flex items-start gap-4 min-w-0">
                                                            <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-accent shrink-0">
                                                                <FileText className="w-5 h-5" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <h3 className="font-bold text-base text-foreground truncate">
                                                                    {note.title}
                                                                </h3>
                                                                <p className="text-xs text-foreground-muted flex flex-wrap items-center gap-2 mt-1">
                                                                    <span className="badge badge-accent">{note.subject}</span>
                                                                    <span>{note.uploadedBy?.name || "Unknown"}</span>
                                                                </p>
                                                                <a
                                                                    href={note.fileUrl}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="text-xs text-accent font-semibold hover:underline mt-2 inline-flex items-center gap-1"
                                                                >
                                                                    View Document
                                                                    <ExternalLink className="w-3 h-3" />
                                                                </a>
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-2.5 w-full sm:w-auto shrink-0">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleNoteAction(note._id, "approve")}
                                                                className="neu-btn flex-1 sm:flex-none !py-2 !px-4 !text-xs text-[var(--status-success)]"
                                                            >
                                                                <Check className="w-4 h-4" />
                                                                Approve
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleNoteAction(note._id, "reject")}
                                                                className="neu-btn flex-1 sm:flex-none !py-2 !px-4 !text-xs text-[var(--status-danger)]"
                                                            >
                                                                <X className="w-4 h-4" />
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === "users" && (
                                    <>
                                        {/* Mobile Card Layout */}
                                        <div className="md:hidden grid gap-3">
                                            {users.map((u) => (
                                                <div key={u._id} className="neu-card p-4 flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-sm text-foreground truncate">{u.name}</p>
                                                        <p className="text-xs text-foreground-muted break-anywhere mt-0.5">{u.email}</p>
                                                        <span className={`badge mt-2 ${u.role === "admin" ? "badge-accent" : ""}`}>
                                                            {u.role}
                                                        </span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setConfirmModal({
                                                                title: "Delete User",
                                                                message: `Are you sure you want to delete ${u.name}? This action cannot be undone.`,
                                                                onConfirm: () => handleUserDelete(u._id),
                                                            })
                                                        }
                                                        className="neu-icon-btn w-10 h-10 shrink-0 text-[var(--status-danger)]"
                                                        title="Delete User"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Tablet / Desktop Table Layout */}
                                        <div className="hidden md:block neu-card overflow-hidden">
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead className="border-b border-border">
                                                        <tr>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">User</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Email</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Role</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider text-right">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-border">
                                                        {users.map((u) => (
                                                            <tr key={u._id} className="hover:bg-white/30 transition-colors">
                                                                <td className="p-4 font-medium text-sm text-foreground">{u.name}</td>
                                                                <td className="p-4 text-sm text-foreground-muted break-anywhere">{u.email}</td>
                                                                <td className="p-4">
                                                                    <span className={`badge ${u.role === "admin" ? "badge-accent" : ""}`}>
                                                                        {u.role}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 text-right">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setConfirmModal({
                                                                                title: "Delete User",
                                                                                message: `Are you sure you want to delete ${u.name}? This action cannot be undone.`,
                                                                                onConfirm: () => handleUserDelete(u._id),
                                                                            })
                                                                        }
                                                                        className="neu-icon-btn w-9 h-9 text-[var(--status-danger)]"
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
                                        </div>
                                    </>
                                )}

                                {activeTab === "notes" && (
                                    <>
                                        {/* Mobile Card Layout */}
                                        <div className="md:hidden grid gap-3">
                                            {allNotes.map((note) => (
                                                <div key={note._id} className="neu-card p-4 space-y-3">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-sm text-foreground break-anywhere">{note.title}</p>
                                                            <p className="text-xs text-foreground-muted mt-0.5">{note.subject} • {note.uploadedBy?.name || "-"}</p>
                                                        </div>
                                                        <span
                                                            className={`badge capitalize shrink-0 ${
                                                                note.status === "approved"
                                                                    ? "!text-[var(--status-success)]"
                                                                    : note.status === "rejected"
                                                                    ? "!text-[var(--status-danger)]"
                                                                    : "!text-[var(--status-warning)]"
                                                            }`}
                                                        >
                                                            {note.status}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-2 border-t border-border">
                                                        <span className="text-xs text-foreground-muted">{note.downloads} Downloads</span>
                                                        <div className="flex gap-2">
                                                            {note.status === "pending" && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleNoteAction(note._id, "approve")}
                                                                        className="neu-icon-btn w-9 h-9 text-[var(--status-success)]"
                                                                        title="Approve Note"
                                                                    >
                                                                        <Check className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleNoteAction(note._id, "reject")}
                                                                        className="neu-icon-btn w-9 h-9 text-[var(--status-warning)]"
                                                                        title="Reject Note"
                                                                    >
                                                                        <X className="w-4 h-4" />
                                                                    </button>
                                                                </>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setConfirmModal({
                                                                        title: "Delete Note",
                                                                        message: `Are you sure you want to permanently delete "${note.title}"?`,
                                                                        onConfirm: () => handleNoteAction(note._id, "delete"),
                                                                    })
                                                                }
                                                                className="neu-icon-btn w-9 h-9 text-[var(--status-danger)]"
                                                                title="Delete Note"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Tablet / Desktop Table Layout */}
                                        <div className="hidden md:block neu-card overflow-hidden">
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead className="border-b border-border">
                                                        <tr>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Title</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Uploader</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Status</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Stats</th>
                                                            <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider text-right">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-border">
                                                        {allNotes.map((note) => (
                                                            <tr key={note._id} className="hover:bg-white/30 transition-colors">
                                                                <td className="p-4">
                                                                    <div className="font-semibold text-sm text-foreground break-anywhere">{note.title}</div>
                                                                    <div className="text-xs text-foreground-muted">{note.subject}</div>
                                                                </td>
                                                                <td className="p-4 text-sm text-foreground-muted">
                                                                    {note.uploadedBy?.name || "-"}
                                                                </td>
                                                                <td className="p-4">
                                                                    <span
                                                                        className={`badge capitalize ${
                                                                            note.status === "approved"
                                                                                ? "!text-[var(--status-success)]"
                                                                                : note.status === "rejected"
                                                                                ? "!text-[var(--status-danger)]"
                                                                                : "!text-[var(--status-warning)]"
                                                                        }`}
                                                                    >
                                                                        {note.status}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 text-sm text-foreground-muted">
                                                                    {note.downloads} Downloads
                                                                </td>
                                                                <td className="p-4 text-right">
                                                                    <div className="flex gap-2 justify-end">
                                                                        {note.status === "pending" && (
                                                                            <>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => handleNoteAction(note._id, "approve")}
                                                                                    className="neu-icon-btn w-9 h-9 text-[var(--status-success)]"
                                                                                    title="Approve Note"
                                                                                >
                                                                                    <Check className="w-4 h-4" />
                                                                                </button>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => handleNoteAction(note._id, "reject")}
                                                                                    className="neu-icon-btn w-9 h-9 text-[var(--status-warning)]"
                                                                                    title="Reject Note"
                                                                                >
                                                                                    <X className="w-4 h-4" />
                                                                                </button>
                                                                            </>
                                                                        )}
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setConfirmModal({
                                                                                    title: "Delete Note",
                                                                                    message: `Are you sure you want to permanently delete "${note.title}"?`,
                                                                                    onConfirm: () => handleNoteAction(note._id, "delete"),
                                                                                })
                                                                            }
                                                                            className="neu-icon-btn w-9 h-9 text-[var(--status-danger)]"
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
                                        </div>
                                    </>
                                )}

                                {activeTab === "reports" && (
                                    <div className="space-y-4">
                                        {reports.length === 0 ? (
                                            <div className="neu-inset p-12 rounded-2xl text-center text-foreground-muted">
                                                No reports found.
                                            </div>
                                        ) : (
                                            reports.map((report) => (
                                                <div
                                                    key={report._id}
                                                    className="neu-card p-6 flex flex-col sm:flex-row justify-between gap-4"
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-2.5 mb-2">
                                                            <span
                                                                className={`badge capitalize ${
                                                                    report.status === "resolved"
                                                                        ? "!text-[var(--status-success)]"
                                                                        : "!text-[var(--status-danger)]"
                                                                }`}
                                                            >
                                                                {report.status}
                                                            </span>
                                                            <span className="text-xs text-foreground-muted">
                                                                {new Date(report.createdAt).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                        <h3 className="font-bold text-foreground">
                                                            Report: {report.note?.title || "Deleted Note"}
                                                        </h3>
                                                        <p className="text-sm text-foreground-muted mt-1">
                                                            <span className="font-semibold text-foreground">Reason:</span> {report.reason}
                                                        </p>
                                                        {report.message && (
                                                            <p className="text-sm text-foreground-muted mt-2 neu-inset px-3 py-2 rounded-xl inline-block">
                                                                &quot;{report.message}&quot;
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center shrink-0">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleResolveReport(report._id)}
                                                            disabled={report.status === "resolved"}
                                                            className="btn-primary !py-2 !px-4 !text-xs"
                                                        >
                                                            {report.status === "resolved" ? "Resolved" : "Mark Resolved"}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>
            </div>

            {/* Neumorphic Confirmation Modal */}
            {confirmModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="confirm-modal-title"
                    className="fixed inset-0 z-50 neu-overlay flex items-center justify-center p-4"
                >
                    <div className="neu-modal w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 sm:p-7">
                        <h3 id="confirm-modal-title" className="text-lg font-bold text-foreground mb-2">
                            {confirmModal.title}
                        </h3>
                        <p className="text-sm text-foreground-muted mb-6 leading-relaxed">
                            {confirmModal.message}
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setConfirmModal(null)}
                                className="btn-secondary !py-2 !px-4 !text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={async () => {
                                    const fn = confirmModal.onConfirm;
                                    setConfirmModal(null);
                                    await fn();
                                }}
                                className="btn-primary !py-2 !px-4 !text-sm !bg-[var(--status-danger)]"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
