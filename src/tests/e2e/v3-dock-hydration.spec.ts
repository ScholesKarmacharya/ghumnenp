import {
  installFocusDiagnostic,
  recordFocusDiagnostic,
} from "./helpers/focus-diagnostic";
import { test, expect } from "@playwright/test";
test.use({ hasTouch: true, viewport: { width: 375, height: 900 } });
test("V3 mobile dock reconciles an input focused before hydration without moving focus", async ({
  page,
}) => {
  let release!: () => void;
  const scripts = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  await page.route("**/_next/static/**/*.js", async (r) => {
    await scripts;
    await r.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const input = page.locator("#home-destination");
  try {
    // Streamed SSR nodes can be attached inside a hidden Suspense container.
    // Native focus is only meaningful once the field is visible; scripts are
    // still held, so this retains the original pre-hydration coverage.
    await expect(input).toBeVisible();
    await expect(page.locator("[data-native-menu-trigger]")).toBeDisabled();
    await input.focus();
    await expect(input).toBeFocused();
  } finally {
    release();
  }
  await expect(page.locator("[data-native-menu-trigger]")).toBeEnabled();
  await expect(input).toBeFocused();
  await expect(page.locator("[data-mobile-dock]")).toBeHidden();
  await page.locator("#hero-title").click();
  await expect(page.locator("[data-mobile-dock]")).toBeVisible();
});

test.beforeEach(async ({ page }) => installFocusDiagnostic(page));
test.afterEach(async ({ page }, info) => recordFocusDiagnostic(page, info));
