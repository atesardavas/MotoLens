"use client"; // Açma düğmesi ve tarayıcının kendi <dialog> öğesi.

import { TriangleAlert } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldStateContext } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import type { FormState } from "@/lib/form-state";

type ConfirmDialogProps = {
  triggerLabel: string;
  /** Aynı düğme listede yinelenince ekran okuyucuya hangi kayıt olduğunu söyler. */
  triggerContext?: string;
  title: string;
  /** Açıklama; şifre gibi bir form alanı da içerebilir. */
  children: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  /** Server action. Başarıda başka sayfaya yönlendirir; hata pencerede yazılır. */
  onConfirm: (formData: FormData) => Promise<FormState>;
};

const INITIAL: FormState = {};

const OFFLINE: FormState = {
  error: {
    title: "İşlem tamamlanamadı",
    description:
      "Bağlantı kesilmiş olabilir. Bağlantını kontrol edip yeniden dene.",
  },
};

/**
 * Yıkıcı işlem onayı. Focus tuzağı, Esc ile kapanma ve focus'un açan düğmeye
 * dönmesi tarayıcının <dialog> öğesinden gelir; ek paket gerekmez.
 */
export function ConfirmDialog({
  triggerLabel,
  triggerContext,
  title,
  children,
  confirmLabel,
  pendingLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState(INITIAL);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen) return;
    dialogRef.current?.showModal();
    cancelRef.current?.focus(); // Güvenli seçenek varsayılandır
  }, [isOpen]);

  useEffect(() => {
    if (!state.fieldErrors) return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  function confirm(formData: FormData) {
    startTransition(async () => {
      try {
        setState(await onConfirm(formData));
      } catch (cause) {
        unstable_rethrow(cause); // Başarılı işlemin yönlendirmesi
        setState(OFFLINE);
      }
    });
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setState(INITIAL);
          setIsOpen(true);
        }}
      >
        {triggerLabel}
        {triggerContext ? (
          <span className="sr-only"> {triggerContext}</span>
        ) : null}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        className="bg-background text-foreground shadow-overlay backdrop:bg-overlay/60 m-auto w-11/12 max-w-form rounded-lg p-6"
      >
        {/* İçerik yalnızca açıkken vardır: yazılan şifre kapanan pencerede kalmaz. */}
        {isOpen ? (
          <Form
            ref={formRef}
            label={title}
            pending={pending}
            onValidSubmit={confirm}
          >
            <h2 id={titleId} className="text-xl">
              {title}
            </h2>
            <FieldStateContext value={state}>{children}</FieldStateContext>
            {state.error && !pending ? (
              <Alert
                tone="danger"
                live="alert"
                icon={<TriangleAlert className="size-5" />}
                title={state.error.title}
              >
                <p>{state.error.description}</p>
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
              <Button type="submit" variant="destructive" pending={pending}>
                {pending ? pendingLabel : confirmLabel}
              </Button>
            </div>
          </Form>
        ) : null}
      </dialog>
    </>
  );
}
