import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },

        description: { type: String },

        subject: { type: String, required: true },

        semester: { type: Number, required: true },

        university: { type: String },

        department: { type: String },

        fileUrl: { type: String, required: true }, // PDF (Cloudinary)

        filePublicId: { type: String, required: true }, // for delete

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

        downloads: { type: Number, default: 0 }
    },
    { timestamps: true }
);

export default mongoose.model("Note", noteSchema);
