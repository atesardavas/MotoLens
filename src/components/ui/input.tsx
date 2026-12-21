import type { ComponentProps } from "react";

export function Input(props: Omit<ComponentProps<"input">, "className">) {
  return (
    <input
      data-slot="input"
      className="border-input bg-card aria-invalid:border-danger disabled:bg-muted disabled:text-muted-foreground min-h-11 w-full rounded-md border px-3 text-base aria-invalid:border-2"
      {...props}
    />
  );
}
