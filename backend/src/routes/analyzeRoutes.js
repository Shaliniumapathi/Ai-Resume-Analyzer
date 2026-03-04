const express = require("express");
const router = express.Router();
const multer = require("multer");

const { analyzeResume } = require("../controllers/analyzeController");

// 📁 Store uploaded files in /uploads
const upload = multer({ dest: "uploads/" });

// 🚀 API Route

router.post("/analyze", upload.single("resume"), analyzeResume);

module.exports = router;