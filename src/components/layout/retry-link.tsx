import { buttonVariants } from "@/components/ui/button";

/** Sayfayı baştan yükler. Next.js <Link>, aynı sayfaya gidişte eski hatayı gösterebilir. */
export function RetryLink({ href }: { href: string }) {
  return (
    <a href={href} className={buttonVariants()}>
      Tekrar dene
    </a>
  );
}
