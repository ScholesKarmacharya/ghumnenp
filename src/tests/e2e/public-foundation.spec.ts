import {
  installFocusDiagnostic,
  recordFocusDiagnostic,
} from "./helpers/focus-diagnostic";
import { openDiscoverShortcuts } from "./helpers/discover-navigation";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ hasTouch: true });
test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
const widths = [320, 375, 390, 768, 1024, 1440, 1920];
for (const width of widths) {
  test(`capture public shell ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Your next story starts in Nepal.",
        exact: true,
      }),
    ).toBeVisible();
    await page
      .getByRole("img", {
        name: "Sunset over the Himalayan ridges of Langtang National Park, Nepal",
        exact: true,
      })
      .evaluate((node: HTMLImageElement) => node.decode());
    await page.evaluate(() => document.fonts.ready);
    await page
      .getByRole("banner")
      .getByRole("img", { name: "Ghumne", exact: true })
      .evaluate((node: HTMLImageElement) => node.decode());
    await page.screenshot({ path: info.outputPath(`home-${width}.png`) });
    await page.getByRole("contentinfo").screenshot({
      path: info.outputPath(`footer-${width}.png`),
      // Section evidence only: a sticky header must not cover the footer.
      style: "[data-site-header] { visibility: hidden !important; }",
    });
  });
  test(`public shell reflow and navigation ${width}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const size of ["100%", "200%"]) {
      await page.evaluate((fontSize) => {
        document.documentElement.style.fontSize = fontSize;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      for (const region of [
        page.getByRole("banner"),
        page.getByRole("contentinfo"),
      ]) {
        const logo = region.getByRole("img", { name: "Ghumne", exact: true });
        const box = (await logo.boundingBox())!;
        expect(box.width).toBe(width >= 1024 ? 160 : 125);
        expect(Math.abs(box.height - box.width / 3)).toBeLessThan(1);
      }
      const footer = page.getByRole("navigation", {
        name: "Footer",
        exact: true,
      });
      for (const name of [
        "Explore Nepal",
        "Travelers",
        "Travel agencies",
        "Company",
        "Support",
      ])
        await expect(
          footer.getByRole("heading", { name, exact: true }),
        ).toBeVisible();
      // Legal column stays hidden until real policy pages exist.
      await expect(footer.getByRole("heading", { name: "Legal" })).toHaveCount(
        0,
      );
      await expect(
        footer.getByText("Privacy and terms pages are in preparation."),
      ).toHaveCount(0);
      expect(
        await footer
          .locator('a[href="/privacy"],a[href="/terms"],a[href="#"]')
          .count(),
      ).toBe(0);
      for (const link of await footer.getByRole("link").all()) {
        const box = await link.boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(44);
      }
      if (width < 1024) {
        await page
          .getByRole("button", { name: "Open navigation menu", exact: true })
          .tap();
        const menu = page.getByRole("navigation", {
          name: "Mobile",
          exact: true,
        });
        await menu.getByRole("link", { name: "Account", exact: true }).focus();
        await expect(
          menu.getByRole("link", { name: "Account", exact: true }),
        ).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(menu).toBeHidden();
        await expect(
          page.getByRole("button", {
            name: "Open navigation menu",
            exact: true,
          }),
        ).toBeFocused();
      }
    }
    expect(errors).toEqual([]);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(`enlarged-${width}.png`) });
  });
}

for (const width of [375, 1024, 1440])
  test(`nested public marketplace context ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [route, state] of [
      ["/packages", "page"],
      ["/packages/compare", "location"],
      ["/agencies/example-agency/packages/example-trip", "location"],
    ]) {
      await page.goto(route!);
      if (width < 1024)
        await page.getByRole("button", { name: "Open navigation menu" }).tap();
      if (width >= 1024) await openDiscoverShortcuts(page);
      const nav = page.getByRole("navigation", {
        name: width < 1024 ? "Mobile" : "Primary",
        exact: true,
      });
      await expect(
        nav.getByRole("link", { name: "Travel Packages", exact: true }),
      ).toHaveAttribute("aria-current", state!);
      expect(await page.locator("[data-package-card]").count()).toBe(0);
      await expect(
        nav.getByRole("link", { name: "Account", exact: true }),
      ).toHaveAttribute("href", "/account");
    }
  });

test("short mobile menu scrolls to every link and preserves Escape focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 390 });
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.getByRole("button", { name: "Open navigation menu" }).tap();
  const menu = page.getByRole("navigation", { name: "Mobile", exact: true });
  const account = menu.getByRole("link", { name: "Account", exact: true });
  await account.focus();
  const position = await account.boundingBox();
  expect(position!.y).toBeGreaterThanOrEqual(0);
  expect(position!.y + position!.height).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation menu" }),
  ).toBeFocused();
});

test("footer destinations and anchors resolve without inventing support channels or policies", async ({
  page,
}) => {
  await page.goto("/");
  const urls = await page
    .getByRole("navigation", { name: "Footer", exact: true })
    .getByRole("link")
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLAnchorElement).getAttribute("href")!),
    );
  for (const href of urls) {
    const target = new URL(href, "http://localhost:3126");
    expect([
      "/",
      "/packages",
      "/account",
      "/login",
      "/forgot-password",
      "/faq",
      "/destinations",
      "/destinations/mustang",
      "/agencies",
      "/inquiry",
      "/saved",
      "/discover",
      "/passport",
      "/challenge",
      "/together",
    ]).toContain(target.pathname);
    if (target.hash) expect(await page.locator(target.hash).count()).toBe(1);
  }
  expect(
    urls.some((href) =>
      /mailto:|tel:|facebook|instagram|\/privacy|\/terms/.test(href),
    ),
  ).toBe(false);
});

test.beforeEach(async ({ page }) => installFocusDiagnostic(page));
test.afterEach(async ({ page }, info) => recordFocusDiagnostic(page, info));
