# Auto VIT landing page

Static Next.js site (RO/RU) deployed on Cloudflare Pages.

## Run locally
```bash
npm install
npm run dev          # http://localhost:3000/ro/ (from Task 7; before that: http://localhost:3000/)
```
The form endpoint only works with `npm run preview` (see below).

Node 22 is required (see `.nvmrc`).

## Build and preview with the form function (available from Phase 5)
```bash
npm run build
npm run preview      # wrangler pages dev (settings in wrangler.toml) → http://localhost:8788/ro/
```
Put local secrets in `.dev.vars` (never commit it):
```
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```
To test the form without sending real Telegram messages, run a fake Telegram and point the function at it:
```bash
node scripts/mock-telegram.mjs        # terminal 1: prints every message it receives
# .dev.vars: add TELEGRAM_API_BASE=http://localhost:9999 (any token / chat id)
npm run build && npm run preview      # terminal 2, then submit the form at http://localhost:8788/ro/#cerere
```
Remove the `TELEGRAM_API_BASE` line to send to the real bot.

## Tests
```bash
npm test             # unit tests (Vitest), including the form function
npm run typecheck    # app + Cloudflare function
npm run test:e2e     # browser tests (Playwright, from Phase 3; needs `npm run build` first)
```

## Edit content
- Texts: `src/messages/ro.json`, `src/messages/ru.json`. Search for `[PLACEHOLDER]`.
- Cars: `content/cars.json`. Put photos in `public/cars/` as `.webp`.

## Fonts
Montserrat and Inter are installed from npm (`@fontsource-variable/*`) and served from the site itself, so the build never needs Google Fonts.
Metric-matched fallback fonts (so text does not jump while the fonts load) are generated with `node scripts/font-fallbacks.mjs` and pasted into `src/app/globals.css`.

## Brand assets
- Logos: `python3 -I scripts/extract-logos.py <logo-project-folder> public/brand`
- Video: `scripts/compress-video.sh <autovit-faruri-video.mp4>`
- Colors live in `src/lib/tokens.ts` and `src/app/globals.css`; a test fails if they differ.

## Deploy
See "Deploy" section (filled in Phase 8).
