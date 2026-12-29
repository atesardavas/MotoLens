import type { ComponentProps } from "react";

const controlClass =
  "border-input bg-background aria-invalid:border-danger disabled:bg-muted disabled:text-muted-foreground min-h-11 w-full rounded-md border px-3 text-base aria-invalid:border-2";

export function Input(props: Omit<ComponentProps<"input">, "className">) {
  return <input data-slot="input" className={controlClass} {...props} />;
}

/** Tarayıcının kendi listesi: telefonda alıştığı seçim ekranı açılır, ek kod inmez. */
export function Select(props: Omit<ComponentProps<"select">, "className">) {
  return <select data-slot="select" className={controlClass} {...props} />;
}

export function Textarea(props: Omit<ComponentProps<"textarea">, "className">) {
  return (
    <textarea
      data-slot="textarea"
      rows={5}
      className={`${controlClass} py-2`}
      {...props}
    />
  );
}
