import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import HomePage from "@/app/(herkese-acik)/page";

const CLOSED = "Analiz servisi şu an kapalı";

const render = async () =>
  renderToStaticMarkup(
    await HomePage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    }),
  );

describe("ana sayfanın içeriği", () => {
  it("örnek verinin örnek olduğunu yazar, sorular JavaScript olmadan açılır", async () => {
    const html = await render();
    expect(html.match(/data-mock/g)).toHaveLength(2);
    expect(
      html.match(/gerçek bir (motosiklete|ilana) ait değildir/g),
    ).toHaveLength(2);
    expect(html.match(/<details/g)?.length).toBeGreaterThanOrEqual(5);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("kopya çizimlerin gösterdiği motosiklet sayfada bir kez vardır", async () => {
    const html = await render();
    expect(html.match(/id="motosiklet"/g)).toHaveLength(1);
    expect(html).toContain('href="#motosiklet"');
  });
});

describe("ana sayfadaki analiz uyarısı", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("AI ayarlıyken görünmez; ekspertiz uyarısı kalır", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("AI_API_KEY", "deneme");
    const html = await render();
    expect(html).not.toContain(CLOSED);
    expect(html).toContain("Motolens ekspertiz değildir");
  });

  it("anahtar yokken görünür", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("AI_API_KEY", "");
    expect(await render()).toContain(CLOSED);
  });
});
