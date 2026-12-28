"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { Input, Textarea } from "@/components/ui/FormControls";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { UploadCloud, X, FileText, CheckCircle2 } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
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
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.type !== "application/pdf") {
        setStatusMessage({ type: "error", text: "Only PDF files are allowed." });
        return;
      }
      setStatusMessage(null);
      setFile(selected);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      if (droppedFile.type !== "application/pdf") {
        setStatusMessage({ type: "error", text: "Please upload a PDF file." });
        return;
      }
      setStatusMessage(null);
      setFile(droppedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatusMessage({ type: "error", text: "Please select a PDF file before uploading." });
      return;
    }

    setLoading(true);
    setUploadProgress(0);
    setStatusMessage(null);

    const data = new FormData();
    data.append("file", file);
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));

    try {
      await api.post("/note", data, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(pct);
          }
        },
      });
      setStatusMessage({ type: "success", text: "Note uploaded! Pending moderator approval." });
      toast("Note uploaded successfully", "success");
      setTimeout(() => router.push("/my-notes"), 1200);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        "Upload failed. Please ensure you are signed in with a student account.";
      setStatusMessage({ type: "error", text: msg });
      toast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Upload Study Note"
      description="Share a PDF study guide or lecture summary with the NoteShare community."
      breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Upload Notes" }]}
    >
      <div className="max-w-2xl">
        <div className="neu-card p-5 sm:p-8">
          {statusMessage && (
            <div
              role={statusMessage.type === "error" ? "alert" : "status"}
              className={`mb-6 p-3.5 rounded-xl border text-sm font-medium break-anywhere ${
                statusMessage.type === "success"
                  ? "bg-[var(--color-success-soft)] border-[var(--color-success)]/30 text-[var(--color-success)]"
                  : "bg-[var(--color-error-soft)] border-[var(--color-error)]/30 text-[var(--color-error)]"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Drag-and-Drop Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={handleDrop}
              className={`neu-inset rounded-2xl p-6 sm:p-8 text-center transition-all duration-180 border-2 border-dashed ${
                isDragging
                  ? "border-primary bg-[var(--color-primary-soft)]"
                  : file
                  ? "border-primary/50"
                  : "border-border hover:border-secondary"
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
                <div className="w-14 h-14 rounded-2xl neu-surface-sm flex items-center justify-center text-primary">
                  {file ? <CheckCircle2 className="w-7 h-7" /> : <UploadCloud className="w-7 h-7" />}
                </div>

                {file ? (
                  <div className="neu-surface-sm px-3.5 py-2.5 rounded-xl inline-flex items-center gap-2.5 max-w-full min-w-0">
                    <FileText className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-semibold text-sm text-foreground truncate min-w-0 max-w-[180px] sm:max-w-xs">
                      {file.name}
                    </span>
                    <span className="text-xs text-foreground-muted shrink-0">
                      ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                    <button
                      type="button"
                      aria-label="Remove selected file"
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                      }}
                      className="neu-icon-btn w-8 h-8 shrink-0 text-[var(--color-error)]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-foreground text-sm sm:text-base">
                      Drag and drop your PDF here, or{" "}
                      <span className="text-primary underline underline-offset-2">browse</span>
                    </p>
                    <p className="text-xs text-foreground-muted mt-1">
                      PDF documents only, max file size 10MB
                    </p>
                  </div>
                )}
              </label>
            </div>

            {loading && (
              <div className="space-y-1.5" aria-live="polite">
                <div className="flex justify-between text-xs font-semibold text-foreground-muted">
                  <span>Uploading PDF...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full neu-inset overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-180"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <Input
                id="note-title"
                label="Title"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Calculus I Midterm"
              />
              <Input
                id="note-subject"
                label="Subject"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. Mathematics"
              />
              <Input
                id="note-university"
                label="University"
                name="university"
                required
                value={formData.university}
                onChange={handleChange}
                placeholder="e.g. UMT"
              />
              <Input
                id="note-department"
                label="Department"
                name="department"
                required
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
              />
              <div className="sm:col-span-2">
                <Input
                  id="note-semester"
                  label="Semester"
                  type="number"
                  min="1"
                  max="12"
                  name="semester"
                  required
                  value={formData.semester}
                  onChange={handleChange}
                  placeholder="e.g. 5"
                />
              </div>
            </div>

            <Textarea
              id="note-description"
              label="Description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief overview of the topics covered in these notes..."
            />

            <Button type="submit" loading={loading} size="lg" className="w-full">
              <UploadCloud className="w-5 h-5" aria-hidden="true" />
              {loading ? "Uploading Note..." : "Upload Note"}
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
