import { execFileSync } from "node:child_process";

/**
 * Yalnızca yerel veritabanı: bütün uygulamanın günlük analiz sayacını sıfırlar. Yoksa
 * aynı gün birkaç kez çalıştırılan testler sınıra takılır.
 */
export default function resetDailyCounter() {
  execFileSync(
    "npx",
    [
      "supabase",
      "db",
      "query",
      "delete from private.rate_limits where action = 'analysis-start-app'",
    ],
    { stdio: "ignore" },
  );
}
