import { execFileSync } from "node:child_process";

export type LocalSupabase = {
  url: string;
  publishableKey: string;
  secretKey: string;
  mailUrl: string;
};

/** Yerel Supabase'in adreslerini ve yerel anahtarlarını CLI'dan okur; yazdırmaz. */
export function readLocalSupabase(): LocalSupabase {
  let status: Record<string, string>;
  try {
    status = JSON.parse(
      execFileSync("npx", ["supabase", "status", "-o", "json"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }),
    );
  } catch {
    throw new Error("Yerel Supabase çalışmıyor. Önce: npm run db:start");
  }
  const { API_URL, PUBLISHABLE_KEY, SECRET_KEY } = status;
  const mailUrl = status.MAILPIT_URL ?? status.INBUCKET_URL;
  if (!API_URL || !PUBLISHABLE_KEY || !SECRET_KEY || !mailUrl) {
    throw new Error("Yerel Supabase bilgileri eksik. Önce: npm run db:start");
  }
  // Testler kullanıcı oluşturup siler; gerçek projede asla çalışmamalı.
  for (const address of [API_URL, mailUrl]) {
    if (!["127.0.0.1", "localhost"].includes(new URL(address).hostname)) {
      throw new Error("Bu testler yalnızca yerel Supabase'de çalışır.");
    }
  }
  return {
    url: API_URL,
    publishableKey: PUBLISHABLE_KEY,
    secretKey: SECRET_KEY,
    mailUrl,
  };
}
