import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 200 },

        description: { type: String, trim: true, maxlength: 2000 },

        subject: { type: String, required: true, trim: true, maxlength: 100 },

        semester: { type: Number, required: true, min: 1, max: 12 },

        university: { type: String, trim: true, maxlength: 150 },

        department: { type: String, trim: true, maxlength: 150 },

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

        rejectionReason: {
            type: String,
            default: null
        },

        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

        downloads: { type: Number, default: 0, min: 0 }
    },
    { timestamps: true }
);

noteSchema.index({ status: 1, createdAt: -1 });
noteSchema.index({ uploadedBy: 1, createdAt: -1 });
noteSchema.index({ subject: 1, status: 1 });

export default mongoose.model("Note", noteSchema);
