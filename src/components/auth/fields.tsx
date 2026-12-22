import { Field } from "@/components/ui/field";
import {
  emailMessages,
  MIN_PASSWORD_LENGTH,
  newPasswordMessages,
} from "@/lib/auth/schemas";

export function EmailField({ hint }: { hint?: string }) {
  return (
    <Field
      label="E-posta"
      name="email"
      type="email"
      required
      autoComplete="email"
      hint={hint}
      messages={emailMessages}
    />
  );
}

export function NewPasswordField({ label }: { label: string }) {
  return (
    <Field
      label={label}
      name="password"
      type="password"
      required
      minLength={MIN_PASSWORD_LENGTH}
      autoComplete="new-password"
      hint={`En az ${MIN_PASSWORD_LENGTH} karakter.`}
      messages={newPasswordMessages}
    />
  );
}
