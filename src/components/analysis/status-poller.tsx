"use client"; // Durumu aralıklarla sorar; değişince sayfayı sunucudan yeniler.

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const FIRST_DELAY_MS = 2_000;
const MAX_DELAY_MS = 10_000;

type StatusPollerProps = { analysisId: string; status: string };

/** Aralık 2 sn'den 10 sn'ye çıkar; sayfa görünmezken sorulmaz (06-performance). */
export function StatusPoller({ analysisId, status }: StatusPollerProps) {
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    let delay = FIRST_DELAY_MS;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden || controller.signal.aborted) return;
      timer = window.setTimeout(() => void check(), delay);
      delay = Math.min(delay * 1.5, MAX_DELAY_MS);
    }

    async function check() {
      try {
        const response = await fetch(`/api/analyses/${analysisId}/status`, {
          signal: controller.signal,
        });
        // Oturum bittiyse veya kayıt silindiyse yenilenen sayfa doğru ekranı açar.
        if (response.status === 401 || response.status === 404) {
          return router.refresh();
        }
        if (response.ok) {
          const body = (await response.json()) as { status?: unknown };
          if (body.status !== status) return router.refresh();
        }
      } catch {
        // Bağlantı kesik olabilir; sıradaki soruda yeniden denenir.
      }
      schedule();
    }

    function handleVisibility() {
      delay = FIRST_DELAY_MS;
      schedule();
    }

    schedule();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [analysisId, router, status]);

  return null;
}
