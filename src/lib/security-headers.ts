export type SecurityHeader = { key: string; value: string };

type CspOptions = {
  isDevelopment: boolean;
  nonce: string;
  /** Kısa ömürlü fotoğraf bağlantılarının geldiği Supabase adresi */
  supabaseUrl?: string;
};

/** Yalnızca fotoğraf bucket'ının imzalı bağlantıları; Supabase'in tamamı değil. */
function getPhotoSource(supabaseUrl: string | undefined): string[] {
  if (!supabaseUrl || !URL.canParse(supabaseUrl)) return [];
  const { origin } = new URL(supabaseUrl);
  return [`${origin}/storage/v1/object/sign/analysis-images/`];
}

/**
 * İçerik Güvenlik Politikası (CSP): tarayıcıya hangi kaynaklardan dosya
 * yükleyebileceğini söyler. Her istekte yeniden üretildiği için src/proxy.ts ekler.
 * Supabase'e yalnızca sunucudan gidilir; tek dış adres fotoğraf bağlantılarıdır.
 */
export function buildContentSecurityPolicy({
  isDevelopment,
  nonce,
  supabaseUrl,
}: CspOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Yalnızca bu yanıta özel kodu (nonce) taşıyan script çalışır; araya sokulan
    // satır içi script çalışmaz (K-19). "strict-dynamic": Next.js parçalarını yükleyebilir.
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:", ...getPhotoSource(supabaseUrl)],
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
