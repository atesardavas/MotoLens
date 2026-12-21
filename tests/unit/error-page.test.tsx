import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ErrorPage from "@/app/error";

describe("hata sayfası", () => {
  const secretDetail = "gizli-ic-hata-ayrintisi";
  const html = renderToStaticMarkup(
    <ErrorPage error={new Error(secretDetail)} retry={vi.fn()} />,
  );

  it("ne olduğunu ve ne yapılabileceğini Türkçe söyler", () => {
    expect(html).toContain("Sayfa açılamadı");
    expect(html).toContain("Tekrar dene");
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Ana sayfaya dön<\/a>/);
  });

  it("iç hata ayrıntısını kullanıcıya göstermez", () => {
    expect(html).not.toContain(secretDetail);
  });
});
