const EXPIRY_OPTIONS = {
  "10m": 10 * 60 * 1000,
  "30m": 30 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "6h": 6 * 60 * 60 * 1000,
  "12h": 12 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
};


const File = require("./models/File");
const cors = require("cors");
const bcrypt = require("bcrypt");
const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const app = express();

/* =====================
   SECURITY
===================== */

app.use(
  helmet({
    crossOriginResourcePolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (
        origin.endsWith(".vercel.app") ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:")
      ) {
        return cb(null, true);
      }
      return cb(null, false);
    },
  })
);

app.use(express.json());

/* =====================
   RATE LIMITING
===================== */

const uploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
});

const downloadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
});

/* =====================
   DATABASE
===================== */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });

/* =====================
   FILE UPLOAD
===================== */

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 50 * 1024 * 1024 },
});

/* =====================
   ROUTES
===================== */

// Health check (optional but harmless)
app.get("/", (req, res) => {
  res.send("LinkIt backend is running");
});

// Metadata
app.get("/meta/:filename", downloadLimiter, async (req, res) => {
  const file = await File.findOne({ filename: req.params.filename });
  if (!file) return res.status(404).json({ error: "Not found" });

  if (file.expiresAt && file.expiresAt < new Date()) {
    return res.status(410).json({ error: "Expired" });
  }

  res.json(file);
});

// Download
app.get("/download/:filename", downloadLimiter, async (req, res) => {
  const file = await File.findOne({ filename: req.params.filename });
  if (!file) return res.status(404).send("Not found");

  if (file.expiresAt && file.expiresAt < new Date()) {
    return res.status(410).send("Expired");
  }

  if (file.maxDownloads !== null && file.downloads >= file.maxDownloads) {
    return res.status(410).send("Limit reached");
  }

  if (file.password) {
    const ok = await bcrypt.compare(req.query.password || "", file.password);
    if (!ok) return res.status(403).send("Wrong password");
  }

  const filePath = path.join(__dirname, "uploads", file.filename);

  file.downloads += 1;
  await file.save();

  res.download(filePath, file.originalName);
});

// Upload
app.post("/upload", uploadLimiter, upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const hashedPassword = req.body.password
    ? await bcrypt.hash(req.body.password, 10)
    : null;

  const expiresAt = EXPIRY_OPTIONS[req.body.expiry]
    ? new Date(Date.now() + EXPIRY_OPTIONS[req.body.expiry])
    : null;

  const maxDownloads =
    parseInt(req.body.maxDownloads) >= 9999
      ? null
      : parseInt(req.body.maxDownloads);

  const file = await File.create({
    originalName: req.file.originalname,
    filename: req.file.filename,
    size: req.file.size,
    password: hashedPassword,
    expiresAt,
    maxDownloads,
    downloads: 0,
  });

  const frontendUrl = req.headers.origin || process.env.FRONTEND_URL || "https://linkit-zeta.vercel.app";
  res.json({
    message: "Upload successful",
    downloadLink: `${frontendUrl}/download/${file.filename}`,
    expiresAt,
    maxDownloads,
  });
});

/* =====================
   CLEANUP
===================== */

setInterval(async () => {
  const now = new Date();
  const files = await File.find({});

  for (const f of files) {
    if (f.expiresAt && f.expiresAt < now) {
      fs.unlink(path.join(__dirname, "uploads", f.filename), () => {});
      await f.deleteOne();
    }
  }
}, 60 * 1000);

/* =====================
   SERVER
===================== */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
