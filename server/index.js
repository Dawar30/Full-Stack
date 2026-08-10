import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dbConnection from "./src/config/db.js";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import noteRoutes from "./src/routes/note.routes.js";
import commentRoutes from "./src/routes/comment.routes.js";
import downloadRoutes from "./src/routes/download.routes.js";
import reportRoutes from "./src/routes/report.routes.js";

dotenv.config();
dbConnection();

const port = 5000

const app = express();

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const allowed = [process.env.FRONTEND_URL || "http://localhost:3000", "http://127.0.0.1:3000"];
    if (allowed.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/note", noteRoutes);
app.use("/api/comment", commentRoutes);
app.use("/api/download", downloadRoutes);
app.use("/api/report", reportRoutes);

app.listen(port, () =>
    console.log(`Server running on http://localhost:${port}`)
);
