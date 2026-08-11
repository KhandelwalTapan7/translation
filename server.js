require('dotenv').config();
const express = require('express');
<<<<<<< HEAD
const cors = require('cors');
=======
>>>>>>> ad1f620f3595ca37cdc178baef48292e17486377
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MYMEMORY_EMAIL = process.env.MYMEMORY_EMAIL; // optional - raises MyMemory's daily limit from 5,000 to 50,000 chars

<<<<<<< HEAD
app.use(cors()); // allow other websites/apps to call this API
=======
>>>>>>> ad1f620f3595ca37cdc178baef48292e17486377
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Splits text on sentence boundaries so each piece stays under a byte budget.
function splitIntoChunks(text, maxBytes) {
  const sentences = text.match(/[^.!?\n]+[.!?\n]*/g) || [text];
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    const candidate = current ? current + sentence : sentence;
    if (Buffer.byteLength(candidate, 'utf8') > maxBytes && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

// --- Provider 1: MyMemory (free, no key, 500-byte-per-request limit) ---
async function translateChunkMyMemory(chunk) {
  const params = new URLSearchParams({ q: chunk, langpair: 'en|hi' });
  if (MYMEMORY_EMAIL) params.set('de', MYMEMORY_EMAIL);

  const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`MyMemory request failed with status ${response.status}`);
  }

  const data = await response.json();

  if (data.responseStatus !== 200 && data.responseStatus !== '200') {
    throw new Error(data.responseDetails || 'MyMemory translation failed');
  }

  const translated = data.responseData.translatedText || '';
  if (/MYMEMORY WARNING/i.test(translated)) {
    throw new Error('MyMemory daily quota exceeded');
  }

  return translated;
}

async function translateWithMyMemory(text) {
  const chunks = splitIntoChunks(text, 450); // ~500 byte hard limit, leave headroom
  const results = [];
  for (const chunk of chunks) {
    results.push(await translateChunkMyMemory(chunk));
  }
  return results.join(' ').trim();
}

// --- Provider 2 (fallback): Google Translate's public web endpoint ---
// Free, no key, unofficial (same endpoint translate.google.com itself uses).
async function translateChunkGoogleFree(chunk) {
  const params = new URLSearchParams({ client: 'gtx', sl: 'en', tl: 'hi', dt: 't', q: chunk });

  const response = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Google endpoint request failed with status ${response.status}`);
  }

  const data = await response.json();
  const translated = (data[0] || []).map((segment) => segment[0]).join('');

  if (!translated) {
    throw new Error('Empty translation from Google endpoint');
  }

  return translated;
}

async function translateWithGoogleFree(text) {
  const chunks = splitIntoChunks(text, 1800); // this endpoint tolerates much longer input
  const results = [];
  for (const chunk of chunks) {
    results.push(await translateChunkGoogleFree(chunk));
  }
  return results.join(' ').trim();
}

// Try providers in order; move to the next one only if the current one throws.
async function translateText(text) {
  const providers = [
    { name: 'MyMemory', run: translateWithMyMemory },
    { name: 'Google (public endpoint)', run: translateWithGoogleFree }
  ];

  let lastError;
  for (const provider of providers) {
    try {
      const translation = await provider.run(text);
      if (translation) return { translation, provider: provider.name };
    } catch (err) {
      console.warn(`${provider.name} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('All translation providers failed');
}

<<<<<<< HEAD
const rateLimit = require('express-rate-limit');
const translateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,             // 20 requests per minute per IP
  message: { error: 'Too many requests. Please wait a moment and try again.' }
});

app.post('/api/translate', translateLimiter, async (req, res) => {
=======
app.post('/api/translate', async (req, res) => {
>>>>>>> ad1f620f3595ca37cdc178baef48292e17486377
  const { text } = req.body || {};

  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'No text provided.' });
  }

  try {
    const { translation, provider } = await translateText(text.trim());
    res.json({ translation, provider });
  } catch (err) {
    console.error('All translation providers failed:', err.message);
    res.status(502).json({
      error: 'Translation failed. Both free providers were unreachable or over their limit — try again shortly.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n  अनुवाद — Hindi Translator (MyMemory + Google fallback, both free)`);
  console.log(`  Running at http://localhost:${PORT}\n`);
});
