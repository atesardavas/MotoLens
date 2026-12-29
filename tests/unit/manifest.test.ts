import { readFileSync } from "node:fs";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import manifest from "@/app/manifest";
import { BRAND_COLORS } from "@/lib/brand";
import { isProtectedPath } from "@/lib/auth/routes";

const css = readFileSync("src/app/globals.css", "utf8");
const [light, dark] = css.split("@media (prefers-color-scheme: dark) {");

/** oklch tokenını tarayıcının göstereceği hex renge çevirir. */
function tokenHex(source: string, name: string): string {
  const match = new RegExp(
    `--${name}: oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\);`,
  ).exec(source);
  if (!match) throw new Error(`Token yok: ${name}`);
  const [lightness, chroma, hue] = match.slice(1).map(Number);
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
    .map((linear) => Math.min(1, Math.max(0, linear)))
    .map((linear) =>
      linear <= 0.0031308
        ? 12.92 * linear
        : 1.055 * linear ** (1 / 2.4) - 0.055,
    )
    .map((value) =>
      Math.round(value * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

describe("ana ekrana ekleme (manifest)", () => {
  it("renkler tasarım tokenlarıyla aynıdır", () => {
    expect(BRAND_COLORS).toEqual({
      headerLight: tokenHex(light, "background"),
      headerDark: tokenHex(dark, "background"),
      heroLight: tokenHex(light, "hero"),
      heroDark: tokenHex(dark, "hero"),
      backgroundLight: tokenHex(light, "background"),
    });
  });

  it("panelden başlar; oturum yoksa bu sayfa girişe yönlendirir", () => {
    const { start_url, display } = manifest();
    expect(isProtectedPath(start_url ?? "")).toBe(true);
    expect(display).toBe("standalone");
  });

  it("ikon dosyaları vardır ve yazılan boyuttadır", async () => {
    const icons = manifest().icons ?? [];
    expect(icons.map(({ purpose }) => purpose)).toContain("maskable");
    for (const { src, sizes } of icons) {
      const { width, height, format } = await sharp(`public${src}`).metadata();
      expect(`${width}x${height}`, src).toBe(sizes);
      expect(format).toBe("png");
    }
  });
});
