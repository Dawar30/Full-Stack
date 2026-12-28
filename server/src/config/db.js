import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const dbConnection = async () => {
    if (!process.env.mongoDB_URI) {
        throw new Error("mongoDB_URI environment variable is missing");
    }
    try {
        const conn = await mongoose.connect(process.env.mongoDB_URI, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

export default dbConnection;
