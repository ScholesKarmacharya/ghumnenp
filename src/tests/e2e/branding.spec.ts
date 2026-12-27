import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});

for (const width of [320, 375, 768, 1440])
  test(`official header logo keeps its proportions and navigation at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = page.getByRole("banner");
    const brand = header.getByRole("link", {
      name: "Ghumne, home",
      exact: true,
    });
    const image = brand.getByRole("img", { name: "Ghumne", exact: true });
    await expect(brand).toHaveAttribute("href", "/");
    await expect(brand).toHaveText("");
    await expect(image).toHaveAttribute("width", "474");
    await expect(image).toHaveAttribute("height", "158");
    await image.evaluate((node: HTMLImageElement) => node.decode());
    const box = (await image.boundingBox())!;
    expect(box.width).toBe(width >= 1024 ? 160 : 125);
    expect(Math.abs(box.height - box.width / 3)).toBeLessThan(1);
    expect((await brand.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: info.outputPath(`homepage-logo-${width}.png`),
    });
    if (width < 1024) {
      await header.getByRole("button", { name: "Open navigation" }).tap();
      const menu = header.getByRole("navigation", {
        name: "Mobile",
        exact: true,
      });
      await expect(
        menu.getByRole("link", { name: "Account", exact: true }),
      ).toHaveAttribute("href", "/account");
      if (width === 375)
        await page.screenshot({
          path: info.outputPath("mobile-menu-logo.png"),
        });
      await menu.getByRole("link", { name: "Find My Trip", exact: true }).tap();
      await expect(menu).toBeHidden();
      await expect(page.locator("#finder-title")).toBeFocused();
    } else {
      await expect(
        header
          .getByRole("navigation", { name: "Primary", exact: true })
          .getByRole("link", { name: "Account", exact: true }),
      ).toBeVisible();
    }
    await page.goto("/packages");
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Ghumne, home", exact: true })
      .click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Your next story starts in Nepal.",
        exact: true,
      }),
    ).toBeVisible();
  });

for (const width of [320, 375, 768, 1440])
  test(`logo and header reserve the same space before and after loading at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      (url) =>
        url.pathname === "/_next/image" &&
        url.searchParams.get("url") === "/images/ghumnelogo.png",
      async (route) => {
        await gate;
        await route.continue();
      },
    );
    try {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      const image = page
        .getByRole("banner")
        .getByRole("img", { name: "Ghumne", exact: true });
      const before = await image.boundingBox();
      const headerBefore = await page.getByRole("banner").boundingBox();
      expect(
        await image.evaluate((node: HTMLImageElement) => node.complete),
      ).toBe(false);
      release();
      await image.evaluate((node: HTMLImageElement) => node.decode());
      expect(await image.boundingBox()).toEqual(before);
      expect(await page.getByRole("banner").boundingBox()).toEqual(
        headerBefore,
      );
    } finally {
      release();
    }
  });

test("header logo retains a visible keyboard focus indicator", async ({
  page,
}) => {
  await page.goto("/");
  const brand = page
    .getByRole("banner")
    .getByRole("link", { name: "Ghumne, home", exact: true });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(brand).toBeFocused();
  const style = await brand.evaluate((element) => {
    const s = getComputedStyle(element);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
  });
  expect(style.style).not.toBe("none");
  expect(style.width).toBeGreaterThanOrEqual(2);
});
