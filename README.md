# Auto VIT landing page

Static Next.js site (RO/RU) deployed on Cloudflare Pages.

## Run locally
```bash
npm install
npm run dev          # http://localhost:3000/ro/
```
The form endpoint only works with `npm run preview` (see below).

## Build and preview with the form function
```bash
npm run build
npm run preview      # wrangler pages dev out → http://localhost:8788/ro/
```
Put local secrets in `.dev.vars` (never commit it):
```
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

## Tests
```bash
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests (Playwright, needs `npm run build` first)
```

## Edit content
- Texts: `src/messages/ro.json`, `src/messages/ru.json`. Search for `[PLACEHOLDER]`.
- Cars: `content/cars.json`. Put photos in `public/cars/` as `.webp`.

## Fonts
Montserrat and Inter are installed from npm (`@fontsource-variable/*`) and served from the site itself, so the build never needs Google Fonts.

## Deploy
See "Deploy" section (filled in Phase 8).
