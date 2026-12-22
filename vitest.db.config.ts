import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// Veritabanı testleri gerçek bir yerel Supabase ister: önce `npm run db:start`.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // "server-only", Next.js dışında bilerek hata verir; testte boş modül olur.
      "server-only": fileURLToPath(
        new URL("./tests/db/server-only-stub.ts", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    include: ["tests/db/**/*.test.ts"],
    globalSetup: ["./tests/db/global-setup.ts"],
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
