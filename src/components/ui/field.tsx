"use client"; // Alan hatasını yazarken ve alandan çıkarken gösterir.

import { useId, useState, type ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { getFieldError, type FieldMessages } from "@/lib/field-error";

type FieldProps = Omit<
  ComponentProps<typeof Input>,
  "id" | "aria-invalid" | "aria-describedby"
> & {
  label: string;
  name: string;
  hint?: string;
  messages: FieldMessages;
};

/** Görünür etiketli form alanı. Güvenlik kontrolü değildir; sunucu ayrıca doğrular. */
export function Field({
  label,
  hint,
  messages,
  required,
  ...props
}: FieldProps) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
        {required ? null : (
          <span className="text-muted-foreground font-normal">
            {" "}
            (isteğe bağlı)
          </span>
        )}
      </label>
      <Input
        {...props}
        id={id}
        required={required}
        aria-invalid={error !== null}
        aria-describedby={`${id}-info`}
        onInvalid={(event) => {
          event.preventDefault(); // Tarayıcının kendi baloncuğu yerine Türkçe metin
          setError(getFieldError(event.currentTarget.validity, messages));
        }}
        onBlur={(event) => {
          // Boş bırakılıp geçilen alanda hemen kızma; gönderimde kontrol edilir.
          if (event.currentTarget.value !== "") {
            event.currentTarget.checkValidity();
          }
        }}
        onChange={(event) => {
          if (error !== null && event.currentTarget.validity.valid) {
            setError(null);
          }
        }}
      />
      {/* Yer hep ayrılır: hata çıkınca altındaki buton kaymaz. */}
      <p
        id={`${id}-info`}
        className={`min-h-6 text-sm ${error === null ? "text-muted-foreground" : "text-danger font-semibold"}`}
      >
        {error ?? hint}
      </p>
    </div>
  );
}
