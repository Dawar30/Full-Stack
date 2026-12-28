import mongoose from "mongoose";
import Comment from "../models/comment.js";
import Note from "../models/note.js";

export const createComment = async (req, res, next) => {
    try {
        const { noteId } = req.body;
        const text = typeof req.body.text === "string" ? req.body.text.trim() : "";

        if (!noteId || !mongoose.Types.ObjectId.isValid(noteId)) {
            return res.status(400).json({ message: "Valid noteId is required" });
        }

        if (!text) {
            return res.status(400).json({ message: "Comment text is required" });
        }

        const note = await Note.findById(noteId);
        if (!note || note.status !== "approved") {
            return res.status(404).json({ message: "Note not found" });
        }

        const comment = await Comment.create({
            note: noteId,
            user: req.user.id,
            text
        });

        res.status(201).json(comment);
    } catch (err) {
        next(err);
    }
};

export const getCommentsByNote = async (req, res, next) => {
    try {
        const { noteId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(noteId)) {
            return res.status(400).json({ message: "Invalid note ID" });
        }

        const comments = await Comment.find({ note: noteId })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(comments);
    } catch (err) {
        next(err);
    }
};

export const deleteComment = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid comment ID" });
        }

        const comment = await Comment.findById(req.params.id);
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        const isOwner = comment.user.toString() === req.user.id;
        const isAdmin = req.user.role === "admin";
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "Not authorized to delete this comment" });
        }

        await comment.deleteOne();
        res.status(200).json({ message: "Comment deleted" });
    } catch (err) {
        next(err);
    }
};
