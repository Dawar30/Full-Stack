import mongoose from "mongoose";
import Report from "../models/report.js";
import Note from "../models/note.js";

const VALID_REASONS = ["spam", "wrong-content", "copyright", "other"];

export const createReport = async (req, res, next) => {
    try {
        const { noteId, reason } = req.body;
        const message = typeof req.body.message === "string" ? req.body.message.trim() : "";

        if (!noteId || !mongoose.Types.ObjectId.isValid(noteId)) {
            return res.status(400).json({ message: "Valid noteId is required" });
        }

        if (!VALID_REASONS.includes(reason)) {
            return res.status(400).json({ message: "Invalid report reason" });
        }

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
        next(err);
    }
};

export const getReports = async (req, res, next) => {
    try {
        const reports = await Report.find()
            .populate("note", "title fileUrl")
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(reports);
    } catch (err) {
        next(err);
    }
};

export const resolveReport = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid report ID" });
        }

        const report = await Report.findByIdAndUpdate(
            req.params.id,
            { status: "resolved" },
            { new: true }
        );

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        res.status(200).json({ message: "Report resolved", report });
    } catch (err) {
        next(err);
    }
};
