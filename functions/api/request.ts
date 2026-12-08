// Cloudflare Pages Function: POST /api/request
// Validates the request form (same rules as the browser) and forwards it to Vitalie's Telegram via a bot.
import { formatTelegramMessage } from "../../src/lib/telegram";
import { validateRequest, type RequestInput } from "../../src/lib/validate-request";

interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
  /** Only for local tests against a fake Telegram. Leave unset in production. */
  TELEGRAM_API_BASE?: string;
}

// The part of Cloudflare's EventContext this handler uses. Typed locally (instead of the global
// PagesFunction type) so the file also type-checks in the app's TypeScript setup, where tests import it.
type Context = { request: Request; env: Env };

const MAX_BODY_BYTES = 8_000; // the form is small; refuse anything bigger
const TELEGRAM_TIMEOUT_MS = 8_000;

/** "null" (sandboxed frames) or anything unparsable counts as a foreign origin. */
function sameHost(origin: string, url: string): boolean {
  try {
    return new URL(origin).host === new URL(url).host;
  } catch {
    return false;
  }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    console.error("request form: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
    return json({ ok: false }, 500);
  }

  // Only our own page may post. A plain HTML form on another site cannot send application/json
  // without a CORS preflight (which this endpoint never answers), and a browser always sends Origin
  // on cross-site POSTs. Requests without Origin (curl, server-to-server) pass; the honeypot and a
  // Cloudflare rate-limiting rule cover those.
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) {
    return json({ ok: false, errors: {} }, 415);
  }
  const origin = request.headers.get("origin");
  if (origin && !sameHost(origin, request.url)) return json({ ok: false, errors: {} }, 403);

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return json({ ok: false, errors: {} }, 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, errors: {} }, 413);

  let body: Partial<Record<keyof RequestInput | "locale", unknown>>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, errors: {} }, 400);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return json({ ok: false, errors: {} }, 400);
  }

  const result = validateRequest({
    name: String(body.name ?? ""),
    phone: String(body.phone ?? ""),
    car: String(body.car ?? ""),
    budget: String(body.budget ?? ""),
    country: String(body.country ?? ""),
    message: String(body.message ?? ""),
    website: String(body.website ?? ""),
  });

  if (!result.ok) {
    // Honeypot filled: pretend success so bots learn nothing.
    if (result.spam) return json({ ok: true });
    return json({ ok: false, errors: result.errors }, 400);
  }

  const locale = body.locale === "ru" ? "ru" : "ro";
  const base = env.TELEGRAM_API_BASE ?? "https://api.telegram.org";
  let res: Response;
  try {
    res = await fetch(`${base}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: formatTelegramMessage(result.data, locale),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      // A hanging Telegram must not leave the visitor's button on "Se trimite…" forever.
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
  } catch (err) {
    console.error("request form: Telegram not reachable", String(err));
    return json({ ok: false }, 502);
  }

  if (!res.ok) {
    console.error("request form: Telegram answered", res.status, await res.text());
    return json({ ok: false }, 502);
  }
  return json({ ok: true });
}
