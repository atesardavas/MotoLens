import { z } from "zod";

export type Message = { title: string; description: string };

/** Server action'ın forma döndürdüğü sonuç. Şifre asla geri gönderilmez. */
export type FormState = {
  error?: Message;
  success?: Message;
  fieldErrors?: Readonly<Record<string, string>>;
  /** JavaScript kapalıyken sayfa yenilenir; yazılanlar buradan geri dolar. */
  values?: Readonly<Record<string, string>>;
};

export type FormAction = (
  state: FormState,
  formData: FormData,
) => Promise<FormState>;

export const INVALID_FORM: Message = {
  title: "Gönderilemedi",
  description: "Bazı alanlarda düzeltme gerekiyor. Alanların altını oku.",
};

/** Formu şemadan geçirir; olmazsa her alanın ilk hatasını döndürür. */
export function parseForm<Schema extends z.ZodObject>(
  schema: Schema,
  formData: FormData,
):
  | { success: true; data: z.output<Schema> }
  | { success: false; state: FormState } {
  const raw = Object.fromEntries(
    Object.keys(schema.shape).map((name) => {
      const value = formData.get(name);
      return [name, typeof value === "string" ? value : ""];
    }),
  );
  const result = schema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    fieldErrors[String(issue.path[0])] ??= issue.message;
  }
  return { success: false, state: { error: INVALID_FORM, fieldErrors } };
}
