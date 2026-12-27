import { expect, test } from "@playwright/test";
import { expectReducedMotionSettled } from "./helpers/reduced-motion";
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => route.abort());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent(
    '<main><div id="target">Local motion fixture</div></main>',
  );
});
test("motion assertion accepts finite 0.01ms effects after lifecycle completion", async ({
  page,
}) => {
  await page.evaluate(() =>
    document
      .querySelector("#target")!
      .animate([{ opacity: 0.8 }, { opacity: 1 }], { duration: 0.01 }),
  );
  await expectReducedMotionSettled(page);
});
for (const [name, options] of [
  ["long duration", { duration: 1000 }],
  ["positive delay", { duration: 0.01, delay: 1000 }],
  ["infinite motion", { duration: 0.01, iterations: Infinity }],
] as const)
  test(`motion assertion rejects ${name} before waiting it away`, async ({
    page,
  }) => {
    await page.evaluate(
      (settings) =>
        document
          .querySelector("#target")!
          .animate([{ opacity: 0.8 }, { opacity: 1 }], settings),
      options,
    );
    await expect(expectReducedMotionSettled(page)).rejects.toThrow(
      "sustained, delayed or infinite",
    );
  });
test("motion assertion fails if an otherwise short animation never finishes", async ({
  page,
}) => {
  await page.evaluate(() => {
    const animation = document
      .querySelector("#target")!
      .animate([{ opacity: 0.8 }, { opacity: 1 }], { duration: 0.01 });
    animation.pause();
  });
  await expect(expectReducedMotionSettled(page, 200)).rejects.toThrow(
    "did not settle",
  );
});
test("motion assertion requires an actual reduced-motion preference", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(expectReducedMotionSettled(page)).rejects.toThrow(
    "media preference is required",
  );
});
