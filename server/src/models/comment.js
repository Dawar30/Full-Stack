import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
    {
        note: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Note",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        text: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
);

export default mongoose.model("Comment", commentSchema);
