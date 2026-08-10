import Note from "../models/note.js";
import Download from "../models/download.js";
import https from "https";

export const downloadNote = async (req, res) => {
    try {
        const { id } = req.params;

        const note = await Note.findById(id);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        // Check if note is approved
        if (note.status !== "approved") {
            return res.status(403).json({ message: "This note is not available for download" });
        }

        // Track download
        await Download.create({
            note: note._id,
            user: req.user ? req.user.id : undefined,
            ipAddress: req.ip
        });

        // Increment download count
        note.downloads = (note.downloads || 0) + 1;
        await note.save();

        // Stream the file from Cloudinary to the client
        https.get(note.fileUrl, (fileStream) => {
            // Set headers to force download and define filename
            res.setHeader('Content-Type', 'application/pdf');
            // Sanitize filename to prevent header errors
            const safeTitle = note.title.replace(/[^a-zA-Z0-9-_ ]/g, "").trim();
            res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.pdf"`);

            fileStream.pipe(res);
        }).on('error', (err) => {
            console.error("File stream error:", err);
            res.status(500).json({ message: "Failed to retrieve file" });
        });

    } catch (err) {
        console.error("Download error:", err);
        res.status(500).json({ error: err.message });
    }
};
