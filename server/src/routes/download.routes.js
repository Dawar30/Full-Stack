import express from "express";
import { downloadNote } from "../controllers/download.controller.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/:id", optionalAuth, downloadNote);

export default router;
