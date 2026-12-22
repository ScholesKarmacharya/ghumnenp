import { test, expect } from "@playwright/test";
import { expectReducedMotionSettled } from "./helpers/reduced-motion";
test("V42 motion checker still rejects sustained animations before they finish", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => {
    const node = document.createElement("span");
    document.body.append(node);
    node.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 3000,
      iterations: Infinity,
    });
  });
  await expect(expectReducedMotionSettled(page)).rejects.toThrow(
    /sustained, delayed or infinite/,
  );
});
test("V42 motion checker checks transitions created on later frames", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => {
    requestAnimationFrame(() => {
      const node = document.createElement("span");
      document.body.append(node);
      node.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 3000,
        iterations: Infinity,
      });
    });
  });
  await expect(expectReducedMotionSettled(page)).rejects.toThrow(
    /sustained, delayed or infinite/,
  );
});
