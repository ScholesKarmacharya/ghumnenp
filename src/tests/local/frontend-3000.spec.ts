import { test, expect, type Page, type TestInfo } from "@playwright/test";

async function capture(page: Page, info: TestInfo, name: string) {
  // Full-page screenshots alone do not load offscreen lazy images. Exercise
  // the real local media endpoints and wait for decoded assets before capture.
  await page.locator("img").evaluateAll(async (images) => {
    await Promise.all(
      images.map(async (image) => {
        if (!(image instanceof HTMLImageElement))
          throw Error("Expected an image element");
        image.loading = "eager";
        try {
          await image.decode();
        } catch {
          /* Assert actual readiness below. */
        }
      }),
    );
  });
  await expect
    .poll(() =>
      page
        .locator("img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await page.screenshot({ path: info.outputPath(name), fullPage: true });
}

for (const width of [320, 375, 1440]) {
  test(`Original GhumneAd four connected experiences on localhost:3000 at ${width}`, async ({
    page,
  }, info) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === "http://localhost:3000"
        ? route.continue()
        : route.abort(),
    );
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Ghumne, home", exact: true }).first(),
    ).toBeVisible();
    await page.getByRole("main").locator('a[href="/discover"]').first().click();
    await expect(page).toHaveURL("http://localhost:3000/discover");
    await expect(
      page.getByRole("heading", {
        name: "Find your next adventure.",
        exact: true,
      }),
    ).toBeVisible();
    await capture(page, info, `discover-${width}.png`);
    await page.goto("/passport/memories/new");
    await page.getByLabel("Destination", { exact: true }).fill("Pokhara");
    await page.getByLabel("District", { exact: true }).selectOption("kaski");
    await page.getByLabel("Visit date", { exact: true }).fill("2020-01-02");
    await page
      .getByLabel("Trip title", { exact: true })
      .fill("Local integration memory");
    await page
      .getByRole("button", { name: "Save memory on this device", exact: true })
      .click();
    await expect(
      page.getByText("Memory saved privately on this device.", { exact: true }),
    ).toBeVisible();
    await page.goto("/passport");
    await expect(
      page.getByText("1 of 77 districts", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Local integration memory",
        exact: true,
      }),
    ).toBeVisible();
    await capture(page, info, `passport-${width}.png`);
    await page.goto("/challenge/play?practice=1");
    await page
      .getByRole("button", { name: "Begin practice", exact: true })
      .click();
    for (let i = 0; i < 5; i++) {
      await page
        .getByRole("group", { name: "Answer choices" })
        .getByRole("button")
        .first()
        .click();
    }
    await expect(
      page.getByText("UNTIMED PRACTICE COMPLETE", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/Practice does not award points/),
    ).toBeVisible();
    await capture(page, info, `challenge-${width}.png`);
    await page.goto("/together/create");
    await page
      .getByLabel("Trip title", { exact: true })
      .fill("Local integration group plan");
    await page.getByLabel("Destination", { exact: true }).fill("Pokhara");
    await page.getByLabel("District", { exact: true }).selectOption("kaski");
    await page.getByLabel("Departure city", { exact: true }).fill("Kathmandu");
    await page
      .getByLabel("Preferred start date", { exact: true })
      .fill("2030-01-02");
    await page
      .getByRole("button", {
        name: "Continue to group preferences",
        exact: true,
      })
      .click();
    await page
      .getByLabel("Estimated budget per traveler (NPR)", { exact: true })
      .fill("10000");
    await page
      .getByLabel("Maximum proposed group size", { exact: true })
      .fill("4");
    await page.getByLabel("Nature", { exact: true }).check();
    await page
      .getByLabel("Short description", { exact: true })
      .fill("Private local integration test; never published.");
    await page.getByLabel(/I understand future community/).check();
    await page
      .getByRole("button", { name: "Review private draft", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Save private trip draft", exact: true })
      .click();
    await page
      .getByRole("link", { name: "Open your trip draft", exact: true })
      .click();
    await expect(
      page.getByRole("heading", {
        name: "Local integration group plan",
        exact: true,
      }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: "Open planning workspace", exact: true })
      .click();
    await expect(
      page.getByLabel("Itinerary notes", { exact: true }),
    ).toBeVisible();
    await page
      .getByLabel("Itinerary notes", { exact: true })
      .fill("Local planning notes, no group publication.");
    await page
      .getByRole("button", {
        name: "Save itinerary notes locally",
        exact: true,
      })
      .click();
    await page.reload();
    await expect(
      page.getByLabel("Itinerary notes", { exact: true }),
    ).toHaveValue("Local planning notes, no group publication.");
    await capture(page, info, `together-${width}.png`);
    await page.goto("/packages");
    await expect(page.locator("[data-package-card]")).toHaveCount(0);
    for (const href of ["/discover", "/passport", "/challenge", "/together"]) {
      await page.goto(href);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Root layout hydration must commit before changing its HTML attributes.
      // The dock intentionally renders an empty stable shell until that commit.
      await expect(page.locator("[data-mobile-dock] a")).toHaveCount(5);
      if (width === 320)
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      expect(new URL(page.url()).origin).toBe("http://localhost:3000");
    }
    expect(errors).toEqual([]);
  });
}
