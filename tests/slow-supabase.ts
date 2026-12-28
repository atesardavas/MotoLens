/**
 * Yalnızca test içindir: yerel Supabase'in önünde durur ve motosiklet,
 * analiz ve profil sorgularını geciktirir. Veritabanı hızlıyken yükleniyor iskeleti çoğu zaman hiç çizilmez;
 * iskeletten içeriğe geçiş ancak böyle güvenilir ölçülür.
 * Playwright ayrı bir uygulama sunucusunu buna bağlar; diğer testler etkilenmez.
 */
import { createServer, request } from "node:http";
import { setTimeout as wait } from "node:timers/promises";

const DELAY_MS = 1_000;

const target = process.env.SLOW_SUPABASE_TARGET;
const port = Number(process.env.SLOW_SUPABASE_PORT);
if (!target || !port) {
  throw new Error("Eksik: SLOW_SUPABASE_TARGET, SLOW_SUPABASE_PORT");
}

createServer(async (incoming, outgoing) => {
  const url = new URL(incoming.url ?? "/", target);
  if (/^\/rest\/v1\/(motorcycles|analyses|profiles)$/.test(url.pathname)) {
    await wait(DELAY_MS);
  }
  const { method, headers } = incoming;
  const forwarded = request(url, { method, headers }, (response) => {
    outgoing.writeHead(response.statusCode ?? 502, response.headers);
    response.pipe(outgoing);
  });
  forwarded.on("error", () => outgoing.destroy());
  incoming.pipe(forwarded);
}).listen(port, "127.0.0.1");
