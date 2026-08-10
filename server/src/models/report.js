import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
    {
        note: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Note",
            required: true
        },

        reportedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        reason: {
            type: String,
            enum: ["spam", "wrong-content", "copyright", "other"],
            required: true
        },

        message: {
            type: String
        },

        status: {
            type: String,
            enum: ["pending", "resolved"],
            default: "pending"
        }
    },
    { timestamps: true }
);

export default mongoose.model("Report", reportSchema);
