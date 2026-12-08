# Auto VIT landing page

Static Next.js site (RO/RU) deployed on Cloudflare Pages.

## Run locally
```bash
npm install
npm run dev          # http://localhost:3000/ro/ (from Task 7; before that: http://localhost:3000/)
```
Node 22 is required (see `.nvmrc`).

## Build and preview the static site
```bash
npm run build
npm run serve:out    # serves out/ → http://localhost:4173/ro/
```

## The request form
There is no server. When the fields pass, the form opens WhatsApp or Viber with the request already written
to +373 68 519 822 (`src/lib/validate-request.ts` → `composeRequest`, links in `src/lib/contact.ts`).
The visitor presses Send in the app, from their own account. No secrets, no API, nothing to rate-limit.

## Tests
```bash
npm test             # unit tests (Vitest)
npm run typecheck
npm run test:e2e     # browser tests (Playwright, from Phase 3; needs `npm run build` first)
```

## Edit content
- Texts: `src/messages/ro.json`, `src/messages/ru.json`. Search for `[PLACEHOLDER]`.
- Cars: `content/cars.json`. Put photos in `public/cars/` as `.webp`.
- Globe land dots: `node scripts/globe-dots.mjs` regenerates `src/content/globe-dots.json`.

## Fonts
Montserrat and Inter are installed from npm (`@fontsource-variable/*`) and served from the site itself, so the build never needs Google Fonts.
Metric-matched fallback fonts (so text does not jump while the fonts load) are generated with `node scripts/font-fallbacks.mjs` and pasted into `src/app/globals.css`.

## Brand assets
- Logos: `python3 -I scripts/extract-logos.py <logo-project-folder> public/brand`
- Video: `scripts/compress-video.sh <autovit-faruri-video.mp4>`
- Colors live in `src/lib/tokens.ts` and `src/app/globals.css`; a test fails if they differ.

## Deploy
See "Deploy" section (filled in Phase 8).
