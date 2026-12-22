import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});

test("V3 SEO exposes editorial guides only and uses canonical HTTPS URLs", async ({
  page,
}) => {
  await page.goto("/destinations/mustang");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://ghumnenp.vercel.app/destinations/mustang",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /^Ochre valleys, stone villages and Buddhist heritage/,
  );
  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect((xml.match(/<loc>/g) ?? []).length).toBe(17);
  expect(xml).not.toMatch(/ui-preview|account|signup|compare|localhost|demo-/);
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /ui-preview");
  expect(await robots.text()).toContain("Disallow: /account");
  await page.goto("/inquiry");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("V3 inquiry fails closed without JavaScript and cannot submit private contact fields", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  const page = await context.newPage();
  await page.goto("http://localhost:3126/inquiry");
  await expect(page.getByLabel("Your name")).toBeDisabled();
  await expect(
    page.getByRole("button", {
      name: "Review inquiry draft",
      includeHidden: true,
    }),
  ).toBeDisabled();
  await expect(
    page
      .locator("noscript p")
      .filter({ hasText: "Some page content requires JavaScript" }),
  ).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  // Streaming fallback remains visible without JS. Its shared footer must not
  // enter the first viewport then jump away when normal content is revealed.
  expect(
    (await page.getByRole("contentinfo").boundingBox())!.y,
  ).toBeGreaterThanOrEqual(page.viewportSize()!.height);
  await context.close();
});

test("V3 device sharing failure is honest and never retried automatically", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: async () => {
        const w = window as unknown as { __shareCalls: number };
        w.__shareCalls = (w.__shareCalls ?? 0) + 1;
        throw new DOMException("Local cancellation", "AbortError");
      },
    });
  });
  await page.goto("/destinations/mustang");
  await page.getByText("Share this page", { exact: true }).click();
  await page.getByRole("button", { name: "Device share", exact: true }).click();
  await expect(
    page
      .locator("details")
      .filter({
        has: page.getByRole("button", { name: "Device share", exact: true }),
      })
      .getByRole("status"),
  ).toContainText("Nothing will be retried");
  expect(
    await page.evaluate(
      () => (window as unknown as { __shareCalls: number }).__shareCalls,
    ),
  ).toBe(1);
});

test("V3 local frontend performance and request inventory is measured without hosted traffic", async ({
  page,
}, info) => {
  const attempted: string[] = [];
  page.on("request", (r) => {
    if (!["localhost", "127.0.0.1"].includes(new URL(r.url()).hostname))
      attempted.push(new URL(r.url()).origin);
  });
  await page.addInitScript(() => {
    const metrics = {
      lcp: 0,
      cls: 0,
      shifts: [] as { value: number; at: number; sources: unknown[] }[],
    };
    Object.defineProperty(window, "__v3Metrics", { value: metrics });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        metrics.lcp = Math.max(metrics.lcp, entry.startTime);
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const e = entry as PerformanceEntry & {
          hadRecentInput: boolean;
          value: number;
          sources: {
            node?: Element;
            previousRect: DOMRectReadOnly;
            currentRect: DOMRectReadOnly;
          }[];
        };
        if (!e.hadRecentInput) {
          metrics.cls += e.value;
          metrics.shifts.push({
            value: e.value,
            at: e.startTime,
            sources:
              e.sources?.map((s) => ({
                tag: s.node?.tagName,
                id: s.node?.id,
                class: s.node?.getAttribute("class"),
                before: s.previousRect.toJSON(),
                after: s.currentRect.toJSON(),
              })) ?? [],
          });
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  const results = [];
  for (const path of [
    "/",
    "/destinations",
    "/destinations/mustang",
    "/packages",
    "/login",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (path !== "/login")
      await expect(page.locator("[data-native-menu-trigger]")).toBeEnabled();
    else
      await expect(
        page.getByRole("button", { name: "Sign in", exact: true }),
      ).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    for (const image of await page.locator("img:visible").all()) {
      if (
        await image.evaluate((i) => {
          const r = i.getBoundingClientRect();
          return r.top < innerHeight && r.bottom > 0;
        })
      )
        await image
          .evaluate((i: HTMLImageElement) => i.decode())
          .catch(() => undefined);
    }
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    results.push(
      await page.evaluate(
        (path) => ({
          path,
          metrics: (window as unknown as { __v3Metrics: unknown }).__v3Metrics,
          navigation: performance.getEntriesByType("navigation").map((e) => ({
            duration: e.duration,
            domContentLoaded: (e as PerformanceNavigationTiming)
              .domContentLoadedEventEnd,
          })),
          resources: performance.getEntriesByType("resource").map((e) => ({
            name: new URL(e.name).pathname,
            bytes: (e as PerformanceResourceTiming).transferSize,
            duration: e.duration,
            type: (e as PerformanceResourceTiming).initiatorType,
          })),
        }),
        path,
      ),
    );
  }
  expect(attempted).toEqual([]);
  await info.attach("local-performance-not-field-cwv", {
    body: JSON.stringify(
      {
        conditions:
          "Local Chromium, warm server, unthrottled; not field Core Web Vitals or an INP result",
        results,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
});
