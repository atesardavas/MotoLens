type SiteFooterProps = { className?: string };

export function SiteFooter({ className = "" }: SiteFooterProps) {
  return (
    <footer className={`border-t ${className}`}>
      <div className="max-w-page text-muted-foreground mx-auto px-4 py-8 md:px-6">
        <p className="max-w-prose">
          Motolens yalnızca fotoğrafta görülebilenleri değerlendirir. Ekspertiz
          veya mekanik muayene yerine geçmez.
        </p>
      </div>
    </footer>
  );
}
