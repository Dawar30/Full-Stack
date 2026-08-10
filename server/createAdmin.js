
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./src/models/user.js";
import dbConnection from "./src/config/db.js";

dotenv.config();

const createAdmin = async () => {
    try {
        await dbConnection();

        const name = "Admin User";
        const email = "admin@example.com";
        const password = "adminpassword123";

        const userExists = await User.findOne({ email });
        if (userExists) {
            console.log("⚠️  Admin user already exists");
            process.exit(0);
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const admin = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("✅ Admin user created successfully!");
        console.log(`📧 Email: ${email}`);
        console.log(`🔑 Password: ${password}`);

        process.exit(0);
    } catch (error) {
        console.error("❌ Error creating admin:", error);
        process.exit(1);
    }
};

createAdmin();
