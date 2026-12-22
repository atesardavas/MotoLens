export type SecurityHeader = { key: string; value: string };

type CspOptions = { isDevelopment: boolean; nonce: string };

/**
 * İçerik Güvenlik Politikası (CSP): tarayıcıya hangi kaynaklardan dosya
 * yükleyebileceğini söyler. Her istekte yeniden üretildiği için src/proxy.ts ekler.
 * Supabase'e yalnızca sunucudan gidilir; bu yüzden dış alan adı yoktur.
 */
export function buildContentSecurityPolicy({
  isDevelopment,
  nonce,
}: CspOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Yalnızca bu yanıta özel kodu (nonce) taşıyan script çalışır; araya sokulan
    // satır içi script çalışmaz (K-19). "strict-dynamic": Next.js parçalarını yükleyebilir.
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  if (isDevelopment) {
    // React geliştirme modunda hata ayrıntısı için eval kullanır; üretimde kapalıdır.
    directives["script-src"].push("'unsafe-eval'");
  }

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

/** Her yanıtta aynı olan başlıklar; next.config.ts ekler. */
export function buildSecurityHeaders(): SecurityHeader[] {
  return [
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(self), microphone=(), geolocation=()",
    },
  ];
}
