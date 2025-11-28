// routes/upload.js (CommonJS)
const express = require('express');
const multer = require('multer');
const path = require('path');
const visionLib = require('../services/vision');
const openaiLib = require('../services/openai');

const router = express.Router();
const upload = multer({ dest: path.join(__dirname, '../tmp/'), limits: { fileSize: 12 * 1024 * 1024 } });

// single upload under field 'file'
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const filePath = req.file.path;
    // 1) Run OCR
    const ocr = await visionLib.detectTextInImage(filePath);
    // ocr: { text, raw, numericFacts }

    // 2) (Optional) send OCR text to OpenAI to create a better summary
    let summary = null;
    if (process.env.OPENAI_API_KEY) {
      summary = await openaiLib.createSummaryFromText(ocr.text);
    } else {
      // simple heuristic summary if OpenAI not present
      summary = {
        executive_summary: ocr.text ? ocr.text.slice(0, 200) + '...' : 'No text detected',
        key_insights: [],
        trend_analysis: '',
        recommendations: [],
        two_min_speech: ''
      };
    }

    // Respond
    res.json({ ok: true, ocrPreview: ocr.text.slice(0, 800), summary });
  } catch (err) {
    console.error('upload route error', err);
    res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;
