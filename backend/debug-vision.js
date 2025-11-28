// debug-vision.js
const fs = require('fs');
const path = require('path');

const keyPath = process.env.GOOGLE_KEY_PATH || "C:\\Users\\kavan\\Downloads\\vision-main-key.json"; // replace filename if needed
console.log("Using keyPath:", keyPath);

try {
  const exists = fs.existsSync(keyPath);
  console.log("File exists:", exists);
  if (exists) {
    const raw = fs.readFileSync(keyPath, 'utf8');
    try {
      const j = JSON.parse(raw);
      console.log("project_id:", j.project_id);
      console.log("client_email:", j.client_email);
    } catch (e) {
      console.error("JSON parse error:", e.message);
    }
  } else {
    console.error("Key file not found - stop here.");
    process.exit(1);
  }
} catch (e) {
  console.error("FS error:", e.message);
  process.exit(1);
}

// now try to create client and call a lightweight method
(async () => {
  try {
    const vision = require('@google-cloud/vision');
    console.log("Creating ImageAnnotatorClient with keyFilename...");
    const client = new vision.ImageAnnotatorClient({ keyFilename: keyPath });
    console.log("Client created. Calling getProjectId() if available...");

    // attempt a trivial request: get project id (may be undefined for this client) or do a noop call
    try {
      const projectId = await client.getProjectId();
      console.log("getProjectId:", projectId);
    } catch (e) {
      console.warn("getProjectId failed:", e.message);
    }

    // attempt a harmless call requiring credentials: annotate an empty image (should error if auth fails)
    try {
      const [result] = await client.documentTextDetection(Buffer.from(''));
      console.log("documentTextDetection returned keys:", Object.keys(result || {}).slice(0,20));
    } catch (e) {
      console.error("documentTextDetection error (likely expected if input empty):", e.message);
    }

    console.log("Debug script finished.");
  } catch (err) {
    console.error("Error creating vision client:", err && err.message ? err.message : err);
  }
})();
