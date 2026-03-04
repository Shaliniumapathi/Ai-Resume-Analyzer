const fs = require("fs").promises;
const path = require("path");
const pdfParse = require("pdf-parse");

// Tesseract OCR fallback for scanned PDFs.
// This implementation converts PDF pages to PNG using the `pdftoppm` command
// (part of Poppler). If `pdftoppm` is not available, a clear hint is returned.
const { execFile } = require("child_process");
const os = require("os");
const fsSync = require("fs");
const { createWorker } = require("tesseract.js");

const pdfToPngBuffers = async (pdfPath) => {
  // Create a temporary directory
  const tmpDir = await fsSync.promises.mkdtemp(path.join(os.tmpdir(), "pdfpages-"));
  const outputPrefix = path.join(tmpDir, "page");

  // pdftoppm -png -r 200 input.pdf outputPrefix
  try {
    await new Promise((resolve, reject) => {
      execFile("pdftoppm", ["-png", "-r", "200", pdfPath, outputPrefix], (err, stdout, stderr) => {
        if (err) return reject(err);
        resolve();
      });
    });
  } catch (err) {
    // cleanup
    try { await fsSync.promises.rm(tmpDir, { recursive: true, force: true }); } catch (e) {}
    throw new Error("pdftoppm_not_found_or_failed: " + err.message);
  }

  // Read generated png files
  const files = await fsSync.promises.readdir(tmpDir);
  const pngFiles = files.filter(f => f.toLowerCase().endsWith('.png')).sort();
  const buffers = [];
  for (const f of pngFiles) {
    const full = path.join(tmpDir, f);
    const buf = await fsSync.promises.readFile(full);
    buffers.push(buf);
  }

  // Cleanup temporary files after reading
  try { await fsSync.promises.rm(tmpDir, { recursive: true, force: true }); } catch (e) {}

  return buffers;
};

const ocrBuffersWithTesseract = async (buffers) => {
  const worker = createWorker({ logger: m => console.log('tesseract:', m) });
  await worker.load();
  await worker.loadLanguage('eng');
  await worker.initialize('eng');

  let fullText = '';
  try {
    for (const buf of buffers) {
      const { data: { text } } = await worker.recognize(buf);
      fullText += text + '\n';
    }
  } finally {
    await worker.terminate();
  }

  return fullText.trim();
};

// OpenAI SDK usage (requires `openai` package and OPENAI_API_KEY env var)
const OpenAI = require("openai");
const openaiClient = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const callOpenAI = async (text) => {
  if (!openaiClient) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const prompt = `You are an expert resume reviewer. Analyze the following resume text and return a JSON object with keys: summary (1-2 sentences), skills (array of key skills), experience_years_estimate (number|null), suggestions (array of improvements). Respond ONLY with valid JSON.`;

  try {
    const response = await openaiClient.chat.completions.create({
      model,
      messages: [
        { role: "system", content: "You are a helpful assistant that outputs strict JSON." },
        { role: "user", content: prompt + "\n\nResume text:\n" + text }
      ],
      temperature: 0.2,
      max_tokens: 500
    });

    const content = response.choices && response.choices[0] && response.choices[0].message && response.choices[0].message.content;
    if (!content) throw new Error("No content from OpenAI");

    const firstJson = content.trim().replace(/^```json\s*/, "").replace(/\s*```$/, "");
    return JSON.parse(firstJson);
  } catch (err) {
    console.error("OpenAI SDK call failed:", err);
    return null;
  }
};

// Simple local fallback analyzer
const localAnalyze = (text) => {
  const lower = text.toLowerCase();
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const skillCandidates = [];
  const skillsList = ["javascript","react","node","python","java","c++","c#","sql","aws","docker","kubernetes","html","css","typescript","django","flask","express","git","tensorflow","pytorch","nlp","linux","rest","graphql"];
  for (const s of skillsList) if (lower.includes(s)) skillCandidates.push(s);

  const yearsMatch = lower.match(/(\d+)\+?\s+years?/);
  const estimatedYears = yearsMatch ? parseInt(yearsMatch[1], 10) : null;

  return {
    summary: lines.slice(0, 2).join(' ') || (text.substring(0, 140) + '...'),
    skills: Array.from(new Set(skillCandidates)).slice(0, 20),
    experience_years_estimate: estimatedYears,
    suggestions: [
      "Add a short professional summary at top if missing.",
      "List measurable achievements with numbers (e.g., improved X by Y%).",
      "Ensure skills section uses keywords relevant to job postings."
    ]
  };
};

