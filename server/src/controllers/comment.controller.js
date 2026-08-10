import Comment from "../models/comment.js";
import Note from "../models/note.js";

export const createComment = async (req, res) => {
    try {
        const { noteId, text } = req.body;

        const note = await Note.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        const comment = await Comment.create({
            note: noteId,
            user: req.user.id,
            text
        });

        res.status(201).json(comment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getCommentsByNote = async (req, res) => {
    try {
        const { noteId } = req.params;

        const comments = await Comment.find({ note: noteId })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(comments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        // Check if user is owner of the comment
        // Assuming req.user.id is string or ObjectId. 
        if (comment.user.toString() !== req.user.id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        await comment.deleteOne();

        res.status(200).json({ message: "Comment deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
