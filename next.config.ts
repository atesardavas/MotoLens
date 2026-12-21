import type { NextConfig } from "next";

import { buildSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  // Sunucunun hangi yazılımı kullandığını yanıtta söyleme.
  poweredByHeader: false,
  // `next dev` AGENTS.md üretmesin ve sürüm yükseltme talimatı eklemesin:
  // kurallar CLAUDE.md'de, sürümler TEKNOLOJI_KARARLARI.md'de tutulur.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: buildSecurityHeaders({
          isDevelopment: process.env.NODE_ENV === "development",
        }),
      },
    ];
  },
};

export default nextConfig;
