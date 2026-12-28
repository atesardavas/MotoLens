import { NextResponse, type NextRequest } from "next/server";

import {
  HOME_PATH,
  isGuestPath,
  isProtectedPath,
  loginPath,
} from "@/lib/auth/routes";
import { buildContentSecurityPolicy } from "@/lib/security-headers";
import {
  isSessionCookie,
  readSession,
  type SessionResult,
} from "@/lib/server/session";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Sayfadan önce çalışır: süresi dolan oturumu yeniler, oturumsuz ziyaretçiyi girişe
 * yönlendirir ve CSP'yi ekler. Yetki kontrolünün yerine geçmez; her korunan sayfa ve
 * server action requireUser() ile ayrıca kontrol eder.
 */
export async function proxy(request: NextRequest) {
  const applyCookies: ((response: NextResponse) => void)[] = [];
  let session: SessionResult = { status: "none" };

  const hadSession = request.cookies
    .getAll()
    .some(({ name }) => isSessionCookie(name));
  // Oturum çerezi yoksa Supabase istemcisi hiç kurulmaz.
  if (hadSession) {
    session = await readSession(() =>
      createSessionClient({
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          for (const { name, value, options } of cookiesToSet) {
            // Sayfa da aynı istekte yenilenmiş oturumu görsün.
            if (value) request.cookies.set(name, value);
            else request.cookies.delete(name);
            applyCookies.push((response) =>
              response.cookies.set(name, value, options),
            );
          }
          applyCookies.push((response) => {
            for (const [key, value] of Object.entries(headers)) {
              response.headers.set(key, value);
            }
          });
        },
      }),
    );
  }

  const response = redirectFor(request, session, hadSession) ?? next(request);
  for (const apply of applyCookies) apply(response);
  return response;
}

function redirectFor(
  request: NextRequest,
  session: SessionResult,
  hadSession: boolean,
): NextResponse | null {
  // Form gönderimi yönlendirilmez; server action oturumu kendisi kontrol eder.
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const { pathname, search } = request.nextUrl;

  if (session.status !== "active" && isProtectedPath(pathname)) {
    const ended = hadSession ? "oturum-bitti" : undefined;
    const target = loginPath(
      `${pathname}${search}`,
      session.status === "unavailable" ? "ulasilamadi" : ended,
    );
    return NextResponse.redirect(new URL(target, request.url));
  }
  if (session.status === "active" && isGuestPath(pathname)) {
    return NextResponse.redirect(new URL(HOME_PATH, request.url));
  }
  return null;
}

function next(request: NextRequest): NextResponse {
  const csp = buildContentSecurityPolicy({
    isDevelopment: process.env.NODE_ENV === "development",
    nonce: Buffer.from(crypto.randomUUID()).toString("base64"),
    supabaseUrl: process.env.SUPABASE_URL?.trim(),
  });
  // Next.js nonce'u istekteki CSP başlığından okur ve kendi script'lerine yazar.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  // Derlenmiş dosyalar, simgeler ve manifest dışında her istek
  matcher:
    "/((?!_next/static|_next/image|icons/|icon.svg|apple-icon.png|manifest.webmanifest).*)",
};
