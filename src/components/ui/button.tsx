import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

// shadcn/ui butonundan uyarlandı; tarayıcının kendi <button> öğesini kullanır
// ve `cn` çağırmaz: bu dosya error.tsx üzerinden her sayfayla birlikte iner, `cn`
// ise tek başına yaklaşık 11 KB'tır (A-29). className'i yalnızca varyantla
// çakışmayan sınıflar için kullan. En az 44 px yükseklik 03-ux kuralına göredir.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-center font-semibold transition-[background-color,translate] select-none active:translate-y-0.5 disabled:cursor-not-allowed aria-disabled:cursor-progress motion-reduce:transition-none",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover disabled:bg-muted disabled:text-muted-foreground aria-disabled:bg-primary-hover",
        secondary:
          "border-input bg-card text-foreground hover:bg-muted active:bg-border disabled:bg-muted disabled:text-muted-foreground border",
        ghost:
          "text-primary hover:bg-muted active:bg-border disabled:text-muted-foreground underline-offset-4",
        destructive:
          "bg-danger text-primary-foreground hover:bg-danger-hover active:bg-danger-hover disabled:bg-muted disabled:text-muted-foreground",
      },
      size: {
        sm: "min-h-11 px-3 text-sm",
        md: "min-h-11 px-4 text-base",
        lg: "min-h-12 px-6 text-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** İşlem sürüyor: buton focus'u kaybetmez ama yeniden çalışmaz. */
    pending?: boolean;
  };

function Button({
  className,
  variant,
  size,
  type = "button",
  pending = false,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      aria-disabled={pending || undefined}
      onClick={pending ? (event) => event.preventDefault() : onClick}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}

export { Button, buttonVariants };
