import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  fitWithin,
  getPhotoErrorMessage,
  isRetryable,
  PHOTO_MAX_UPLOAD_BYTES,
} from "@/lib/photo";
import { checkSource } from "@/lib/photo-client";
import {
  detectPhotoType,
  PREVIEW_MAX_EDGE,
  processPhoto,
} from "@/lib/server/photo-processing";
import { readLimitedBody } from "@/lib/server/photo-request";

const canvas = (width = 1200, height = 800) =>
  sharp({ create: { width, height, channels: 3, background: "#336677" } });

const jpeg = await canvas()
  .withExif({
    IFD0: { Make: "GizliKamera" },
    IFD3: { GPSLatitudeRef: "N", GPSLatitude: "41/1 0/1 0/1" },
  })
  .withMetadata({ orientation: 6 })
  .jpeg()
  .toBuffer();
const png = await canvas().png().toBuffer();
const webp = await canvas().webp().toBuffer();

describe("processPhoto", () => {
  it("üç türü de WebP'ye çevirir ve küçük önizleme üretir", async () => {
    for (const [file, type] of [
      [jpeg, "image/jpeg"],
      [png, "image/png"],
      [webp, "image/webp"],
    ] as const) {
      const { data } = await processPhoto(file, type);
      const preview = await sharp(data?.preview).metadata();
      expect(detectPhotoType(data?.full ?? Buffer.alloc(0))).toBe("image/webp");
      expect(preview.format).toBe("webp");
      expect(Math.max(preview.width, preview.height)).toBe(PREVIEW_MAX_EDGE);
    }
  });

  it("EXIF ve GPS bilgisini siler, yönü görsele uygular (T-06)", async () => {
    // Örnek dosyada bilgiler gerçekten var; yoksa test bir şey kanıtlamaz.
    const source = await sharp(jpeg).metadata();
    expect(source.orientation).toBe(6);
    expect(source.exif?.includes(Buffer.from([0x25, 0x88]))).toBe(true); // GPS
    expect(jpeg.includes("GizliKamera")).toBe(true);

    const { data } = await processPhoto(jpeg, "image/jpeg");
    for (const output of [data?.full, data?.preview]) {
      const metadata = await sharp(output).metadata();
      expect(metadata).not.toHaveProperty("exif");
      expect(metadata).not.toHaveProperty("xmp");
      expect(metadata).not.toHaveProperty("iptc");
      expect(metadata.orientation).toBeUndefined();
      expect(output?.includes("GizliKamera")).toBe(false);
      expect(metadata.height).toBeGreaterThan(metadata.width);
    }
  });

  it("beyanı ile imzası uyuşmayan dosyayı reddeder (T-05)", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>');
    const gif = await canvas(10, 10).gif().toBuffer();
    for (const [file, type] of [
      [svg, "image/jpeg"],
      [gif, "image/png"],
      [Buffer.from("<script>alert(1)</script>"), "image/webp"],
      [png, "image/jpeg"],
      [svg, "image/svg+xml"],
      [jpeg, "text/html"],
      [jpeg, null],
      [Buffer.alloc(0), "image/jpeg"],
    ] as const) {
      expect((await processPhoto(file, type)).error).toBe("unsupported_type");
    }
  });

  it("imzası doğru ama bozuk veya yarım dosyayı reddeder", async () => {
    for (const file of [
      Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(500)]),
      jpeg.subarray(0, jpeg.byteLength / 2),
    ]) {
      expect((await processPhoto(file, "image/jpeg")).error).toBe("unreadable");
    }
  });

  it("2048 pikseli ve 4 MB'ı aşanı reddeder, tam sınırı kabul eder", async () => {
    // Küçük dosya, açılınca 100 milyon piksel olur.
    const bomb = await sharp({
      create: { width: 10000, height: 10000, channels: 3, background: "red" },
      limitInputPixels: false,
    })
      .png()
      .toBuffer();
    expect(bomb.byteLength).toBeLessThan(PHOTO_MAX_UPLOAD_BYTES);
    expect((await processPhoto(bomb, "image/png")).error).toBe(
      "too_many_pixels",
    );
    const wide = await canvas(2049, 10).jpeg().toBuffer();
    expect((await processPhoto(wide, "image/jpeg")).error).toBe(
      "too_many_pixels",
    );
    const limit = await canvas(2048, 2048).jpeg().toBuffer();
    expect((await processPhoto(limit, "image/jpeg")).error).toBeNull();
    const heavy = Buffer.concat([jpeg, Buffer.alloc(PHOTO_MAX_UPLOAD_BYTES)]);
    expect((await processPhoto(heavy, "image/jpeg")).error).toBe("too_large");
  });
});

describe("readLimitedBody", () => {
  const post = (body: BodyInit, headers?: HeadersInit) =>
    readLimitedBody(
      new Request("http://localhost", { method: "POST", body, headers }),
    );

  it("tam 4 MB'ı okur, bir bayt fazlasını reddeder", async () => {
    const limit = new Uint8Array(PHOTO_MAX_UPLOAD_BYTES);
    expect((await post(limit))?.byteLength).toBe(PHOTO_MAX_UPLOAD_BYTES);
    expect(await post(new Uint8Array(PHOTO_MAX_UPLOAD_BYTES + 1))).toBeNull();
  });

  it("boyut başlığı yalan söylese de okunan baytı sayar", async () => {
    const body = new Uint8Array(PHOTO_MAX_UPLOAD_BYTES + 1);
    expect(await post(body, { "content-length": "10" })).toBeNull();
    expect(await post("a", { "content-length": "99999999" })).toBeNull();
  });
});

describe("tarayıcı kuralları", () => {
  it("tür ve 8 MB kaynak sınırını dosya açılmadan denetler", () => {
    const limit = 8 * 1024 * 1024;
    expect(checkSource({ type: "image/jpeg", size: limit })).toBeNull();
    expect(checkSource({ type: "image/jpeg", size: limit + 1 })).toBe(
      "source_too_large",
    );
    expect(checkSource({ type: "image/heic", size: 1 })).toBe(
      "unsupported_type",
    );
    expect(checkSource({ type: "", size: 1 })).toBe("unsupported_type");
  });

  it("uzun kenarı sınıra indirir, küçüğü büyütmez", () => {
    expect(fitWithin(4000, 3000, 2048)).toEqual({ width: 2048, height: 1536 });
    expect(fitWithin(3000, 6000, 2048)).toEqual({ width: 1024, height: 2048 });
    expect(fitWithin(800, 600, 2048)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(9000, 1, 2048)).toEqual({ width: 2048, height: 1 });
  });

  it("istek sınırında süreyi yazar; bozuk dosyada yeniden deneme sunmaz", () => {
    expect(
      getPhotoErrorMessage({ error: "rate_limited", retryMinutes: 12 })
        .description,
    ).toBe("12 dakika sonra yeniden dene.");
    expect(isRetryable("network")).toBe(true);
    expect(isRetryable("unreadable")).toBe(false);
  });
});
