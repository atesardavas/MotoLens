"use client"; // Gönderimden önce alanları denetler ve ilk hatalı alana gider.

import {
  useState,
  type ReactNode,
  type RefObject,
  type SubmitEvent,
} from "react";

type FormProps = {
  /** Ekran okuyucu için formun adı */
  label: string;
  pending: boolean;
  onValidSubmit: (formData: FormData) => void;
  /** Server action. JavaScript yüklenmeden gönderilen form da buraya gider. */
  action?: (formData: FormData) => void;
  ref?: RefObject<HTMLFormElement | null>;
  children: ReactNode;
};

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function isControl(element: Element): element is Control {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

export function Form({
  label,
  pending,
  onValidSubmit,
  action,
  ref,
  children,
}: FormProps) {
  const [invalidCount, setInvalidCount] = useState(0);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Tarayıcının ve React'in kendi gönderimi durur: ikisi de alanları boşaltır.
    event.preventDefault();
    if (pending) return; // Çift gönderim yok

    const form = event.currentTarget;
    const invalid = Array.from(form.elements)
      .filter(isControl)
      .filter((control) => !control.checkValidity());
    // Aynı gruptaki seçenekler (radio) tek alan sayılır.
    setInvalidCount(new Set(invalid.map((control) => control.name)).size);

    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }
    onValidSubmit(new FormData(form));
  }

  return (
    <form
      ref={ref}
      // JavaScript yüklenmeden gönderilirse şifre adres çubuğuna yazılmaz. Server
      // action verilince yöntemi (POST) React kendisi yazar.
      {...(action ? { action } : { method: "post" })}
      noValidate
      aria-label={label}
      aria-busy={pending}
      onSubmit={handleSubmit}
      className="grid gap-4"
    >
      <p
        role="alert"
        className={invalidCount > 0 ? "text-danger font-semibold" : "sr-only"}
      >
        {invalidCount > 0
          ? `Gönderilemedi: ${invalidCount} alanda düzeltme gerekiyor.`
          : null}
      </p>
      {children}
    </form>
  );
}
