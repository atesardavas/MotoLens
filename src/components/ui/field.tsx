"use client"; // Alan hatasını yazarken ve alandan çıkarken gösterir.

import {
  createContext,
  use,
  useId,
  useState,
  type ComponentProps,
} from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getFieldError, type FieldMessages } from "@/lib/field-error";
import type { FormState } from "@/lib/form-state";

/** ActionForm, sunucunun alan hatalarını ve eski değerleri buradan verir. */
export const FieldStateContext = createContext<FormState>({});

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
  name,
  type,
  defaultValue,
  ...props
}: FieldProps) {
  const id = useId();
  const server = use(FieldStateContext);
  const serverError = server.fieldErrors?.[name] ?? null;
  const [error, setError] = useState(serverError);
  const [seen, setSeen] = useState(server);
  const [revealed, setRevealed] = useState(false);

  // Sunucudan yeni bir yanıt geldi: onun hatası (veya hatasızlığı) geçerlidir.
  if (seen !== server) {
    setSeen(server);
    setError(serverError);
  }

  const isPassword = type === "password";
  const input = (
    <Input
      {...props}
      id={id}
      name={name}
      type={isPassword && revealed ? "text" : type}
      defaultValue={server.values?.[name] ?? defaultValue}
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
      // Şifre görünürken tarayıcı düzeltme önermesin ve yazım servisine göndermesin.
      {...(isPassword
        ? { autoCapitalize: "none", autoCorrect: "off", spellCheck: false }
        : null)}
    />
  );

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
      {isPassword ? (
        <div className="flex gap-2">
          {input}
          <Button
            variant="secondary"
            aria-controls={id}
            onClick={() => setRevealed(!revealed)}
            className="w-24"
          >
            <span className="sr-only">{label}: </span>
            {revealed ? "Gizle" : "Göster"}
          </Button>
        </div>
      ) : (
        input
      )}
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
