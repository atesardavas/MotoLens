import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const css = readFileSync(
  new URL("../../src/app/globals.css", import.meta.url),
  "utf8",
);
const [lightCss, darkCss] = css.split("@media (prefers-color-scheme: dark) {");

type Theme = Map<string, readonly [number, number, number]>;

function readTokens(source: string): Theme {
  return new Map(
    Array.from(
      source.matchAll(/--([\w-]+): oklch\(([\d.]+) ([\d.]+) ([\d.]+)\);/g),
      ([, name, l, c, h]) => [name, [Number(l), Number(c), Number(h)] as const],
    ),
  );
}

const themes = { açık: readTokens(lightCss), koyu: readTokens(darkCss) };

/** oklch → doğrusal sRGB → WCAG bağıl parlaklık */
function luminance(theme: Theme, name: string): number {
  const token = theme.get(name);
  if (!token) throw new Error(`Token yok: ${name}`);
  const [lightness, chroma, hue] = token;
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const red = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const green = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const blue = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(theme: Theme, first: string, second: string): number {
  const [light, dark] = [
    luminance(theme, first),
    luminance(theme, second),
  ].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const textPairs = [
  ["foreground", "background"],
  ["foreground", "card"],
  ["foreground", "muted"],
  ["foreground", "warning-soft"],
  ["foreground", "danger-soft"],
  ["foreground", "success-soft"],
  ["foreground", "info-soft"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["primary", "background"],
  ["primary", "card"],
  ["primary", "muted"],
  ["hero", "hero-foreground"],
  ["hero", "hero-muted"],
  ["hero", "lamp"],
  ["hero-deep", "hero-foreground"],
  ["hero-deep", "hero-muted"],
  ["lamp-foreground", "lamp"],
  ["primary-foreground", "primary"],
  ["primary-foreground", "primary-hover"],
  ["primary-foreground", "danger"],
  ["primary-foreground", "danger-hover"],
  ["danger", "background"],
  ["success", "success-soft"],
  ["warning", "warning-soft"],
  ["danger", "danger-soft"],
  ["info", "info-soft"],
  ["risk-low", "risk-low-soft"],
  ["risk-medium", "risk-medium-soft"],
  ["risk-high", "risk-high-soft"],
  ["risk-unknown", "risk-unknown-soft"],
] as const;

const componentPairs = [
  ["input", "card"],
  ["input", "background"],
  ["ring", "background"],
  ["ring", "card"],
  ["ring", "muted"],
  ["hero-foreground", "hero"],
] as const;

describe.each(Object.entries(themes))("%s tema kontrastı", (_, theme) => {
  it.each(textPairs)("metin: %s / %s en az 4,5:1", (text, surface) => {
    expect(contrast(theme, text, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(componentPairs)("bileşen: %s / %s en az 3:1", (part, surface) => {
    expect(contrast(theme, part, surface)).toBeGreaterThanOrEqual(3);
  });
});

describe("tema tokenları", () => {
  it("koyu tema, açık temadaki her rengi yeniden tanımlar", () => {
    expect([...themes.koyu.keys()].sort()).toEqual(
      [...themes.açık.keys()].sort(),
    );
  });

  it("hesap yöntemi bilinen uç değeri verir ve yetersiz çifti yakalar", () => {
    expect(contrast(themes.açık, "card", "foreground")).toBeGreaterThan(12);
    expect(contrast(themes.açık, "border", "card")).toBeLessThan(3);
  });
});
