"use client";

import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/layout/AppShell";
import { Tabs, ConfirmDialog, EmptyState } from "@/components/ui/Primitives";
import { useToast } from "@/components/ui/Toast";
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
} from "lucide-react";

export default function AdminDashboard() {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState("overview");
    const [stats, setStats] = useState(null);
    const [pendingNotes, setPendingNotes] = useState([]);
    const [allNotes, setAllNotes] = useState([]);
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmModal, setConfirmModal] = useState(null);

    const fetchData = useCallback(async () => {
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
    }, [activeTab]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleNoteAction = async (id, action) => {
        try {
            if (action === "approve") await api.patch(`/note/${id}/approve`);
            else if (action === "reject") await api.patch(`/note/${id}/reject`, { reason: "Admin rejected" });
            else if (action === "delete") await api.delete(`/note/${id}`);

            await fetchData();
            toast(`Note ${action}d successfully`, "success");
        } catch (error) {
            toast(error.response?.data?.message || `Failed to ${action} note`, "error");
        }
    };

    const handleUserDelete = async (id) => {
        try {
            await api.delete(`/user/${id}`);
            await fetchData();
            toast("User deleted successfully", "success");
        } catch (error) {
            toast(error.response?.data?.message || "Delete failed", "error");
        }
    };

    const handleResolveReport = async (id) => {
        try {
            await api.patch(`/report/${id}/resolve`);
            await fetchData();
            toast("Report resolved", "success");
        } catch {
            toast("Failed to resolve report", "error");
        }
    };

    const tabs = [
        { id: "overview", label: "Pending Approvals", icon: Clock },
        { id: "users", label: "Users", icon: User },
        { id: "notes", label: "All Content", icon: FileText },
        { id: "reports", label: "Reports", icon: AlertTriangle },
    ];

    return (
        <AppShell
            title="Admin Console"
            description="Review note submissions, manage users, and resolve reports."
            breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Admin Console" }]}
            actions={
                <span className="badge badge-accent px-3.5 py-2">
                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                    Moderator Access
                </span>
            }
        >
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
                {[
                    { label: "Total Notes", value: stats?.totalNotes, color: "text-primary" },
                    { label: "Pending", value: stats?.pendingNotes, color: "text-[var(--color-warning)]" },
                    { label: "Approved", value: stats?.approvedNotes, color: "text-[var(--color-success)]" },
                    { label: "Rejected", value: stats?.rejectedNotes, color: "text-[var(--color-error)]" },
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

            {/* Section Tabs */}
            <div className="mb-6">
                <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            </div>

            {/* Tab Content */}
            {loading ? (
                <div className="neu-card p-14 flex justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : (
                <>
                    {activeTab === "overview" && (
                        <div className="space-y-4">
                            {pendingNotes.length === 0 ? (
                                <EmptyState
                                    icon={Clock}
                                    title="All caught up"
                                    description="There are no pending notes waiting for moderation."
                                />
                            ) : (
                                pendingNotes.map((note) => (
                                    <div
                                        key={note._id}
                                        className="neu-card p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                                    >
                                        <div className="flex items-start gap-4 min-w-0">
                                            <div className="w-11 h-11 rounded-xl neu-inset flex items-center justify-center text-primary shrink-0">
                                                <FileText className="w-5 h-5" aria-hidden="true" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-base text-foreground break-anywhere">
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
                                                    className="text-xs text-primary font-semibold hover:underline mt-2 inline-flex items-center gap-1"
                                                >
                                                    View Document
                                                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                                </a>
                                            </div>
                                        </div>

                                        <div className="flex gap-2.5 w-full sm:w-auto shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleNoteAction(note._id, "approve")}
                                                className="neu-btn flex-1 sm:flex-none !py-2 !px-4 !text-xs text-[var(--color-success)]"
                                            >
                                                <Check className="w-4 h-4" aria-hidden="true" />
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleNoteAction(note._id, "reject")}
                                                className="neu-btn flex-1 sm:flex-none !py-2 !px-4 !text-xs text-[var(--color-error)]"
                                            >
                                                <X className="w-4 h-4" aria-hidden="true" />
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === "users" && (
                        <>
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
                                                    message: `Are you sure you want to delete ${u.name}?`,
                                                    onConfirm: () => handleUserDelete(u._id),
                                                })
                                            }
                                            className="neu-icon-btn w-10 h-10 shrink-0 text-[var(--color-error)]"
                                            title="Delete User"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="hidden md:block neu-card overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="border-b border-border bg-surface-subtle">
                                            <tr>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">User</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Email</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Role</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {users.map((u) => (
                                                <tr key={u._id} className="hover:bg-surface-subtle/60 transition-colors">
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
                                                                    message: `Are you sure you want to delete ${u.name}?`,
                                                                    onConfirm: () => handleUserDelete(u._id),
                                                                })
                                                            }
                                                            className="neu-icon-btn w-9 h-9 text-[var(--color-error)]"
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
                            <div className="md:hidden grid gap-3">
                                {allNotes.map((note) => (
                                    <div key={note._id} className="neu-card p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="font-semibold text-sm text-foreground break-anywhere">{note.title}</p>
                                                <p className="text-xs text-foreground-muted mt-0.5">
                                                    {note.subject} • {note.uploadedBy?.name || "-"}
                                                </p>
                                            </div>
                                            <span
                                                className={`badge capitalize shrink-0 ${
                                                    note.status === "approved"
                                                        ? "badge-success"
                                                        : note.status === "rejected"
                                                        ? "badge-error"
                                                        : "badge-warning"
                                                }`}
                                            >
                                                {note.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-border">
                                            <span className="text-xs text-foreground-muted">{note.downloads} Downloads</span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConfirmModal({
                                                        title: "Delete Note",
                                                        message: `Permanently delete "${note.title}"?`,
                                                        onConfirm: () => handleNoteAction(note._id, "delete"),
                                                    })
                                                }
                                                className="neu-icon-btn w-9 h-9 text-[var(--color-error)]"
                                                title="Delete Note"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="hidden md:block neu-card overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="border-b border-border bg-surface-subtle">
                                            <tr>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Title</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Uploader</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Status</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider">Downloads</th>
                                                <th className="p-4 font-semibold text-foreground-muted text-xs uppercase tracking-wider text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {allNotes.map((note) => (
                                                <tr key={note._id} className="hover:bg-surface-subtle/60 transition-colors">
                                                    <td className="p-4">
                                                        <div className="font-semibold text-sm text-foreground break-anywhere">{note.title}</div>
                                                        <div className="text-xs text-foreground-muted">{note.subject}</div>
                                                    </td>
                                                    <td className="p-4 text-sm text-foreground-muted">{note.uploadedBy?.name || "-"}</td>
                                                    <td className="p-4">
                                                        <span
                                                            className={`badge capitalize ${
                                                                note.status === "approved"
                                                                    ? "badge-success"
                                                                    : note.status === "rejected"
                                                                    ? "badge-error"
                                                                    : "badge-warning"
                                                            }`}
                                                        >
                                                            {note.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-sm text-foreground-muted">{note.downloads}</td>
                                                    <td className="p-4 text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setConfirmModal({
                                                                    title: "Delete Note",
                                                                    message: `Permanently delete "${note.title}"?`,
                                                                    onConfirm: () => handleNoteAction(note._id, "delete"),
                                                                })
                                                            }
                                                            className="neu-icon-btn w-9 h-9 text-[var(--color-error)]"
                                                            title="Delete Note"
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

                    {activeTab === "reports" && (
                        <div className="space-y-4">
                            {reports.length === 0 ? (
                                <EmptyState icon={AlertTriangle} title="No reports found" description="No user reports are currently open." />
                            ) : (
                                reports.map((report) => (
                                    <div key={report._id} className="neu-card p-6 flex flex-col sm:flex-row justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2.5 mb-2">
                                                <span className={`badge capitalize ${report.status === "resolved" ? "badge-success" : "badge-error"}`}>
                                                    {report.status}
                                                </span>
                                                <span className="text-xs text-foreground-muted">
                                                    {new Date(report.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-foreground">Report: {report.note?.title || "Deleted Note"}</h3>
                                            <p className="text-sm text-foreground-muted mt-1">
                                                <span className="font-semibold text-foreground">Reason:</span> {report.reason}
                                            </p>
                                            {report.message && (
                                                <p className="text-sm text-foreground-muted mt-2 neu-inset px-3 py-2 rounded-xl inline-block break-anywhere">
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

            <ConfirmDialog
                open={Boolean(confirmModal)}
                onClose={() => setConfirmModal(null)}
                onConfirm={confirmModal?.onConfirm || (() => {})}
                title={confirmModal?.title || ""}
                message={confirmModal?.message || ""}
            />
        </AppShell>
    );
}
