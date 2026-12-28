import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/user.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find({}).sort({ createdAt: -1 });
        res.status(200).json(users);
    } catch (err) {
        next(err);
    }
};

export const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        const isOwnProfile = id === req.user.id;
        const isAdmin = req.user.role === "admin";
        if (!isOwnProfile && !isAdmin) {
            return res.status(403).json({ message: "Not authorized to view this profile" });
        }

        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json(user);
    } catch (err) {
        next(err);
    }
};

export const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        const { name, email, password, role, avatar } = req.body;

        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const isOwnProfile = user._id.toString() === req.user.id;
        const isAdmin = req.user.role === "admin";

        if (!isOwnProfile && !isAdmin) {
            return res.status(403).json({ message: "Not authorized to update this user" });
        }

        if (typeof name === "string" && name.trim()) {
            user.name = name.trim();
        }

        if (typeof email === "string" && email.trim()) {
            const normalizedEmail = email.trim().toLowerCase();
            if (!EMAIL_REGEX.test(normalizedEmail)) {
                return res.status(400).json({ message: "Invalid email format" });
            }
            const emailExists = await User.findOne({ email: normalizedEmail, _id: { $ne: id } });
            if (emailExists) {
                return res.status(400).json({ message: "Email already in use" });
            }
            user.email = normalizedEmail;
        }

        if (typeof avatar === "string") user.avatar = avatar.trim();

        if (role && isAdmin) {
            if (!["student", "admin"].includes(role)) {
                return res.status(400).json({ message: "Invalid role" });
            }
            user.role = role;
        }

        if (password) {
            if (typeof password !== "string" || password.length < 6) {
                return res.status(400).json({ message: "Password must be at least 6 characters" });
            }
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save();

        const updatedUser = await User.findById(id);
        res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });
    } catch (err) {
        next(err);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (user._id.toString() === req.user.id) {
            return res.status(400).json({ message: "Cannot delete yourself" });
        }

        await user.deleteOne();
        res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
        next(err);
    }
};
