"use client"; // Gönderimi taklit eder: bekleme, başarı ve hata durumları.

import { CircleCheck, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";

type PrototypeFormProps = {
  label: string;
  submitLabel: string;
  pendingLabel: string;
  initialStatus?: "idle" | "pending" | "error" | "success";
  error?: { title: string; description: string };
  success?: { title: string; description: string };
  /** Verilirse başarıdan sonra bu sayfaya gidilir. */
  redirectTo?: string;
  /** Doluysa düğme kapalıdır ve neden yazılır. */
  disabledReason?: string;
  children: ReactNode;
};

/**
 * MOCK — JavaScript açıkken yazılanlar gönderilmez. JavaScript kapalıyken tarayıcı
 * formu POST ile uygulamanın sunucusuna yollar; sayfalar bu veriyi okumaz.
 * FAZ-04 ve sonrasında yerini server action kullanan form alır; <Form> kalır.
 */
export function PrototypeForm({
  label,
  submitLabel,
  pendingLabel,
  initialStatus = "idle",
  error,
  success,
  redirectTo,
  disabledReason,
  children,
}: PrototypeFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!submitted) return;
    const timer = setTimeout(() => {
      setSubmitted(false);
      setStatus("success");
      if (redirectTo) router.push(redirectTo);
    }, 700);
    return () => clearTimeout(timer);
  }, [submitted, redirectTo, router]);

  const pending = status === "pending";

  return (
    <Form
      label={label}
      pending={pending}
      onValidSubmit={() => {
        setStatus("pending");
        setSubmitted(true);
      }}
    >
      {status === "error" && error ? (
        <Alert
          tone="danger"
          live="alert"
          icon={<TriangleAlert className="size-5" />}
          title={error.title}
        >
          <p>{error.description}</p>
        </Alert>
      ) : null}
      {children}
      <div className="grid gap-2">
        <Button
          type="submit"
          pending={pending}
          disabled={disabledReason !== undefined}
          aria-describedby={disabledReason ? "gonderim-notu" : undefined}
        >
          {pending ? pendingLabel : submitLabel}
        </Button>
        {disabledReason ? (
          <p id="gonderim-notu" className="text-muted-foreground text-sm">
            {disabledReason}
          </p>
        ) : null}
      </div>
      <div role="status">
        {status === "success" && success ? (
          <Alert
            tone="success"
            icon={<CircleCheck className="size-5" />}
            title={success.title}
          >
            <p>{success.description}</p>
          </Alert>
        ) : null}
      </div>
    </Form>
  );
}
