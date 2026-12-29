"use client"; // Temayı anında değiştirir ve tercihi çereze yazar.

import { Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";

import { getThemeCookie, parseTheme } from "@/lib/theme";

type ThemeToggleProps = {
  className?: string;
  /** Yalnızca ikon görünür; ad ekran okuyucuda kalır. */
  iconOnly?: boolean;
};

/**
 * Hangi temada olunduğunu CSS bilir (`dark:`); sunucu cihazın ayarını göremediği için
 * iki ad da yazılır ve yalnızca geçerli olan görünür.
 */
export function ThemeToggle({
  className = "",
  iconOnly = false,
}: ThemeToggleProps) {
  const router = useRouter();

  function toggle() {
    const root = document.documentElement;
    const current =
      parseTheme(root.dataset.theme) ??
      (matchMedia("(prefers-color-scheme: dark)").matches
        ? "karanlik"
        : "acik");
    const next = current === "karanlik" ? "acik" : "karanlik";
    document.cookie = getThemeCookie(next, location.protocol === "https:");
    root.dataset.theme = next;
    router.refresh(); // Telefonun durum çubuğu da yeni rengi alsın.
  }

  const label = iconOnly ? "sr-only" : "";
  return (
    <button
      type="button"
      onClick={toggle}
      className={`min-h-11 min-w-11 items-center gap-3 rounded-md font-semibold ${className}`}
    >
      <span className="inline-flex items-center gap-3 dark:hidden">
        <Moon aria-hidden className="size-5" />
        <span className={label}>Karanlık temaya geç</span>
      </span>
      <span className="hidden items-center gap-3 dark:inline-flex">
        <Sun aria-hidden className="size-5" />
        <span className={label}>Açık temaya geç</span>
      </span>
    </button>
  );
}
