import mongoose from "mongoose";
import https from "https";
import http from "http";
import Note from "../models/note.js";
import Download from "../models/download.js";

export const downloadNote = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid note ID" });
        }

        const note = await Note.findById(id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        const isOwnerOrAdmin =
            req.user &&
            (req.user.role === "admin" || note.uploadedBy?.toString() === req.user.id);

        if (note.status !== "approved" && !isOwnerOrAdmin) {
            return res.status(403).json({ message: "This note is not available for download" });
        }

        if (!note.fileUrl) {
            return res.status(404).json({ message: "File URL not found for this note" });
        }

        const client = note.fileUrl.startsWith("https://") ? https : http;

        client.get(note.fileUrl, async (fileStream) => {
            if (fileStream.statusCode !== 200) {
                fileStream.resume();
                if (!res.headersSent) {
                    return res.status(502).json({ message: "Failed to retrieve file from storage" });
                }
                return;
            }

            try {
                await Promise.all([
                    Download.create({
                        note: note._id,
                        user: req.user ? req.user.id : undefined,
                        ipAddress: req.ip
                    }),
                    Note.findByIdAndUpdate(note._id, { $inc: { downloads: 1 } })
                ]);
            } catch (trackErr) {
                console.error("Download tracking error:", trackErr.message);
            }

            const safeTitle = note.title.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "note";
            res.setHeader("Content-Type", "application/pdf");
            res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.pdf"`);
            res.setHeader("X-Content-Type-Options", "nosniff");

            fileStream.on("error", (streamErr) => {
                console.error("File stream error:", streamErr.message);
                if (!res.headersSent) {
                    res.status(500).json({ message: "Failed to stream file" });
                } else {
                    res.end();
                }
            });

            fileStream.pipe(res);
        }).on("error", (err) => {
            console.error("Storage request error:", err.message);
            if (!res.headersSent) {
                res.status(502).json({ message: "Failed to retrieve file from storage" });
            }
        });
    } catch (err) {
        next(err);
    }
};
