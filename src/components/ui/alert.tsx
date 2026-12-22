import type { ReactNode } from "react";

const tones = {
  info: "border-info bg-info-soft",
  success: "border-success bg-success-soft",
  warning: "border-warning bg-warning-soft",
  danger: "border-danger bg-danger-soft",
} as const;

const iconColors = {
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
} as const;

type AlertProps = {
  tone?: keyof typeof tones;
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  /** Sayfa açıkken ortaya çıkan mesajlarda ekran okuyucuya duyurulur. */
  live?: "status" | "alert";
};

export function Alert({
  tone = "info",
  icon,
  title,
  children,
  live,
}: AlertProps) {
  return (
    <div
      data-slot="alert"
      role={live}
      className={`flex w-fit gap-3 rounded-md border p-4 ${tones[tone]}`}
    >
      <span aria-hidden className={`mt-0.5 shrink-0 ${iconColors[tone]}`}>
        {icon}
      </span>
      <div className="grid max-w-prose min-w-0 gap-1">
        <p className="font-semibold">{title}</p>
        {children}
      </div>
    </div>
  );
}
