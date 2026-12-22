import { test, expect } from "@playwright/test";
test("V42 dock honors native input focus established before JavaScript hydration", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  try {
    // Streamed SSR may attach an input inside a hidden Suspense container.
    // Focus only the visible native control, while scripts remain held.
    await expect(page.locator("#home-destination")).toBeVisible();
    await expect(page.locator("[data-native-menu-trigger]")).toBeDisabled();
    await page.locator("#home-destination").focus();
    await expect(page.locator("#home-destination")).toBeFocused();
  } finally {
    release();
  }
  const dock = page.locator("[data-mobile-dock]");
  await expect(dock).toBeAttached();
  await expect(dock).toBeHidden();
  await expect(page.locator("#home-destination")).toBeFocused();
  await page.locator("#hero-title").click();
  await expect(dock).toBeVisible();
  expect(
    await dock
      .getByRole("link")
      .evaluateAll((links) =>
        links.every((link) => link.getBoundingClientRect().height >= 44),
      ),
  ).toBe(true);
});
