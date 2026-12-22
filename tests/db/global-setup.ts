import { execFileSync } from "node:child_process";

import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    supabaseUrl: string;
    publishableKey: string;
    secretKey: string;
  }
}

/** Yerel Supabase'in adresini ve yerel anahtarlarını CLI'dan okur; yazdırmaz. */
export default function setup(project: TestProject) {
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
  if (!API_URL || !PUBLISHABLE_KEY || !SECRET_KEY) {
    throw new Error("Yerel Supabase bilgileri eksik. Önce: npm run db:start");
  }
  // Testler kullanıcı oluşturup siler; gerçek projede asla çalışmamalı.
  if (!["127.0.0.1", "localhost"].includes(new URL(API_URL).hostname)) {
    throw new Error("Veritabanı testleri yalnızca yerel Supabase'de çalışır.");
  }
  project.provide("supabaseUrl", API_URL);
  project.provide("publishableKey", PUBLISHABLE_KEY);
  project.provide("secretKey", SECRET_KEY);
}
