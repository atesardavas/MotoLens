/** Altı köşe cıvata başı + mercek. Çizgi, ustanın kontrol ettiği cıvataya çektiği işarettir. */
export function LogoMark({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      <path
        fill="currentColor"
        d="M16 1.5 28.6 8.75v14.5L16 30.5 3.4 23.25V8.75Z"
      />
      <circle
        cx="16"
        cy="16"
        r="6.5"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="2.75"
      />
      <path
        d="m20.6 20.6 5.2 5.2"
        stroke="var(--primary-foreground)"
        strokeWidth="2.75"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="font-heading inline-flex items-center gap-2 text-xl font-semibold">
      <LogoMark className="text-primary size-7" />
      Motolens
    </span>
  );
}
