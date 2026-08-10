import bcrypt from "bcryptjs";
import User from "../models/user.js";
import { generateToken } from "../utils/token.js";

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const { admin } = req.query; // Check for admin query parameter

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({ message: "Email already registered" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Set role based on query parameter
        const role = admin === "true" ? "admin" : "student";

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        const token = generateToken({
            id: user._id,
            role: user.role
        });

        res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Registration failed" });
        console.log(error)
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken({
            id: user._id,
            role: user.role
        });

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Login failed" });
    }
};

