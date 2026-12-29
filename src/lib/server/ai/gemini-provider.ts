import "server-only";

import sharp from "sharp";
import { z } from "zod";

import { buildVehicleText, SYSTEM_PROMPT } from "./prompt";
import { ProviderError, type AIAnalysisProvider } from "./provider";
import { reportSchema } from "./report-schema";

/** Google'ın standart "Bearer" anahtarını kabul eden adresi (OpenAI uyumlu biçim). */
const API_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

/** İstek boyutu sınırlı kalsın; saklanan fotoğraf değişmez. */
const PHOTO_EDGE = 1536;

/** Gemini'nin desteklemediği şema anahtarları çıkarılır; asıl kontrol parseReport'tur. */
const responseSchema: Record<string, unknown> = z.toJSONSchema(reportSchema, {
  override: ({ jsonSchema }) => {
    delete jsonSchema.minLength;
    delete jsonSchema.maxLength;
    if (jsonSchema.maximum === Number.MAX_SAFE_INTEGER) {
      delete jsonSchema.maximum;
    }
  },
});

/** Yanıtın kullanılan alanları */
const replySchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({ content: z.string().nullish() }).optional(),
        finish_reason: z.string().nullish(),
      }),
    )
    .min(1),
  usage: z
    .object({ prompt_tokens: z.number(), total_tokens: z.number() })
    .optional(),
});

delete responseSchema.$schema;

/** Google'ın sabit hata kodları, ör. FAILED_PRECONDITION. Başka metin kabul edilmez. */
const errorCodeSchema = z.string().regex(/^[A-Z_]{1,60}$/);
const errorSchema = z.object({
  error: z.object({
    status: errorCodeSchema,
    details: z
      .array(z.object({ reason: errorCodeSchema.optional().catch(undefined) }))
      .catch([]),
  }),
});

async function readErrorReason(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  const parsed = errorSchema.safeParse(Array.isArray(body) ? body[0] : body);
  if (!parsed.success) return "?";
  const { status, details } = parsed.data.error;
  const reason = details.find((detail) => detail.reason)?.reason;
  return reason ? `${status}/${reason}` : status;
}

async function toHttpError(response: Response): Promise<ProviderError> {
  const { status } = response;
  // Yalnızca kodlar; hata mesajı istek içeriği taşıyabilir.
  console.error("[analiz] Gemini", status, await readErrorReason(response));
  if (status === 429) return new ProviderError("provider_busy", false);
  return new ProviderError("provider_error", status === 408 || status >= 500);
}

/**
 * Google Gemini, ücretsiz katman (K-39). Resmi paket yerine tek bir HTTPS isteği
 * kullanılır. Ücretsiz katmanda gönderilenleri Google inceleyebilir; bu yüzden
 * yalnızca fotoğraf ve araç bilgisi gider.
 */
export function createGeminiProvider(
  apiKey: string,
  model: string,
): AIAnalysisProvider {
  return {
    name: "google-gemini",
    model,
    async analyze(input, { signal, maxOutputTokens }) {
      const photos = await Promise.all(
        input.photos.map(async ({ data }) => {
          const small = await sharp(data)
            .resize(PHOTO_EDGE, PHOTO_EDGE, {
              fit: "inside",
              withoutEnlargement: true,
            })
            .webp({ quality: 80 })
            .toBuffer();
          return `data:image/webp;base64,${small.toString("base64")}`;
        }),
      );

      let response: Response;
      try {
        response = await fetch(API_URL, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            max_tokens: maxOutputTokens,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              {
                role: "user",
                // Her fotoğraftan önce sırası yazılır: photo_index karışmasın.
                content: [
                  ...photos.flatMap((url, index) => [
                    { type: "text", text: `photo_index ${index}:` },
                    { type: "image_url", image_url: { url } },
                  ]),
                  { type: "text", text: buildVehicleText(input) },
                ],
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: { name: "rapor", schema: responseSchema },
            },
          }),
        });
      } catch {
        throw new ProviderError("provider_error", true); // Ağ hatası
      }
      if (!response.ok) throw await toHttpError(response);

      const reply = replySchema.safeParse(
        await response.json().catch(() => null),
      );
      if (!reply.success) throw new ProviderError("provider_error", true);
      const [choice] = reply.data.choices;
      const inputTokens = reply.data.usage?.prompt_tokens ?? 0;
      const usage = {
        inputTokens,
        // Toplamda, metinde görünmeyen düşünme token'ları da vardır.
        outputTokens: (reply.data.usage?.total_tokens ?? 0) - inputTokens,
        costUsd: 0, // Ücretsiz katman; faturalandırma açılırsa hesaplanmalıdır.
      };
      if (choice.finish_reason?.startsWith("content_filter")) {
        throw new ProviderError("refused", false, usage);
      }
      return { text: choice.message?.content ?? "", usage };
    },
  };
}
