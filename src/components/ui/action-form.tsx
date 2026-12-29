"use client"; // Server action'ın sonucunu ve bekleme durumunu gösterir.

import { CircleCheck, TriangleAlert } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldStateContext } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import type { FormAction, FormState } from "@/lib/form-state";

type ActionFormProps = {
  action: FormAction;
  label: string;
  submitLabel: string;
  pendingLabel: string;
  /** Aynı form listede yinelenince ekran okuyucuya hangi kayıt olduğunu söyler. */
  submitContext?: string;
  /** Listede yinelenen form ekranın birincil eylemi değildir. */
  submitVariant?: "primary" | "secondary";
  children?: ReactNode;
};

const INITIAL: FormState = {};

const OFFLINE: FormState = {
  error: {
    title: "Gönderilemedi",
    description:
      "Bağlantı kesilmiş olabilir. Yazdıkların duruyor; yeniden dene.",
  },
};

/** Hata olsa da yazılanlar silinmez; sunucunun alan hataları ilgili alanda görünür. */
export function ActionForm({
  action,
  label,
  submitLabel,
  pendingLabel,
  submitContext,
  submitVariant = "primary",
  children,
}: ActionFormProps) {
  // JavaScript yüklenmeden gönderilen formun sonucu sayfayla birlikte gelir.
  const [submittedState, formAction] = useActionState(action, INITIAL);
  const [state, setState] = useState(submittedState);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.fieldErrors) return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  function submit(formData: FormData) {
    startTransition(async () => {
      try {
        setState(await action(state, formData));
      } catch (error) {
        unstable_rethrow(error); // Başarılı işlemin yönlendirmesi
        setState(OFFLINE);
      }
    });
  }

  return (
    <Form
      ref={formRef}
      label={label}
      pending={pending}
      action={formAction}
      onValidSubmit={submit}
    >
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
      <FieldStateContext value={state}>{children}</FieldStateContext>
      <Button type="submit" variant={submitVariant} pending={pending}>
        {pending ? pendingLabel : submitLabel}
        {submitContext ? (
          <span className="sr-only"> {submitContext}</span>
        ) : null}
      </Button>
      <div role="status">
        {state.success && !pending ? (
          <Alert
            tone="success"
            icon={<CircleCheck className="size-5" />}
            title={state.success.title}
          >
            <p>{state.success.description}</p>
          </Alert>
        ) : null}
      </div>
    </Form>
  );
}
