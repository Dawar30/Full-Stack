import express from "express";
import {
    uploadNote,
    getNotes,
    getPendingNotes,
    getAllNotes,
    approveNote,
    rejectNote,
    deleteNote,
    likeNote,
    getStats
} from "../controllers/note.controller.js";
import { protect, isAdmin, isStudent } from "../middleware/auth.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.post("/", protect, isStudent, upload.single("file"), uploadNote);
router.get("/", getNotes);
router.get("/stats", protect, isAdmin, getStats);
router.get("/all", protect, isAdmin, getAllNotes); // New Admin Route
router.get("/pending", protect, isAdmin, getPendingNotes);

router.patch("/:id/approve", protect, isAdmin, approveNote);
router.patch("/:id/reject", protect, isAdmin, rejectNote);
router.patch("/:id/like", protect, likeNote);
router.delete("/:id", protect, isAdmin, deleteNote); // New Admin Route

export default router;
