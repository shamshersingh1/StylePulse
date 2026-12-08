# StylePulse

**StylePulse** is an AI-powered fashion discovery and personal styling web application built with Next.js App Router, Tailwind CSS, Lucide React, and the official Google Gen AI JavaScript SDK (`@google/genai`).

## Features

1. **Upload & Outfit Analysis (`/`, `/api/analyze`)**:
   - Drag-and-drop or click to upload JPG, PNG, or WEBP photos (up to 10 MB input).
   - Automatic client-side resizing/compression under 4 MB before upload.
   - Server-side validation and structured Gemini vision analysis (`{ isOutfit, items, aesthetics, occasions }`).
   - Current analysis is stored in `sessionStorage`; photos are never stored or logged on the server.
2. **Product Discovery (`/results`)**:
   - Curated local catalogue of 42 invented **Demo** products priced in INR across `women`, `men`, and `unisex`.
   - Deterministic matching on category, color, and style with department and INR budget filters.
   - `"Search similar"` links open a web search for each item's description.
3. **AI Stylist (`/stylist`, `/api/stylist`)**:
   - Structured brief form (occasion, INR budget, department, optional note).
   - Generates outfit combinations, color advice, and budget-friendly alternatives using only valid catalogue IDs.
4. **Saved Outfits (`/saved`)**:
   - Persists thumbnails, analysis, selected Demo product IDs, stylist advice, and save date in `localStorage`.
   - Gracefully handles corrupt storage data and `QuotaExceededError`.

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and add your Google Gemini API key:
   ```bash
   cp .env.example .env.local
   ```

   | Variable | Required | Default | Description |
   | --- | --- | --- | --- |
   | `GEMINI_API_KEY` | Yes | — | Server-side Google Gemini API key. Never prefix with `NEXT_PUBLIC_`. |
   | `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Vision-capable Gemini model ID. |

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Create production build
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
- `npm test` — Run unit tests with Node's built-in test runner (`node --test`)

## Vercel Deployment

1. Push this repository to GitHub/GitLab/Bitbucket (`.env.local` is git-ignored via `.env*`).
2. Import the project in **Vercel** (framework preset: **Next.js**).
3. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` (optional)
4. Deploy. Both `/api/analyze` and `/api/stylist` run as standard Next.js Route Handlers.
