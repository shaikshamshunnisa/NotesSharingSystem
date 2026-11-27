const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
require("dotenv").config();

const db = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const allowedExtensions = new Set([".pdf", ".doc", ".docx", ".ppt", ".pptx", ".txt"]);
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomUUID()}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 *  1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension)) {
      return callback(new Error("Only PDF, DOC, DOCX, PPT, PPTX and TXT files are allowed."));
    }
    callback(null, true);
  }
});

function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

app.get("/api/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Database connection failed." });
  }
});

app.get("/api/notes", async (req, res) => {
  try {
    const search = cleanText(req.query.search, 100);
    const category = cleanText(req.query.category, 60);
    let sql = `SELECT id, title, subject, category, description, original_name,
                      uploaded_by, created_at
               FROM notes WHERE 1 = 1`;
    const params = [];

    if (search) {
      sql += " AND (title LIKE ? OR subject LIKE ? OR description LIKE ? OR uploaded_by LIKE ?)";
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }
    if (category && category !== "All") {
      sql += " AND category = ?";
      params.push(category);
    }
    sql += " ORDER BY created_at DESC";

    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (error) {
    console.error("List notes error:", error.message);
    res.status(500).json({ message: "Could not load notes." });
  }
});

app.post("/api/notes", (req, res, next) => {
  upload.single("noteFile")(req, res, (error) => {
    if (error) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "File is too large. Maximum size is 10 MB."
        : error.message;
      return res.status(400).json({ message });
    }
    next();
  });
}, async (req, res) => {
  let savedFilePath = req.file ? path.join(uploadDir, req.file.filename) : null;
  try {
    const title = cleanText(req.body.title, 120);
    const subject = cleanText(req.body.subject, 80);
    const category = cleanText(req.body.category, 60);
    const description = cleanText(req.body.description, 500);
    const uploadedBy = cleanText(req.body.uploadedBy, 80);

    if (!title || !subject || !category || !uploadedBy || !req.file) {
      if (savedFilePath && fs.existsSync(savedFilePath)) fs.unlinkSync(savedFilePath);
      return res.status(400).json({
        message: "Please complete all required fields and choose a file."
      });
    }

    const sql = `INSERT INTO notes
      (title, subject, category, description, original_name, stored_name, uploaded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const [result] = await db.execute(sql, [
      title, subject, category, description,
      path.basename(req.file.originalname), req.file.filename, uploadedBy
    ]);

    res.status(201).json({
      message: "Note uploaded successfully.",
      id: result.insertId
    });
  } catch (error) {
    if (savedFilePath && fs.existsSync(savedFilePath)) fs.unlinkSync(savedFilePath);
    console.error("Upload note error:", error.message);
    res.status(500).json({ message: "Could not save the note." });
  }
});

app.get("/api/notes/:id/download", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid note ID." });
    }

    const [rows] = await db.execute(
      "SELECT original_name, stored_name FROM notes WHERE id = ?",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Note not found." });
    }

    const filePath = path.join(uploadDir, path.basename(rows[0].stored_name));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "The note file is missing from the server." });
    }
    res.download(filePath, rows[0].original_name);
  } catch (error) {
    console.error("Download note error:", error.message);
    res.status(500).json({ message: "Could not download the note." });
  }
});

app.use((error, _req, res, _next) => {
  console.error(error.message);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(PORT, () => {
  console.log(`Notes Sharing System is running at http://localhost:${PORT}`);
});
