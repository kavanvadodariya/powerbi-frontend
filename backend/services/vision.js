// services/vision.js (CommonJS)
// Uses explicit keyFilename so no env ambiguity.
const vision = require('@google-cloud/vision');
const fs = require('fs');
const { extractNumbersFromText } = require('./utils');

const keyPath = process.env.GOOGLE_KEY_PATH || '';

function makeClient() {
  if (keyPath && fs.existsSync(keyPath)) {
    return new vision.ImageAnnotatorClient({ keyFilename: keyPath });
  } else {
    // fallback to default credentials if available
    return new vision.ImageAnnotatorClient();
  }
}

const client = makeClient();

async function detectTextInImage(filePath) {
  const [result] = await client.documentTextDetection(filePath);
  const text = (result && result.fullTextAnnotation && result.fullTextAnnotation.text) || '';
  const numericFacts = extractNumbersFromText(text);
  return { text, raw: result, numericFacts };
}

module.exports = { detectTextInImage };
