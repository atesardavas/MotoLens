import { expect, type Page } from "@playwright/test";

/** Yatay taşma, tek h1, dokunma hedefi ve birincil eylem sayısı */
export async function expectSoundLayout(page: Page) {
  const report = await page.evaluate(() => {
    // Hareket sürerken ölçü kesirli çıkar (43,99 px); hareket son hâline alınır.
    for (const animation of document.getAnimations()) {
      if (animation.timeline instanceof DocumentTimeline) animation.finish();
    }
    const isVisible = (element: Element) =>
      element.checkVisibility() && element.getBoundingClientRect().width > 1;
    const targets = Array.from(
      document.querySelectorAll("a, button, summary, input:not([type=radio])"),
    ).filter(isVisible);
    return {
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      headings: document.querySelectorAll("h1").length,
      smallTargets: targets
        .filter((element) => element.getBoundingClientRect().height < 44)
        .map((element) => element.textContent),
      primaryActions: Array.from(
        document.querySelectorAll("main .bg-primary"),
      ).filter((element) => element.matches("a, button") && isVisible(element))
        .length,
    };
  });
  expect(report.overflow).toBeLessThanOrEqual(0);
  expect(report.headings).toBe(1);
  expect(report.smallTargets).toEqual([]);
  expect(report.primaryActions).toBeLessThanOrEqual(1);
}

export function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}
