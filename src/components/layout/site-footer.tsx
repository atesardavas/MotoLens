import Link from "next/link";

import { publicPages } from "@/lib/public-pages";

import { Logo } from "./logo";

type SiteFooterProps = { className?: string };

export function SiteFooter({ className = "" }: SiteFooterProps) {
  return (
    <footer className={`border-t ${className}`}>
      <div className="max-w-page mx-auto grid gap-6 px-4 py-10 md:grid-cols-2 md:gap-12 md:px-6 md:py-14">
        <div className="grid content-start gap-3">
          <Logo />
          <p className="text-muted-foreground max-w-prose">
            Motolens yalnızca fotoğrafta görülebilenleri değerlendirir.
            Ekspertiz veya mekanik muayene yerine geçmez.
          </p>
          <p className="text-muted-foreground">Bir okul ödevidir.</p>
        </div>
        <nav aria-label="Alt bilgi">
          <ul className="grid grid-cols-2 gap-x-6">
            {publicPages.map(({ href, label }) => (
              <li key={href}>
                {/* prefetch kapalı: her sayfa bu sayfaların kodunu da indirmesin. */}
                <Link
                  href={href}
                  prefetch={false}
                  className="text-primary inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
