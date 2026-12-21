"use client"; // Açma düğmesi ve tarayıcının kendi <dialog> öğesi.

import { useId, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

type ConfirmDialogProps = {
  triggerLabel: string;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  /** Verilmezse onay düğmesi kapalıdır. */
  onConfirm?: () => void;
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
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          dialogRef.current?.showModal();
          cancelRef.current?.focus(); // Güvenli seçenek varsayılandır
        }}
      >
        {triggerLabel}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="bg-card text-card-foreground shadow-overlay backdrop:bg-foreground/50 m-auto w-11/12 max-w-form rounded-lg p-6"
      >
        <div className="grid gap-4">
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
          {children}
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
              onClick={() => {
                onConfirm?.();
                dialogRef.current?.close();
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
