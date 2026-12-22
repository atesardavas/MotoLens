import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";

/** "Yeni analiz başlat". Günlük sınır dolduğunda kapalıdır ve nedeni yazar. */
export function NewAnalysisAction({ disabled = false }) {
  if (!disabled) {
    return (
      <Link href="/analizler/yeni" className={buttonVariants()}>
        Yeni analiz başlat
      </Link>
    );
  }

  return (
    <div className="grid gap-2 md:max-w-form md:justify-items-end">
      <Button disabled aria-describedby="analiz-siniri">
        Yeni analiz başlat
      </Button>
      <p id="analiz-siniri" className="text-sm md:text-right">
        Bugünkü analiz sınırına ulaştın. Yarın yeniden başlatabilirsin.
      </p>
    </div>
  );
}
