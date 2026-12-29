import Link from "next/link";

/** Ana sayfanın birincil eylemi: far ışığı renginde, yalnızca koyu zeminde. */
export function SignupLink() {
  return (
    <Link
      href="/kayit"
      className="bg-lamp text-lamp-foreground hover:bg-hero-foreground inline-flex min-h-13 items-center justify-center rounded-md px-8 text-lg font-bold transition-[background-color,translate] active:translate-y-0.5 motion-reduce:transition-none"
    >
      Hesap oluştur
    </Link>
  );
}
