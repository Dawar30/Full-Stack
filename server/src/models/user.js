import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student"
        },

        avatar: {
            type: String
        },

        bookmarks: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Note"
            }
        ],

        isVerified: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);
