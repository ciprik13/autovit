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

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    console.error("request form: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
    return json({ ok: false }, 500);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ ok: false, errors: {} }, 413);

  let body: Partial<Record<keyof RequestInput | "locale", unknown>>;
  try {
    body = JSON.parse(raw);
  } catch {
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
  const res = await fetch(`${base}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text: formatTelegramMessage(result.data, locale),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    console.error("request form: Telegram answered", res.status, await res.text());
    return json({ ok: false }, 502);
  }
  return json({ ok: true });
}
