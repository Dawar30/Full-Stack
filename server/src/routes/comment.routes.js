import express from "express";
import { createComment, getCommentsByNote, deleteComment } from "../controllers/comment.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, createComment);
router.get("/:noteId", getCommentsByNote);
router.delete("/:id", protect, deleteComment);

export default router;
