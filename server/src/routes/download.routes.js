import express from "express";
import { downloadNote } from "../controllers/download.controller.js";
// Optional: import { optionalAuth } from "../middleware/auth.js"; // If we want to track users

const router = express.Router();

router.get("/:id", downloadNote);

export default router;
