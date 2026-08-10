import Note from "../models/note.js";
import cloudinary from "../utils/cloudinary.js";
import fs from "fs";

export const uploadNote = async (req, res) => {
  try {
    const {
      title,
      description,
      subject,
      semester,
      university,
      department
    } = req.body;

    if (!req.file)
      return res.status(400).json({ message: "PDF required" });

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "raw"
    });

    const note = await Note.create({
      title,
      description,
      subject,
      semester,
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
    res.status(500).json({ error: err.message });
  } finally {
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
    }
  }
};


export const getNotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;

    const {
      subject,
      semester,
      university,
      department,
      sort,
      search
    } = req.query;

    // Base condition
    const filter = { status: "approved" };

    // Search functionality - search across multiple fields
    if (search) {
      const searchRegex = new RegExp(search, "i"); // case-insensitive
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { subject: searchRegex },
        { university: searchRegex },
        { department: searchRegex }
      ];
    }

    // Dynamic filters
    if (subject) filter.subject = subject;
    if (semester) filter.semester = Number(semester);
    if (university) filter.university = university;
    if (department) filter.department = department;

    // Sorting logic
    let sortOption = { createdAt: -1 }; // default newest

    if (sort === "downloads") sortOption = { downloads: -1 };
    if (sort === "likes") sortOption = { likes: -1 };

    // Fetch notes and total in sequence to avoid build-time prerendering/parsing issues
    const notes = await Note.find(filter)
      .populate("uploadedBy", "name university department")
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    const total = await Note.countDocuments(filter);

    res.status(200).json({
      page,
      totalPages: Math.ceil(total / limit),
      totalNotes: total,
      notes
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getPendingNotes = async (req, res) => {
  try {
    const notes = await Note.find({ status: "pending" })
      .populate("uploadedBy", "name email university department")
      .sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const approveNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note)
      return res.status(404).json({ message: "Note not found" });

    note.status = "approved";
    note.rejectionReason = null;
    await note.save();

    res.status(200).json({
      message: "Note approved successfully"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const rejectNote = async (req, res) => {
  try {
    const { reason } = req.body;

    const note = await Note.findById(req.params.id);

    if (!note)
      return res.status(404).json({ message: "Note not found" });

    note.status = "rejected";
    await note.save();

    res.status(200).json({
      message: "Note rejected"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const likeNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    // Check if note has already been liked
    if (note.likes.includes(req.user.id)) {
      // Unlike
      note.likes = note.likes.filter(
        (id) => id.toString() !== req.user.id
      );
    } else {
      // Like
      note.likes.push(req.user.id);
    }

    await note.save();

    res.status(200).json(note.likes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const totalNotes = await Note.countDocuments();
    const pendingNotes = await Note.countDocuments({ status: "pending" });
    const approvedNotes = await Note.countDocuments({ status: "approved" });
    const rejectedNotes = await Note.countDocuments({ status: "rejected" });

    res.status(200).json({
      totalNotes,
      pendingNotes,
      approvedNotes,
      rejectedNotes
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find({})
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });

    // Optional: Delete from Cloudinary if needed (requires public_id)
    if (note.filePublicId) {
      await cloudinary.uploader.destroy(note.filePublicId, { resource_type: 'raw' });
    }

    await note.deleteOne();
    res.status(200).json({ message: "Note deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

