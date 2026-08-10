import express from "express";
import { protect, isAdmin } from "../middleware/auth.js";
import { getAllUsers, getUserById, updateUser, deleteUser } from "../controllers/user.controller.js";

const router = express.Router();

// Admin only routes
router.get("/", protect, isAdmin, getAllUsers);
router.delete("/:id", protect, isAdmin, deleteUser);

// Authenticated user routes (can update own profile or admin can update any)
router.get("/:id", protect, getUserById);
router.put("/:id", protect, updateUser);

export default router;
