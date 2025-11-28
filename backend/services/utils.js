// services/utils.js
function extractNumbersFromText(text = '') {
  const re = /(?:₹|\$|€)?\s?\d{1,3}(?:[,\d]{0,})?(?:\.\d+)?%?/g;
  const matches = text.match(re) || [];
  return [...new Set(matches.map(s => s.trim()))].slice(0, 60);
}

module.exports = { extractNumbersFromText };
