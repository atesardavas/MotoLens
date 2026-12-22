"use client"; // Açma düğmesi ve tarayıcının kendi <dialog> öğesi.

import { TriangleAlert } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useId, useRef, useState, useTransition, type ReactNode } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/form-state";

type ConfirmDialogProps = {
  triggerLabel: string;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  pendingLabel?: string;
  /**
   * Server action. Başarıda başka sayfaya yönlendirir; hata pencerede yazılır.
   * Verilmezse onay düğmesi kapalıdır.
   */
  onConfirm?: () => Promise<FormState>;
};

const OFFLINE: FormState["error"] = {
  title: "İşlem tamamlanamadı",
  description:
    "Bağlantı kesilmiş olabilir. Bağlantını kontrol edip yeniden dene.",
};

/**
 * Yıkıcı işlem onayı. Focus tuzağı, Esc ile kapanma ve focus'un açan düğmeye
 * dönmesi tarayıcının <dialog> öğesinden gelir; ek paket gerekmez.
 */
export function ConfirmDialog({
  triggerLabel,
  title,
  children,
  confirmLabel,
  pendingLabel = confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [error, setError] = useState<FormState["error"]>();
  const [pending, startTransition] = useTransition();

  function confirm(action: () => Promise<FormState>) {
    setError(undefined);
    startTransition(async () => {
      try {
        setError((await action()).error);
      } catch (cause) {
        unstable_rethrow(cause); // Başarılı işlemin yönlendirmesi
        setError(OFFLINE);
      }
    });
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setError(undefined);
          dialogRef.current?.showModal();
          cancelRef.current?.focus(); // Güvenli seçenek varsayılandır
        }}
      >
        {triggerLabel}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="bg-card text-card-foreground shadow-overlay backdrop:bg-overlay/60 m-auto w-11/12 max-w-form rounded-lg p-6"
      >
        <div className="grid gap-4">
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
          {children}
          {error ? (
            <Alert
              tone="danger"
              live="alert"
              icon={<TriangleAlert className="size-5" />}
              title={error.title}
            >
              <p>{error.description}</p>
            </Alert>
          ) : null}
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              ref={cancelRef}
              variant="secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Vazgeç
            </Button>
            <Button
              variant="destructive"
              disabled={onConfirm === undefined}
              pending={pending}
              onClick={onConfirm ? () => confirm(onConfirm) : undefined}
            >
              {pending ? pendingLabel : confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
