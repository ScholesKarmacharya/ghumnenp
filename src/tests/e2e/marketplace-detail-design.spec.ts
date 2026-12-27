import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const base = "/ui-preview/marketplace";
const detail = `${base}/demo-agency-0/demo-mustang-1`;
const output = "test-results/marketplace-turn3b";
const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

test("gallery selection preserves factual alt text, credits, keyboard focus and one selected control", async ({
  page,
}) => {
  await page.goto(`${detail}?travelers=4&scenario=detail-gallery`, {
    waitUntil: "networkidle",
  });
  const gallery = page.getByRole("region", { name: "Package photographs" });
  const choices = gallery.getByRole("group", {
    name: "Choose a package photo",
  });
  await expect(choices.getByRole("button")).toHaveCount(3);
  await expect(choices.getByRole("button", { pressed: true })).toHaveCount(1);
  await expect(gallery.getByRole("status")).toHaveText("Photo 1 of 3");
  const third = choices.getByRole("button", { name: /^Show photo 3 of 3:/ });
  await third.focus();
  await third.press("Enter");
  await expect(third).toBeFocused();
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(gallery.getByRole("status")).toHaveText("Photo 3 of 3");
  const second = choices.getByRole("button", { name: /^Show photo 2 of 3:/ });
  await second.focus();
  await second.press("Space");
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(choices.getByRole("button", { pressed: true })).toHaveCount(1);
  await expect(gallery.locator("figure img")).toHaveAttribute(
    "alt",
    "Illustrative Langtang National Park photograph, not a photograph of this synthetic Mustang package",
  );
  await expect(gallery.locator("figcaption")).toContainText(
    "Sergey Pesterev / Wikimedia Commons",
  );
  await expect(gallery.locator("figcaption")).toContainText("CC BY-SA 4.0");
  for (const button of await choices.getByRole("button").all()) {
    const bounds = await button.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
});

test("failed gallery and thumbnail images retain usable controls and credits", async ({
  page,
}) => {
  await page.route("**/_next/image?*", (route) => route.abort());
  await page.goto(`${detail}?travelers=4&scenario=detail-gallery`, {
    waitUntil: "networkidle",
  });
  const gallery = page.getByRole("region", { name: "Package photographs" });
  await expect(
    gallery.getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  const second = gallery.getByRole("button", { name: /^Show photo 2 of 3:/ });
  await second.focus();
  await second.press("Enter");
  await expect(second).toBeFocused();
  await expect(gallery.getByRole("status")).toHaveText("Photo 2 of 3");
  await expect(
    gallery.getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  await expect(gallery.locator("figcaption")).toContainText("CC BY-SA 4.0");
});

test("related journey cards retain the existing three-result limit and canonical trip context", async ({
  page,
}) => {
  await page.goto(
    `${detail}?travelers=4&compare=demo-package-1,demo-package-4&season=Autumn`,
    { waitUntil: "networkidle" },
  );
  const related = page.getByRole("region", {
    name: "Other journeys to consider",
  });
  await expect(related.getByRole("listitem")).toHaveCount(3);
  for (const entry of await related.getByRole("listitem").all()) {
    await expect(entry).toContainText(/\d+ days \/ \d+ nights/);
    await expect(entry).toContainText(
      /Demonstration agency|Himalayan Trailblazers|Mustang Heritage Treks|Annapurna Foothills Travel/,
    );
    await expect(entry).toContainText(/Pokhara → Mustang|Mustang/);
    const link = entry.getByRole("link");
    const url = new URL((await link.getAttribute("href"))!, "http://localhost");
    expect(url.pathname).not.toBe(detail);
    expect(url.searchParams.get("travelers")).toBe("4");
    expect(url.searchParams.get("compare")).toBe(
      "demo-package-1,demo-package-4",
    );
    expect(url.searchParams.get("season")).toBe("Autumn");
  }
  await expect(page.locator("main")).not.toContainText(
    /verified agency|traveler protection|book now/i,
  );
  const quote = page.getByRole("complementary", {
    name: "Group price and inquiry",
  });
  await expect(
    quote.getByRole("form", { name: /Ask Demonstration agency/ }),
  ).toBeVisible();
  await expect(quote.getByRole("link")).toHaveCount(1);
  await expect(quote).toContainText(
    "Indicative package charges, not a booking or a guaranteed price.",
  );
});

for (const width of [320, 375, 768, 1440])
  test(`detail design places pricing correctly and reflows at ${width}px including 200% text`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const scenario of ["detail-gallery", "detail-missing"]) {
      await page.goto(`${detail}?travelers=4&scenario=${scenario}`, {
        waitUntil: "networkidle",
      });
      for (const fontSize of ["100%", "200%"]) {
        await page.evaluate((value) => {
          document.documentElement.style.fontSize = value;
        }, fontSize);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${width}px ${fontSize} ${scenario}: page reflow`,
        ).toBe(true);
        const quote = page.getByRole("complementary", {
          name: "Group price and inquiry",
        });
        const overview = page.getByRole("region", {
          name: "The journey",
          exact: true,
        });
        const itinerary = page.getByRole("region", {
          name: "Day by day",
          exact: true,
        });
        expect(
          await quote.evaluate((element) =>
            Boolean(
              element.compareDocumentPosition(
                document.getElementById("package-itinerary-title")!,
              ) & Node.DOCUMENT_POSITION_FOLLOWING,
            ),
          ),
        ).toBe(true);
        const q = (await quote.boundingBox())!,
          o = (await overview.boundingBox())!,
          i = (await itinerary.boundingBox())!;
        if (width < 1024) expect(q.y + q.height).toBeLessThanOrEqual(i.y);
        else {
          expect(q.x).toBeGreaterThanOrEqual(o.x + o.width);
          expect(Math.abs(q.y - o.y)).toBeLessThanOrEqual(2);
        }
        if (scenario === "detail-missing") {
          const gallery = page.getByRole("region", {
            name: "Package photographs",
          });
          await expect(gallery.getByRole("button")).toHaveCount(0);
          for (const text of [
            "Photo unavailable",
            "Explore the journey details below",
          ])
            expect(
              await gallery
                .getByText(text, { exact: true })
                .evaluate((element) => {
                  const inner = element.getBoundingClientRect(),
                    outer =
                      element.parentElement!.parentElement!.getBoundingClientRect();
                  return (
                    inner.left >= outer.left &&
                    inner.right <= outer.right &&
                    inner.top >= outer.top &&
                    inner.bottom <= outer.bottom
                  );
                }),
              `${width}px ${fontSize}: fallback containment`,
            ).toBe(true);
        } else {
          const image = (await page
            .getByRole("region", { name: "Package photographs" })
            .locator("figure img")
            .boundingBox())!;
          const expectedRatio = width < 640 ? 1.6 : width < 1024 ? 2 : 2.5;
          expect(
            Math.abs(image.width / image.height - expectedRatio),
          ).toBeLessThan(0.03);
        }
      }
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "100%";
      });
    }
    await page.goto(
      `${detail}?travelers=4&startsOn=2026-11-01&endsOn=2026-11-05&scenario=detail-gallery`,
      { waitUntil: "networkidle" },
    );
    await mkdir(output, { recursive: true });
    await page.screenshot({
      path: `${output}/detail-gallery-${width}.png`,
      fullPage: true,
    });
    await page.screenshot({
      path: `${output}/detail-gallery-${width}-viewport.png`,
    });
    await page.goto(
      `${detail}?travelers=4&startsOn=2026-11-01&endsOn=2026-11-05`,
      { waitUntil: "networkidle" },
    );
    await page.screenshot({
      path: `${output}/detail-${width}.png`,
      fullPage: true,
    });
    await page.screenshot({ path: `${output}/detail-${width}-viewport.png` });
  });
