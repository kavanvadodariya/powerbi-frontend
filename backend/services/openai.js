// services/openai.js (CommonJS)
const OpenAI = require('openai');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || '' });
const { extractNumbersFromText } = require('./utils');

function buildPrompt(ocrText = '') {
  const nums = extractNumbersFromText(ocrText).slice(0, 8).map(n => `- ${n}`).join('\n') || 'No numeric tokens found';
  const short = ocrText.slice(0, 1500);
  return `
You are an expert analytics consultant. Using only the OCR text and listed numeric facts, produce a JSON with these keys:
executive_summary (1-2 sentences),
key_insights (array up to 5 strings),
trend_analysis (2-3 sentences),
recommendations (2 action items),
two_min_speech (single paragraph ~150-220 words).
Use only numbers present in NUMERIC_FACTS. Output only valid JSON.
OCR_TEXT:
${short}

NUMERIC_FACTS:
${nums}
`;
}

async function createSummaryFromText(ocrText = '') {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY not set');
  const prompt = buildPrompt(ocrText);
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 700,
    temperature: 0.2
  });
  const content = resp.choices?.[0]?.message?.content || resp.choices?.[0]?.text || '';
  // try to parse JSON out of the response
  try {
    const cleaned = content.replace(/```json|```/g, '').trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    const jsonText = cleaned.slice(first, last + 1);
    return JSON.parse(jsonText);
  } catch (err) {
    return { executive_summary: content, key_insights: [], trend_analysis: '', recommendations: [], two_min_speech: '' };
  }
}

module.exports = { createSummaryFromText };
