"use client"; // Alan hatasını yazarken ve alandan çıkarken gösterir.

import {
  createContext,
  use,
  useId,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { getFieldError, type FieldMessages } from "@/lib/field-error";
import type { FormState } from "@/lib/form-state";
import { formatNumber } from "@/lib/format";

/** ActionForm, sunucunun alan hatalarını ve eski değerleri buradan verir. */
export const FieldStateContext = createContext<FormState>({});

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Bütün alan türlerinin ortak davranışı: hata ne zaman çıkar, ne zaman gider? */
function useField(name: string, messages: FieldMessages) {
  const id = useId();
  const server = use(FieldStateContext);
  const serverError = server.fieldErrors?.[name] ?? null;
  const [error, setError] = useState(serverError);
  const [seen, setSeen] = useState(server);

  // Sunucudan yeni bir yanıt geldi: onun hatası (veya hatasızlığı) geçerlidir.
  if (seen !== server) {
    setSeen(server);
    setError(serverError);
  }

  return {
    id,
    error,
    savedValue: server.values?.[name],
    events: {
      onInvalid: (event: {
        currentTarget: Control;
        preventDefault(): void;
      }) => {
        event.preventDefault(); // Tarayıcının kendi baloncuğu yerine Türkçe metin
        setError(getFieldError(event.currentTarget.validity, messages));
      },
      onBlur: (event: { currentTarget: Control }) => {
        // Boş bırakılıp geçilen alanda hemen kızma; gönderimde kontrol edilir.
        if (event.currentTarget.value !== "") {
          event.currentTarget.checkValidity();
        }
      },
      onChange: (event: { currentTarget: Control }) => {
        if (error !== null && event.currentTarget.validity.valid) {
          setError(null);
        }
      },
    },
  };
}

type FieldLayoutProps = {
  id: string;
  label: string;
  optional: boolean;
  hint?: string;
  error: string | null;
  children: ReactNode;
};

function FieldLayout({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: FieldLayoutProps) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional ? (
          <span className="text-muted-foreground font-normal">
            {" "}
            (isteğe bağlı)
          </span>
        ) : null}
      </label>
      {children}
      <FieldInfo id={id} hint={hint} error={error} />
    </div>
  );
}

function FieldInfo({
  id,
  hint,
  error,
}: Pick<FieldLayoutProps, "id" | "hint" | "error">) {
  return (
    // Yer hep ayrılır: hata çıkınca altındaki buton kaymaz.
    <p
      id={`${id}-info`}
      className={`min-h-6 text-sm ${error === null ? "text-muted-foreground" : "text-danger font-semibold"}`}
    >
      {error ?? hint}
    </p>
  );
}

type FieldProps = Omit<
  ComponentProps<typeof Input>,
  "id" | "aria-invalid" | "aria-describedby"
> & {
  label: string;
  name: string;
  hint?: string;
  messages: FieldMessages;
  /** Alandan çıkınca 12500 → 12.500 yazar. Yıl gibi değerlerde kullanılmaz. */
  groupDigits?: boolean;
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
  groupDigits = false,
  ...props
}: FieldProps) {
  const { id, error, savedValue, events } = useField(name, messages);
  const [revealed, setRevealed] = useState(false);

  const isPassword = type === "password";
  const input = (
    <Input
      {...props}
      id={id}
      name={name}
      type={isPassword && revealed ? "text" : type}
      defaultValue={savedValue ?? defaultValue}
      required={required}
      aria-invalid={error !== null}
      aria-describedby={`${id}-info`}
      {...events}
      onBlur={(event) => {
        const { value } = event.currentTarget;
        if (groupDigits && /^\d{4,12}$/.test(value)) {
          event.currentTarget.value = formatNumber(Number(value));
        }
        events.onBlur(event);
      }}
      // Şifre görünürken tarayıcı düzeltme önermesin ve yazım servisine göndermesin.
      {...(isPassword
        ? { autoCapitalize: "none", autoCorrect: "off", spellCheck: false }
        : null)}
    />
  );

  return (
    <FieldLayout
      id={id}
      label={label}
      optional={!required}
      hint={hint}
      error={error}
    >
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
    </FieldLayout>
  );
}

type TextareaFieldProps = Pick<
  ComponentProps<typeof Textarea>,
  "maxLength" | "defaultValue"
> & { label: string; name: string; hint?: string };

/** İsteğe bağlı uzun metin */
export function TextareaField({
  label,
  name,
  hint,
  defaultValue,
  maxLength,
}: TextareaFieldProps) {
  const { id, error, savedValue, events } = useField(name, {});
  return (
    <FieldLayout id={id} label={label} optional hint={hint} error={error}>
      <Textarea
        id={id}
        name={name}
        maxLength={maxLength}
        defaultValue={savedValue ?? defaultValue}
        aria-invalid={error !== null}
        aria-describedby={`${id}-info`}
        {...events}
      />
    </FieldLayout>
  );
}

type Option = { value: string; label: string };

type OptionFieldProps = {
  label: string;
  name: string;
  options: Option[];
  defaultValue?: string;
};

/** Her zaman geçerli bir değeri olan liste */
export function SelectField({
  label,
  name,
  options,
  defaultValue,
}: OptionFieldProps) {
  const { id, error, savedValue, events } = useField(name, {});
  return (
    <FieldLayout id={id} label={label} optional={false} error={error}>
      <Select
        id={id}
        name={name}
        defaultValue={savedValue ?? defaultValue}
        aria-invalid={error !== null}
        aria-describedby={`${id}-info`}
        {...events}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </FieldLayout>
  );
}

/** Zorunlu tek seçim; az sayıda seçenek yan yana görünür. */
export function ChoiceField({
  label,
  name,
  options,
  defaultValue,
  missingMessage,
}: OptionFieldProps & { missingMessage: string }) {
  const { id, error, savedValue, events } = useField(name, {
    valueMissing: missingMessage,
  });
  return (
    <fieldset aria-describedby={`${id}-info`} className="grid gap-1.5">
      <legend className="mb-1.5 font-semibold">{label}</legend>
      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="border-input bg-background has-checked:border-primary has-checked:outline-primary flex min-h-11 items-center gap-3 rounded-md border px-3 has-checked:outline-2 has-checked:-outline-offset-2"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              required
              defaultChecked={(savedValue ?? defaultValue) === option.value}
              className="accent-primary size-5 shrink-0"
              onInvalid={events.onInvalid}
              onChange={events.onChange}
            />
            {option.label}
          </label>
        ))}
      </div>
      <FieldInfo id={id} error={error} />
    </fieldset>
  );
}
