import type { ReactNode } from "react";

/** Uzun formda birbiriyle ilgili alanların başlıklı grubu */
export function FormSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="grid gap-3 border-t pt-4">
      {/* float: başlık, tarayıcının çizgi üstündeki yeri yerine grubun içinde durur. */}
      <legend className="font-heading float-left mb-3 w-full text-xl font-bold tracking-tight">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}
