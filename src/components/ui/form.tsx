"use client"; // Gönderimden önce alanları denetler ve ilk hatalı alana gider.

import { useState, type ReactNode, type SubmitEvent } from "react";

type FormProps = {
  /** Ekran okuyucu için formun adı */
  label: string;
  pending: boolean;
  onValidSubmit: () => void;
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

export function Form({ label, pending, onValidSubmit, children }: FormProps) {
  const [invalidCount, setInvalidCount] = useState(0);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return; // Çift gönderim yok

    const invalid = Array.from(event.currentTarget.elements)
      .filter(isControl)
      .filter((control) => !control.checkValidity());
    // Aynı gruptaki seçenekler (radio) tek alan sayılır.
    setInvalidCount(new Set(invalid.map((control) => control.name)).size);

    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }
    onValidSubmit();
  }

  return (
    // method="post": JavaScript yüklenmeden gönderilirse şifre adres çubuğuna yazılmaz.
    <form
      method="post"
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
