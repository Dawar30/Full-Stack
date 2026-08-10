import Report from "../models/report.js";
import Note from "../models/note.js";

export const createReport = async (req, res) => {
    try {
        const { noteId, reason, message } = req.body;

        const note = await Note.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        const report = await Report.create({
            note: noteId,
            reportedBy: req.user.id,
            reason,
            message
        });

        res.status(201).json({
            message: "Report submitted successfully",
            report
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate("note", "title fileUrl")
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(reports);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const resolveReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        report.status = "resolved";
        await report.save();

        res.status(200).json({ message: "Report resolved" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
