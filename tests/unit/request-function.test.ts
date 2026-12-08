import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestPost } from "../../functions/api/request";

const env = { TELEGRAM_BOT_TOKEN: "123:abc", TELEGRAM_CHAT_ID: "42" };
const valid = { name: "Ion", phone: "068519822", car: "Toyota RAV4", budget: "20 000 €", locale: "ru" };

function call(body: unknown, e: Partial<typeof env> = env, headers: Record<string, string> = {}) {
  const request = new Request("https://autovit.pages.dev/api/request", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return onRequestPost({ request, env: e as typeof env });
}

afterEach(() => vi.unstubAllGlobals());

describe("POST /api/request", () => {
  it("sends a valid request to the Telegram bot and answers ok", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await call(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    const sent = JSON.parse(init.body);
    expect(sent.chat_id).toBe("42");
    expect(sent.parse_mode).toBe("HTML");
    expect(sent.text).toContain("Toyota RAV4");
    expect(sent.text).toContain("(RU)");
  });

  it("answers 400 with field errors and does not call Telegram", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call({ ...valid, phone: "abc", name: "" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, errors: { name: "required", phone: "invalidPhone" } });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("silently drops spam (honeypot filled)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call({ ...valid, website: "http://spam.example" });
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 400 to a body that is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call("not json")).status).toBe(400);
  });

  it("answers 413 to an oversized body", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call({ ...valid, message: "a".repeat(9000) })).status).toBe(413);
  });

  it("answers 502 when Telegram refuses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unauthorized", { status: 401 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await call(valid)).status).toBe(502);
  });

  it("answers 500 when the secrets are missing", async () => {
    vi.stubGlobal("fetch", vi.fn());
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await call(valid, {})).status).toBe(500);
  });

  it("escapes HTML the visitor typed", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await call({ ...valid, name: "<b>Ion</b>" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).text).toContain("&lt;b&gt;Ion&lt;/b&gt;");
  });

  it("refuses a body that is not JSON by content type (415), so other sites' plain forms can't post", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call(valid, env, { "content-type": "text/plain" });
    expect(res.status).toBe(415);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses requests from another website (403)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call(valid, env, { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("treats Origin: null as foreign (403), not a crash", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call(valid, env, { origin: "null" })).status).toBe(403);
  });

  it("accepts requests from its own site", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    expect((await call(valid, env, { origin: "https://autovit.pages.dev" })).status).toBe(200);
  });

  it("answers 400 (not a crash) to a JSON body that is not an object", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call("null")).status).toBe(400);
    expect((await call("[1,2]")).status).toBe(400);
  });

  it("answers 502 (not a crash) when Telegram can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Network connection lost")));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await call(valid);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false });
  });

  it("gives up on Telegram after a timeout", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await call(valid);
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it("measures the size limit in bytes", async () => {
    vi.stubGlobal("fetch", vi.fn());
    // 3000 Cyrillic letters = 3000 characters but 6000 bytes, plus the rest of the JSON
    expect((await call({ ...valid, message: "я".repeat(4500) })).status).toBe(413);
  });
});
