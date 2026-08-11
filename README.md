# अनुवाद — Hindi Translator

A tiny local web app: paste English text on the left, hit the seal button, get the Hindi translation on the right.

It uses **two free, keyless translation services** with automatic fallback:
1. [MyMemory](https://mymemory.translated.net/) — tried first
2. Google Translate's public endpoint — used automatically if MyMemory fails or hits its daily limit

You never have to choose between them or configure anything — the app tries MyMemory, and only reaches for the fallback if needed. The Hindi panel shows which one served each translation.

## Requirements

- [Node.js](https://nodejs.org) 18 or newer (check with `node -v`)

No account, no card, no API key.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the server**
   ```bash
   npm start
   ```

3. **Open the app**

   Go to [http://localhost:3000](http://localhost:3000) in your browser.

## Optional: raise MyMemory's daily limit

MyMemory allows 5,000 characters/day for free, per IP address. Adding an email (just a string, no verification) raises that to 50,000/day:

```bash
cp .env.example .env
```
Then in `.env`:
```
MYMEMORY_EMAIL=you@example.com
```

This only affects MyMemory — the Google fallback has no key or email option, it's just there as a backup.

## How it works

- `public/index.html` — the frontend (English box, translate button, Hindi box)
- `server.js` — an Express server exposing `/api/translate`. It tries MyMemory first; if that throws (network error, bad response, or daily quota message), it automatically retries the same text against Google's public translate endpoint. Long text is split into provider-appropriate chunks and rejoined.

## Notes on quality and limits

- Translation quality varies by provider and sentence complexity — neither is as fluent as a full LLM translation, but both are solid for everyday sentences.
- If both providers fail (rare — usually a temporary outage or you've hit MyMemory's daily cap with no fallback available), you'll see an error in the Hindi panel. Just try again shortly.
- To change the port, set `PORT=xxxx` in `.env`.
