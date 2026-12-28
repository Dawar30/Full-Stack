import mongoose from "mongoose";
import fs from "fs";
import Note from "../models/note.js";
import Comment from "../models/comment.js";
import Download from "../models/download.js";
import Report from "../models/report.js";
import User from "../models/user.js";
import cloudinary from "../utils/cloudinary.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isPdfFile = (filePath) => {
  const fd = fs.openSync(filePath, "r");
  try {
    const buffer = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, buffer, 0, 5, 0);
    return bytesRead === 5 && buffer.toString("ascii") === "%PDF-";
  } finally {
    fs.closeSync(fd);
  }
};

export const uploadNote = async (req, res, next) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const subject = typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const university = typeof req.body.university === "string" ? req.body.university.trim() : "";
    const department = typeof req.body.department === "string" ? req.body.department.trim() : "";
    const semesterNum = Number(req.body.semester);

    if (!req.file) {
      return res.status(400).json({ message: "PDF file is required" });
    }

    if (!title || !subject || !Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 12) {
      return res.status(400).json({
        message: "Valid title, subject, and semester (1-12) are required"
      });
    }

    if (!isPdfFile(req.file.path)) {
      return res.status(400).json({ message: "Invalid PDF file content" });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "raw"
    });

    const note = await Note.create({
      title,
      description,
      subject,
      semester: semesterNum,
      university,
      department,
      fileUrl: result.secure_url,
      filePublicId: result.public_id,
      uploadedBy: req.user.id
    });

    res.status(201).json({
      message: "Note uploaded, awaiting approval",
      note
    });
  } catch (err) {
    next(err);
  } finally {
    if (req.file?.path) {
      fs.unlink(req.file.path, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting temp file:", err.message);
        }
      });
    }
  }
};

export const getNotes = async (req, res, next) => {
  try {
    const parsedPage = parseInt(req.query.page, 10);
    const parsedLimit = parseInt(req.query.limit, 10);
    const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
    const limit = Number.isFinite(parsedLimit) && parsedLimit >= 1 ? Math.min(parsedLimit, 50) : 9;
    const skip = (page - 1) * limit;

    const { subject, semester, university, department, sort, search } = req.query;
    const filter = { status: "approved" };

    if (typeof search === "string" && search.trim()) {
      const safeSearch = escapeRegex(search.trim().slice(0, 100));
      const searchRegex = new RegExp(safeSearch, "i");
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { subject: searchRegex },
        { university: searchRegex },
        { department: searchRegex }
      ];
    }

    if (typeof subject === "string" && subject.trim()) filter.subject = subject.trim();
    if (semester !== undefined && semester !== "") {
      const semNum = Number(semester);
      if (!Number.isInteger(semNum) || semNum < 1 || semNum > 12) {
        return res.status(400).json({ message: "Invalid semester filter" });
      }
      filter.semester = semNum;
    }
    if (typeof university === "string" && university.trim()) filter.university = university.trim();
    if (typeof department === "string" && department.trim()) filter.department = department.trim();

    let notes;
    if (sort === "likes") {
      notes = await Note.aggregate([
        { $match: filter },
        { $addFields: { likesCount: { $size: { $ifNull: ["$likes", []] } } } },
        { $sort: { likesCount: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "uploadedBy",
            foreignField: "_id",
            pipeline: [{ $project: { name: 1, university: 1, department: 1 } }],
            as: "uploadedBy"
          }
        },
        { $unwind: { path: "$uploadedBy", preserveNullAndEmptyArrays: true } }
      ]);
    } else {
      const sortOption = sort === "downloads" ? { downloads: -1, createdAt: -1 } : { createdAt: -1 };
      notes = await Note.find(filter)
        .populate("uploadedBy", "name university department")
        .sort(sortOption)
        .skip(skip)
        .limit(limit);
    }

    const total = await Note.countDocuments(filter);

    res.status(200).json({
      page,
      totalPages: Math.ceil(total / limit),
      totalNotes: total,
      notes
    });
  } catch (err) {
    next(err);
  }
};

export const getPendingNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ status: "pending" })
      .populate("uploadedBy", "name email university department")
      .sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (err) {
    next(err);
  }
};

export const approveNote = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { status: "approved", rejectionReason: null },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({
      message: "Note approved successfully",
      note
    });
  } catch (err) {
    next(err);
  }
};

export const rejectNote = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const reason = typeof req.body?.reason === "string" && req.body.reason.trim()
      ? req.body.reason.trim().slice(0, 500)
      : "Rejected by admin";

    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { status: "rejected", rejectionReason: reason },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({
      message: "Note rejected",
      note
    });
  } catch (err) {
    next(err);
  }
};

export const likeNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const userObjectId = new mongoose.Types.ObjectId(req.user.id);

    // Atomic toggle: remove if present, otherwise add uniquely
    const unliked = await Note.findOneAndUpdate(
      { _id: id, status: "approved", likes: userObjectId },
      { $pull: { likes: userObjectId } },
      { new: true }
    );

    if (unliked) {
      return res.status(200).json(unliked.likes);
    }

    const liked = await Note.findOneAndUpdate(
      { _id: id, status: "approved" },
      { $addToSet: { likes: userObjectId } },
      { new: true }
    );

    if (liked) {
      return res.status(200).json(liked.likes);
    }

    const exists = await Note.findById(id).select("status");
    if (!exists) {
      return res.status(404).json({ message: "Note not found" });
    }
    return res.status(403).json({ message: "Only approved notes can be liked" });
  } catch (err) {
    next(err);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const [totalNotes, pendingNotes, approvedNotes, rejectedNotes] = await Promise.all([
      Note.countDocuments(),
      Note.countDocuments({ status: "pending" }),
      Note.countDocuments({ status: "approved" }),
      Note.countDocuments({ status: "rejected" })
    ]);

    res.status(200).json({
      totalNotes,
      pendingNotes,
      approvedNotes,
      rejectedNotes
    });
  } catch (err) {
    next(err);
  }
};

export const getAllNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({})
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    next(err);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.filePublicId) {
      try {
        await cloudinary.uploader.destroy(note.filePublicId, { resource_type: "raw" });
      } catch (cloudErr) {
        console.error("Cloudinary delete warning:", cloudErr.message);
      }
    }

    await Promise.all([
      Comment.deleteMany({ note: note._id }),
      Download.deleteMany({ note: note._id }),
      Report.deleteMany({ note: note._id }),
      User.updateMany({ bookmarks: note._id }, { $pull: { bookmarks: note._id } }),
      note.deleteOne()
    ]);

    res.status(200).json({ message: "Note deleted successfully" });
  } catch (err) {
    next(err);
  }
};
