import "server-only";

import sharp from "sharp";
import { z } from "zod";

import { buildVehicleText, SYSTEM_PROMPT } from "./prompt";
import { ProviderError, type AIAnalysisProvider } from "./provider";
import { reportSchema } from "./report-schema";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/models";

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
  candidates: z
    .array(
      z.object({
        content: z
          .object({
            parts: z
              .array(
                z.object({
                  text: z.string().optional(),
                  thought: z.boolean().optional(),
                }),
              )
              .optional(),
          })
          .optional(),
        finishReason: z.string().optional(),
      }),
    )
    .optional(),
  promptFeedback: z.object({ blockReason: z.string().optional() }).optional(),
  usageMetadata: z
    .object({
      promptTokenCount: z.number().optional(),
      candidatesTokenCount: z.number().optional(),
      thoughtsTokenCount: z.number().optional(),
    })
    .optional(),
});

delete responseSchema.$schema;

const REFUSALS = [
  "SAFETY",
  "RECITATION",
  "BLOCKLIST",
  "PROHIBITED_CONTENT",
  "SPII",
  "IMAGE_SAFETY",
];

function toHttpError(status: number): ProviderError {
  // Yalnızca durum kodu; yanıt gövdesi istek içeriği taşıyabilir.
  console.error("[analiz] Gemini", status);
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
          return {
            inlineData: {
              mimeType: "image/webp",
              data: small.toString("base64"),
            },
          };
        }),
      );

      let response: Response;
      try {
        response = await fetch(`${API_URL}/${model}:generateContent`, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [
              {
                role: "user",
                // Her fotoğraftan önce sırası yazılır: photo_index karışmasın.
                parts: [
                  ...photos.flatMap((photo, index) => [
                    { text: `photo_index ${index}:` },
                    photo,
                  ]),
                  { text: buildVehicleText(input) },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              responseJsonSchema: responseSchema,
              maxOutputTokens,
            },
          }),
        });
      } catch {
        throw new ProviderError("provider_error", true); // Ağ hatası
      }
      if (!response.ok) throw toHttpError(response.status);

      const reply = replySchema.safeParse(
        await response.json().catch(() => null),
      );
      if (!reply.success) throw new ProviderError("provider_error", true);
      const { candidates, promptFeedback, usageMetadata } = reply.data;
      const usage = {
        inputTokens: usageMetadata?.promptTokenCount ?? 0,
        outputTokens:
          (usageMetadata?.candidatesTokenCount ?? 0) +
          (usageMetadata?.thoughtsTokenCount ?? 0),
        costUsd: 0, // Ücretsiz katman; faturalandırma açılırsa hesaplanmalıdır.
      };
      const candidate = candidates?.[0];
      if (
        promptFeedback?.blockReason ||
        REFUSALS.includes(candidate?.finishReason ?? "")
      ) {
        throw new ProviderError("refused", false, usage);
      }
      const text = (candidate?.content?.parts ?? [])
        .filter(({ thought }) => !thought)
        .map((part) => part.text ?? "")
        .join("");
      return { text, usage };
    },
  };
}
