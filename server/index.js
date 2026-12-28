import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import multer from "multer";
import dbConnection from "./src/config/db.js";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import noteRoutes from "./src/routes/note.routes.js";
import commentRoutes from "./src/routes/comment.routes.js";
import downloadRoutes from "./src/routes/download.routes.js";
import reportRoutes from "./src/routes/report.routes.js";

dotenv.config();

const port = process.env.PORT || 5000;
const app = express();

app.disable("x-powered-by");

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const allowed = [
      process.env.FRONTEND_URL || "http://localhost:3000",
      "http://127.0.0.1:3000"
    ];
    if (allowed.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      const err = new Error("Not allowed by CORS");
      err.statusCode = 403;
      callback(err);
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Lightweight in-memory rate limiter for auth endpoints
const authHits = new Map();
const authRateLimiter = (req, res, next) => {
  if (process.env.NODE_ENV === "test") return next();
  const key = req.ip || "unknown";
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 50;

  const entry = authHits.get(key);
  if (!entry || now > entry.resetAt) {
    authHits.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }
  entry.count += 1;
  if (entry.count > maxRequests) {
    return res.status(429).json({ message: "Too many authentication attempts, please try again later" });
  }
  return next();
};

app.get("/api/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "ok" : "degraded",
    database: dbReady ? "connected" : "disconnected",
    uptime: Math.round(process.uptime())
  });
});

app.use("/api/auth", authRateLimiter, authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/note", noteRoutes);
app.use("/api/comment", commentRoutes);
app.use("/api/download", downloadRoutes);
app.use("/api/report", reportRoutes);

// 404 handler for unknown API routes
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File exceeds maximum allowed size of 10MB"
        : err.message;
    return res.status(400).json({ message });
  }

  const statusCode =
    err.statusCode ||
    (err.name === "ValidationError" || err.name === "CastError" ? 400 : 500);

  if (statusCode >= 500) {
    console.error(
      JSON.stringify({
        level: "error",
        method: req.method,
        path: req.originalUrl,
        statusCode,
        message: err.message
      })
    );
  }

  const responseMessage =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message || "Internal server error";

  res.status(statusCode).json({ message: responseMessage });
});

if (process.env.NODE_ENV !== "test") {
  dbConnection()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start server:", err.message);
      process.exit(1);
    });
}

export default app;
