// A fake Telegram Bot API for testing the request form locally, without sending real messages.
// 1. node scripts/mock-telegram.mjs            (listens on http://localhost:9999)
// 2. in .dev.vars:  TELEGRAM_API_BASE=http://localhost:9999  (plus any TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)
// 3. npm run build && npm run preview, then submit the form: the message is printed here.
import { createServer } from "node:http";

createServer((req, res) => {
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", () => {
    console.log(`${req.method} ${req.url}`);
    try {
      const { chat_id, text } = JSON.parse(body);
      console.log(`→ chat ${chat_id}:\n${text}\n`);
    } catch {
      console.log(body);
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end('{"ok":true,"result":{}}');
  });
}).listen(9999, () => console.log("fake Telegram on http://localhost:9999"));
