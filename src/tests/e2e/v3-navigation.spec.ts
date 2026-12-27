import { test, expect } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 375, height: 900 } });

test("V3 SSR menu waits for its client controller without losing an early tap", async ({
  page,
}) => {
  let release!: () => void;
  const scripts = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await scripts;
    await route.continue();
  });
  await page.goto("/packages/compare", { waitUntil: "commit" });
  const trigger = page.getByRole("button", {
    name: "Open navigation menu",
    exact: true,
  });
  try {
    await expect(trigger).toBeVisible();
    await expect(trigger).toBeDisabled();
  } finally {
    release();
  }
  await expect(trigger).toBeEnabled();
  await trigger.tap();
  await expect(
    page.getByRole("navigation", { name: "Mobile", exact: true }),
  ).toBeVisible();
});

test("V3 early mobile navigation diagnostic", async ({ page }, info) => {
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.defineProperty(window, "__ghumneNavigationTrace", { value: events });
    for (const name of [
      "pointerdown",
      "pointerup",
      "click",
      "focusin",
      "focusout",
    ])
      document.addEventListener(
        name,
        (event) => {
          const target = event.target as Element | null;
          if (target?.closest("[data-site-header]") || name.startsWith("focus"))
            events.push({
              type: name,
              at: performance.now(),
              tag: target?.tagName,
              id: target?.id,
              name: target?.getAttribute("aria-label"),
              expanded: document
                .querySelector("[data-site-header] button[aria-expanded]")
                ?.getAttribute("aria-expanded"),
            });
        },
        true,
      );
    new MutationObserver((entries) => {
      for (const entry of entries)
        if (
          entry.target instanceof Element &&
          entry.target.closest("[data-site-header]")
        )
          events.push({
            type: "expanded",
            at: performance.now(),
            value: entry.target.getAttribute("aria-expanded"),
          });
    }).observe(document, {
      attributes: true,
      subtree: true,
      attributeFilter: ["aria-expanded"],
    });
  });
  for (const route of [
    "/packages",
    "/packages/compare",
    "/agencies/example-agency/packages/example-trip",
  ]) {
    await page.goto(route);
    await page
      .getByRole("button", { name: "Open navigation menu", exact: true })
      .tap();
    try {
      await expect(
        page.getByRole("navigation", { name: "Mobile", exact: true }),
      ).toBeVisible();
      await expect(
        page
          .getByRole("navigation", { name: "Mobile", exact: true })
          .getByRole("link", { name: "Travel Packages", exact: true }),
      ).toHaveAttribute(
        "aria-current",
        route === "/packages" ? "page" : "location",
      );
    } finally {
      await info.attach("navigation-" + route.replaceAll("/", "-"), {
        body: JSON.stringify(
          await page.evaluate(
            () =>
              (window as unknown as { __ghumneNavigationTrace: unknown[] })
                .__ghumneNavigationTrace,
          ),
          null,
          2,
        ),
        contentType: "application/json",
      });
    }
  }
});

test.describe("native navigation fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("V3 no-JavaScript mobile header offers a working browse link", async ({
    page,
  }) => {
    await page.goto("/packages");
    const header = page.getByRole("banner");
    await expect(
      header.getByRole("button", { name: "Open navigation menu", exact: true }),
    ).toBeHidden();
    const browse = header.getByRole("link", {
      name: "Browse packages",
      exact: true,
    });
    await expect(browse).toBeVisible();
    await expect(browse).toHaveAttribute("href", "/packages");
    expect((await browse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
});
