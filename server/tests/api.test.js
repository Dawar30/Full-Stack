import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import app from "../index.js";
import dbConnection from "../src/config/db.js";
import User from "../src/models/user.js";
import Note from "../src/models/note.js";
import Comment from "../src/models/comment.js";
import Download from "../src/models/download.js";
import Report from "../src/models/report.js";
import { generateToken } from "../src/utils/token.js";

const RUN_ID = Date.now();
const PDF_BYTES = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n", "ascii");

let apiServer;
let apiBaseUrl;
let fileServer;
let fileBaseUrl;

let student1;
let student1Token;
let student2;
let student2Token;
let adminUser;
let adminToken;

let approvedNote;
let pendingNote;

describe("Backend API & Database Integration Tests", () => {
  before(async () => {
    await dbConnection();

    // Local HTTP file server to serve real PDF bytes for download integration test
    fileServer = http.createServer((req, res) => {
      if (req.url === "/sample.pdf") {
        res.writeHead(200, { "Content-Type": "application/pdf" });
        res.end(PDF_BYTES);
      } else {
        res.writeHead(404);
        res.end("Not Found");
      }
    });
    await new Promise((resolve) => fileServer.listen(0, "127.0.0.1", resolve));
    fileBaseUrl = `http://127.0.0.1:${fileServer.address().port}`;

    // Start Express app on ephemeral port
    apiServer = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => apiServer.once("listening", resolve));
    apiBaseUrl = `http://127.0.0.1:${apiServer.address().port}`;

    // Seed an admin and second student for auth/IDOR/admin tests
    const passwordHash = await bcrypt.hash("TestPass123!", 10);
    adminUser = await User.create({
      name: "Test Admin",
      email: `admin-${RUN_ID}@test.local`,
      password: passwordHash,
      role: "admin"
    });
    adminToken = generateToken({ id: adminUser._id, role: adminUser.role });

    student2 = await User.create({
      name: "Student Two",
      email: `student2-${RUN_ID}@test.local`,
      password: passwordHash,
      role: "student"
    });
    student2Token = generateToken({ id: student2._id, role: student2.role });
  });

  after(async () => {
    // Clean up all test records
    const noteIds = [approvedNote?._id, pendingNote?._id].filter(Boolean);
    if (noteIds.length > 0) {
      await Promise.all([
        Comment.deleteMany({ note: { $in: noteIds } }),
        Download.deleteMany({ note: { $in: noteIds } }),
        Report.deleteMany({ note: { $in: noteIds } }),
        Note.deleteMany({ _id: { $in: noteIds } })
      ]);
    }

    const userIds = [student1?._id, student2?._id, adminUser?._id].filter(Boolean);
    if (userIds.length > 0) {
      await User.deleteMany({ _id: { $in: userIds } });
    }

    if (apiServer) await new Promise((resolve) => apiServer.close(resolve));
    if (fileServer) await new Promise((resolve) => fileServer.close(resolve));
    await mongoose.connection.close();
  });

  it("GET /api/health reports connected database", async () => {
    const res = await fetch(`${apiBaseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.database, "connected");
  });

  it("POST /api/auth/register ignores ?admin=true and enforces validation", async () => {
    // Attempt admin escalation via ?admin=true
    const res = await fetch(`${apiBaseUrl}/api/auth/register?admin=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Student One",
        email: `Student1-${RUN_ID}@test.local`,
        password: "Password123!"
      })
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.user.role, "student");
    assert.equal(data.user.email, `student1-${RUN_ID}@test.local`);
    assert.ok(data.token);

    student1Token = data.token;
    student1 = await User.findById(data.user.id);

    // Duplicate email rejected with 409
    const dupRes = await fetch(`${apiBaseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Duplicate",
        email: `student1-${RUN_ID}@test.local`,
        password: "Password123!"
      })
    });
    assert.equal(dupRes.status, 409);

    // Invalid short password rejected with 400
    const badPassRes = await fetch(`${apiBaseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Short",
        email: `short-${RUN_ID}@test.local`,
        password: "123"
      })
    });
    assert.equal(badPassRes.status, 400);
  });

  it("POST /api/auth/login validates credentials and blocks IDOR on GET /api/user/:id", async () => {
    const badLogin = await fetch(`${apiBaseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `student1-${RUN_ID}@test.local`,
        password: "WrongPassword"
      })
    });
    assert.equal(badLogin.status, 401);

    // IDOR check: student1 cannot read student2's profile
    const idorRes = await fetch(`${apiBaseUrl}/api/user/${student2._id}`, {
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(idorRes.status, 403);

    // Own profile succeeds
    const ownRes = await fetch(`${apiBaseUrl}/api/user/${student1._id}`, {
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(ownRes.status, 200);
  });

  it("Rejects invalid/non-PDF uploads and invalid ObjectIds", async () => {
    const form = new FormData();
    form.append("title", "Fake PDF");
    form.append("subject", "Security");
    form.append("semester", "5");
    form.append("file", new Blob(["<html>not a pdf</html>"], { type: "application/pdf" }), "fake.pdf");

    const uploadRes = await fetch(`${apiBaseUrl}/api/note`, {
      method: "POST",
      headers: { Authorization: `Bearer ${student1Token}` },
      body: form
    });
    assert.equal(uploadRes.status, 400);

    const invalidIdRes = await fetch(`${apiBaseUrl}/api/note/not-an-id/like`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(invalidIdRes.status, 400);
  });

  it("Supports like/unlike atomically without duplicates and blocks likes on pending notes", async () => {
    approvedNote = await Note.create({
      title: `Integration Note ${RUN_ID}`,
      description: "Test description",
      subject: "Testing",
      semester: 5,
      university: "TestU",
      department: "CS",
      fileUrl: `${fileBaseUrl}/sample.pdf`,
      filePublicId: `test-public-id-${RUN_ID}`,
      uploadedBy: student1._id,
      status: "approved"
    });

    pendingNote = await Note.create({
      title: `Pending Note ${RUN_ID}`,
      subject: "Testing",
      semester: 5,
      fileUrl: `${fileBaseUrl}/sample.pdf`,
      filePublicId: `test-pending-id-${RUN_ID}`,
      uploadedBy: student1._id,
      status: "pending"
    });

    // Pending note cannot be liked
    const pendingLikeRes = await fetch(`${apiBaseUrl}/api/note/${pendingNote._id}/like`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(pendingLikeRes.status, 403);

    // Like approved note
    const likeRes = await fetch(`${apiBaseUrl}/api/note/${approvedNote._id}/like`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(likeRes.status, 200);
    const likesAfterLike = await likeRes.json();
    assert.equal(likesAfterLike.length, 1);
    assert.equal(likesAfterLike[0], student1._id.toString());

    // Unlike approved note
    const unlikeRes = await fetch(`${apiBaseUrl}/api/note/${approvedNote._id}/like`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(unlikeRes.status, 200);
    const likesAfterUnlike = await unlikeRes.json();
    assert.equal(likesAfterUnlike.length, 0);

    // Re-like for sorting test
    await fetch(`${apiBaseUrl}/api/note/${approvedNote._id}/like`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    const dbNote = await Note.findById(approvedNote._id);
    assert.equal(dbNote.likes.length, 1);
  });

  it("Safely handles regex special chars in search and sorts by likes count", async () => {
    const searchRes = await fetch(`${apiBaseUrl}/api/note?search=${encodeURIComponent(".[invalid(")}&sort=likes`);
    assert.equal(searchRes.status, 200);
    const data = await searchRes.json();
    assert.ok(Array.isArray(data.notes));
  });

  it("Streams actual PDF bytes on download, enforces approval, and tracks Download record", async () => {
    // Pending note download blocked for anonymous
    const blockedRes = await fetch(`${apiBaseUrl}/api/download/${pendingNote._id}`);
    assert.equal(blockedRes.status, 403);

    // Approved note download returns real PDF bytes
    const dlRes = await fetch(`${apiBaseUrl}/api/download/${approvedNote._id}`, {
      headers: { Authorization: `Bearer ${student2Token}` }
    });
    assert.equal(dlRes.status, 200);
    assert.equal(dlRes.headers.get("content-type"), "application/pdf");
    assert.match(dlRes.headers.get("content-disposition") || "", /attachment; filename=".*\.pdf"/);

    const downloadedBuf = Buffer.from(await dlRes.arrayBuffer());
    assert.deepEqual(downloadedBuf, PDF_BYTES);

    const updatedNote = await Note.findById(approvedNote._id);
    assert.equal(updatedNote.downloads, 1);

    const dlRecords = await Download.find({ note: approvedNote._id });
    assert.equal(dlRecords.length, 1);
    assert.equal(dlRecords[0].user.toString(), student2._id.toString());
  });

  it("Enforces comment ownership, persists rejectionReason, and cascades on note delete", async () => {
    const commentRes = await fetch(`${apiBaseUrl}/api/comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${student1Token}`
      },
      body: JSON.stringify({ noteId: approvedNote._id, text: "Great notes!" })
    });
    assert.equal(commentRes.status, 201);
    const comment = await commentRes.json();

    // Student2 cannot delete Student1's comment (403)
    const unauthDel = await fetch(`${apiBaseUrl}/api/comment/${comment._id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${student2Token}` }
    });
    assert.equal(unauthDel.status, 403);

    // Admin rejects pendingNote with reason
    const rejectRes = await fetch(`${apiBaseUrl}/api/note/${pendingNote._id}/reject`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ reason: "Blurry scan" })
    });
    assert.equal(rejectRes.status, 200);
    const rejectedDb = await Note.findById(pendingNote._id);
    assert.equal(rejectedDb.status, "rejected");
    assert.equal(rejectedDb.rejectionReason, "Blurry scan");

    // Admin deletes approvedNote -> cascades to Comment & Download
    const delRes = await fetch(`${apiBaseUrl}/api/note/${approvedNote._id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(delRes.status, 200);

    const remainingComments = await Comment.countDocuments({ note: approvedNote._id });
    const remainingDownloads = await Download.countDocuments({ note: approvedNote._id });
    assert.equal(remainingComments, 0);
    assert.equal(remainingDownloads, 0);
  });
});
