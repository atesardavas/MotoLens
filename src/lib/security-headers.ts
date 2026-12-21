export type SecurityHeader = { key: string; value: string };

type Options = { isDevelopment: boolean };

/**
 * İçerik Güvenlik Politikası (CSP): tarayıcıya hangi kaynaklardan dosya
 * yükleyebileceğini söyler. Dış alan adı yoktur; Supabase adresi FAZ-03'te,
 * yalnızca gereken yönergeye tam alan adıyla eklenir.
 */
export function buildContentSecurityPolicy({ isDevelopment }: Options): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Next.js statik sayfalara satır içi script yazar; 'unsafe-inline' olmadan
    // sayfa etkileşimli hale gelmiyor. Sıkılaştırma: docs/ACIK_KARARLAR.md A-28.
    "script-src": ["'self'", "'unsafe-inline'"],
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

export function buildSecurityHeaders(options: Options): SecurityHeader[] {
  return [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(options),
    },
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
