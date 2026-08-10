import express from "express";
import { createReport, getReports, resolveReport } from "../controllers/report.controller.js";
import { protect, isAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, createReport);
router.get("/", protect, isAdmin, getReports);
router.patch("/:id/resolve", protect, isAdmin, resolveReport);

export default router;
