import { test, expect } from "@playwright/test";
import {
  installFocusDiagnostic,
  recordFocusDiagnostic,
} from "./helpers/focus-diagnostic";
test.use({ hasTouch: true, viewport: { width: 375, height: 900 } });
test.beforeEach(async ({ page }) => {
  await installFocusDiagnostic(page);
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test.afterEach(async ({ page }, info) => recordFocusDiagnostic(page, info));
test("V4 earliest interactive marketplace menu preserves the explicit user focus target", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let activated = false;
    const observer = new MutationObserver(() => {
      const trigger = document.querySelector<HTMLButtonElement>(
        "[data-native-menu-trigger]",
      );
      if (!activated && trigger && !trigger.disabled) {
        activated = true;
        trigger.focus();
        trigger.click();
        observer.disconnect();
      }
    });
    observer.observe(document, {
      subtree: true,
      attributes: true,
      childList: true,
    });
  });
  await page.goto("/packages/compare");
  const trigger = page.locator("[data-native-menu-trigger]");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("navigation", { name: "Mobile", exact: true }),
  ).toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(
    page
      .getByRole("navigation", { name: "Mobile", exact: true })
      .getByRole("link", { name: "Account", exact: true }),
  ).toHaveAttribute("href", "/account");
});