exports.analyzeResume = async (req, res) => {
  try {
    console.log("📂 Uploaded file:", req.file);

    if (!req.file) {
      return res.status(400).json({ feedback: "No file uploaded" });
    }

    if (req.file.mimetype && req.file.mimetype !== "application/pdf") {
      return res.status(400).json({ feedback: "Please upload a PDF file only" });
    }

    let filePath = null;
    if (req.file.path) {
      filePath = path.resolve(req.file.path);
    } else if (req.file.destination && req.file.filename) {
      filePath = path.resolve(req.file.destination, req.file.filename);
    } else if (req.file.location) {
      console.warn("Uploaded file has a remote location; local reading not supported:", req.file.location);
      return res.status(400).json({ feedback: "Uploaded file is remote; upload a local file" });
    }

    if (!filePath) {
      console.error("Uploaded file path could not be determined. req.file:", req.file);
      return res.status(500).json({ feedback: "Uploaded file path not found on server" });
    }

    console.log("📄 File path:", filePath);

    try {
      await fs.access(filePath);
    } catch (accessErr) {
      console.error("Cannot access uploaded file:", accessErr);
      return res.status(500).json({ feedback: "Uploaded file not found on server" });
    }

    const dataBuffer = await fs.readFile(filePath);

    let data;
    try {
      data = await pdfParse(dataBuffer);
    } catch (parseErr) {
      console.error("PDF parse error:", parseErr);
      const diagnostics = {
        message: parseErr && parseErr.message ? parseErr.message : "Unknown parse error",
        fileSizeBytes: dataBuffer.length,
      };

      // Try local OCR fallback using pdftoppm (Poppler) + tesseract.js
      try {
        const pngBuffers = await pdfToPngBuffers(filePath);
        if (!pngBuffers || pngBuffers.length === 0) {
          return res.status(500).json({
            feedback: "Failed to parse PDF and no images generated for OCR",
            diagnostics,
            hint: "Ensure pdftoppm (Poppler) is installed on the server to enable OCR fallback."
          });
        }

        const ocrText = await ocrBuffersWithTesseract(pngBuffers);
        if (ocrText && ocrText.trim().length > 0) {
          console.log("Tesseract returned text length:", ocrText.length);
          data = { text: ocrText };
        } else {
          return res.status(500).json({
            feedback: "Failed to parse PDF (maybe encrypted or scanned)",
            diagnostics,
            hint: "OCR attempted but produced no text."
          });
        }
      } catch (ocrErr) {
        console.error("OCR fallback error:", ocrErr);
        return res.status(500).json({
          feedback: "Failed to parse PDF (maybe encrypted or scanned)",
          diagnostics,
          hint: "Install Poppler (pdftoppm) to enable OCR fallback, or provide a searchable PDF. Error: " + ocrErr.message
        });
      }
    }

    console.log("📃 Extracted text length:", (data && data.text) ? data.text.length : 0);

    if (!data || !data.text || data.text.trim().length === 0) {
      // No textual content - attempt OCR via local pdftoppm + tesseract.js
      try {
        const pngBuffers = await pdfToPngBuffers(filePath);
        const ocrText = await ocrBuffersWithTesseract(pngBuffers);
        if (ocrText && ocrText.trim().length > 0) {
          console.log("Tesseract returned text length:", ocrText.length);
          data = { text: ocrText };
        } else {
          const numPages = data && data.numpages ? data.numpages : null;
          return res.json({
            feedback: "No readable text found (maybe scanned PDF)",
            diagnostics: { fileSizeBytes: dataBuffer.length, numPages },
            hint: "OCR attempted but did not return text."
          });
        }
      } catch (ocrErr) {
        console.error('OCR attempt failed:', ocrErr);
        const numPages = data && data.numpages ? data.numpages : null;
        return res.json({
          feedback: "No readable text found (maybe scanned PDF)",
          diagnostics: { fileSizeBytes: dataBuffer.length, numPages },
          hint: "Install Poppler (pdftoppm) to enable OCR fallback, or provide a searchable PDF. Error: " + ocrErr.message
        });
      }
    }

    const text = data.text;

    let analysis = null;
    if (process.env.OPENAI_API_KEY) {
      analysis = await callOpenAI(text);
    }

    if (!analysis) {
      analysis = localAnalyze(text);
      analysis._note = "analysis_generated_locally";
    } else {
      analysis._note = "analysis_generated_by_openai";
    }

    res.json({ feedback: "OK", analysis });

  } catch (error) {
    console.error("❌ FULL ERROR:", error);

    res.status(500).json({
      feedback: "Error reading resume"
    });
  }
};