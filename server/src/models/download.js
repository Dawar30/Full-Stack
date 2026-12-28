import mongoose from "mongoose";

const downloadSchema = new mongoose.Schema(
    {
        note: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Note",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        ipAddress: {
            type: String
        }
    },
    { timestamps: true }
);

downloadSchema.index({ note: 1, createdAt: -1 });

export default mongoose.model("Download", downloadSchema);
