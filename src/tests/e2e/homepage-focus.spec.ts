import { openDiscoverShortcuts } from "./helpers/discover-navigation";
import { expect, test, type Page } from "@playwright/test";
import { expectReducedMotionSettled } from "./helpers/reduced-motion";

declare global {
  interface Window {
    __ghumnePlannerFocus: {
      menuHidden: boolean;
      connected: boolean;
      visible: boolean;
      unique: boolean;
    }[];
    __ghumnePlannerListeners: number;
    __ghumneHistoryProbe: {
      event: string;
      path: string;
      stateNull: boolean;
      appRouter: boolean;
      routerTree: boolean;
      packageTree: boolean;
      heading: string | null;
      listeners: number;
      active: string;
    }[];
  }
}
test.use({ hasTouch: true, viewport: { width: 375, height: 844 } });
test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
  await context.addInitScript(() => {
    window.__ghumnePlannerFocus = [];
    window.__ghumnePlannerListeners = 0;
    window.__ghumneHistoryProbe = [];
    // Metadata only: never retain the opaque router tree, queries or tokens.
    function record(event: string, state = history.state) {
      window.__ghumneHistoryProbe.push({
        event,
        path: location.pathname + location.hash,
        stateNull: state == null,
        appRouter: state?.__NA === true,
        routerTree: !!state?.__PRIVATE_NEXTJS_INTERNALS_TREE,
        packageTree: JSON.stringify(
          state?.__PRIVATE_NEXTJS_INTERNALS_TREE ?? null,
        ).includes('"packages"'),
        heading: document.querySelector("h1")?.textContent ?? null,
        listeners: window.__ghumnePlannerListeners,
        active:
          document.activeElement?.id ||
          document.activeElement?.tagName ||
          "none",
      });
    }
    for (const method of ["pushState", "replaceState"] as const) {
      const native = history[method].bind(history);
      history[method] = (...args) => {
        record(method + ":input", args[0]);
        native(...args);
        record(method + ":stored");
      };
    }
    window.addEventListener("popstate", (event) =>
      record("popstate", event.state),
    );
    document.addEventListener(
      "ghumne:visit-planner",
      () => record("planner-intent"),
      true,
    );
    const listeners = new Set<EventListenerOrEventListenerObject>();
    const add = EventTarget.prototype.addEventListener,
      remove = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (
      type,
      listener,
      options,
    ) {
      if (this === document && type === "ghumne:visit-planner" && listener) {
        listeners.add(listener);
        window.__ghumnePlannerListeners = listeners.size;
      }
      return add.call(this, type, listener, options);
    };
    EventTarget.prototype.removeEventListener = function (
      type,
      listener,
      options,
    ) {
      if (this === document && type === "ghumne:visit-planner" && listener) {
        listeners.delete(listener);
        window.__ghumnePlannerListeners = listeners.size;
      }
      return remove.call(this, type, listener, options);
    };
    const focus = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function (...args) {
      if (this.id === "finder-title")
        window.__ghumnePlannerFocus.push({
          menuHidden: !!(
            document.querySelector(
              'nav[aria-label="Mobile"]',
            ) as HTMLElement | null
          )?.hidden,
          connected: this.isConnected,
          visible:
            this.getClientRects().length > 0 &&
            !this.closest("[hidden],[inert]"),
          unique: document.querySelectorAll("#finder-title").length === 1,
        });
      return focus.apply(this, args);
    };
  });
});

const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const found: string[] = [];
  errors.set(page, found);
  page.on("pageerror", (error) => found.push(error.message));
  page.on("console", (message) => {
    if (
      /hydration|did not match|cannot update.*while rendering/i.test(
        message.text(),
      )
    )
      found.push("Hydration/render diagnostic");
  });
});
test.afterEach(async ({ page }, info) => {
  await info.attach("history-metadata", {
    body: JSON.stringify(
      await page.evaluate(() => window.__ghumneHistoryProbe),
    ),
    contentType: "application/json",
  });
  await info.attach("planner-final-state", {
    body: JSON.stringify(
      await page.evaluate(() => ({
        listeners: window.__ghumnePlannerListeners,
        focus: window.__ghumnePlannerFocus,
        active: document.activeElement?.id || document.activeElement?.tagName,
      })),
    ),
    contentType: "application/json",
  });
  expect(errors.get(page)).toEqual([]);
});

async function openPlanner(page: Page) {
  await page.getByRole("button", { name: "Open navigation" }).tap();
  const menu = page.getByRole("navigation", { name: "Mobile", exact: true });
  await menu.getByRole("link", { name: "Find My Trip" }).tap();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/#trip-finder$/);
  await expect(page.locator("#finder-title")).toHaveCount(1);
  await expect(page.locator("#finder-title")).toBeFocused();
}

for (const width of [320, 375, 768])
  test(`touch handoff preserves unsaved planner choices at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page
      .getByRole("button", { name: "Show all preferences", exact: true })
      .click();
    const travelers = page.locator(
      '[data-trip-planner] input[name="travelers"]',
    );
    await travelers.fill("7");
    const interest = page
      .locator("[data-trip-planner]")
      .getByRole("checkbox", { name: "Wildlife & jungles", exact: true });
    await interest.check();
    await openPlanner(page);
    await expect(travelers).toHaveValue("7");
    await expect(interest).toBeChecked();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });

test("mobile keyboard activation closes the menu and focuses the planner once", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("navigation", { name: "Mobile", exact: true });
  await menu.getByRole("link", { name: "Find My Trip" }).focus();
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(page.locator("#finder-title")).toBeFocused();
  expect(await page.evaluate(() => window.__ghumnePlannerFocus.length)).toBe(1);
});

test("desktop keyboard and repeated activation retain focus and one history entry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await openDiscoverShortcuts(page);
  const link = page
    .getByRole("navigation", { name: "Primary", exact: true })
    .getByRole("link", { name: "Find My Trip" });
  const before = await page.evaluate(() => history.length);
  for (let turn = 0; turn < 3; turn++) {
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#finder-title")).toBeFocused();
  }
  expect(await page.evaluate(() => history.length)).toBe(before + 1);
  expect(await page.evaluate(() => window.__ghumnePlannerFocus.length)).toBe(3);
});

test("rapid same-task activation coalesces without later focus loops", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).tap();
  await page.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>(
      'nav[aria-label="Mobile"] a[href="/#trip-finder"]',
    )!;
    link.click();
    link.click();
  });
  await expect(page.locator("#finder-title")).toBeFocused();
  const count = await page.evaluate(() => window.__ghumnePlannerFocus.length);
  expect(count).toBe(1);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(await page.evaluate(() => window.__ghumnePlannerFocus.length)).toBe(
    count,
  );
});

test("reduced-motion touch handoff retains offset, focus and settled motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await openPlanner(page);
  await expectReducedMotionSettled(page);
  await expect
    .poll(async () =>
      page.evaluate(() =>
        Math.round(
          document.querySelector("[data-finder-panel]")!.getBoundingClientRect()
            .top -
            document.querySelector("header")!.getBoundingClientRect().height,
        ),
      ),
    )
    .toBe(24);
});

test("hydration completes a direct fragment only when its target is ready", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    /^http:\/\/localhost:3126\/_next\/static\/.*\.js(?:\?.*)?$/,
    async (route) => {
      await gate;
      await route.continue();
    },
  );
  try {
    await page.goto("/#trip-finder", { waitUntil: "commit" });
    await expect(page.locator("#finder-title")).toBeVisible();
    expect(await page.evaluate(() => window.__ghumnePlannerFocus.length)).toBe(
      0,
    );
    release();
    await page.waitForLoadState("load");
    await expect
      .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
      .toBe(1);
    await expect(page.locator("#finder-title")).toBeFocused();
    expect(await page.evaluate(() => window.__ghumnePlannerFocus)).toEqual([
      { menuHidden: true, connected: true, visible: true, unique: true },
    ]);
  } finally {
    release();
  }
});

test("late hydration never takes focus from a traveler already editing a field", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    /^http:\/\/localhost:3126\/_next\/static\/.*\.js(?:\?.*)?$/,
    async (route) => {
      await gate;
      await route.continue();
    },
  );
  try {
    await page.goto("/#trip-finder", { waitUntil: "commit" });
    const input = page.locator('[data-trip-planner] input[name="travelers"]');
    await input.fill("6");
    await input.focus();
    release();
    await page.waitForLoadState("load");
    await expect
      .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
      .toBe(1);
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("6");
    expect(await page.evaluate(() => window.__ghumnePlannerFocus.length)).toBe(
      0,
    );
  } finally {
    release();
  }
});

test("unmount removes the handoff listener and cannot focus a detached planner", async ({
  page,
}) => {
  await page.goto("/");
  await openPlanner(page);
  await expect
    .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
    .toBe(1);
  await page.getByRole("button", { name: "Open navigation" }).tap();
  await page
    .getByRole("navigation", { name: "Mobile", exact: true })
    .getByRole("link", { name: "Travel Packages", exact: true })
    .tap();
  await expect(page).toHaveURL(/\/packages$/);
  await expect
    .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
    .toBe(0);
  const before = await page.evaluate(() => window.__ghumnePlannerFocus.length);
  expect(
    await page.evaluate(() =>
      document.dispatchEvent(
        new CustomEvent("ghumne:visit-planner", {
          cancelable: true,
          detail: { href: location.origin + "/#trip-finder" },
        }),
      ),
    ),
  ).toBe(true);
  expect(await page.evaluate(() => window.__ghumnePlannerFocus.length)).toBe(
    before,
  );
  await page.goBack();
  await expect(page).toHaveURL(/\/(?:#trip-finder)?$/);
  await expect
    .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
    .toBe(1);
  // Returning through history is not a new planner activation. Verify that
  // the remounted boundary handles the next explicit request, without a
  // detached listener or an additional router focus manager competing.
  await openPlanner(page);
});

test("touch planner focus occurs after the menu commit on a live unique heading", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).tap();
  const menu = page.getByRole("navigation", { name: "Mobile", exact: true });
  await menu.getByRole("link", { name: "Find My Trip" }).tap();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/#trip-finder$/);
  await expect(page.locator("#finder-title")).toHaveCount(1);
  await expect(page.locator("#finder-title")).toBeFocused();
  expect(await page.evaluate(() => window.__ghumnePlannerFocus)).toEqual([
    { menuHidden: true, connected: true, visible: true, unique: true },
  ]);
});

async function expectHomeRoute(page: Page) {
  await expect(page).toHaveURL(/\/#trip-finder$/);
  await expect(
    page.getByRole("heading", {
      name: "Your next story starts in Nepal.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Find your next Nepal journey",
      exact: true,
    }),
  ).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
    .toBe(1);
}

async function expectPackagesRoute(page: Page) {
  await expect(page).toHaveURL(/\/packages$/);
  await expect(
    page.getByRole("heading", {
      name: "Find your next Nepal journey",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Your next story starts in Nepal.",
      exact: true,
    }),
  ).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => window.__ghumnePlannerListeners))
    .toBe(0);
}

for (const width of [320, 375, 768, 1440])
  test(`history restores matching route content and planner focus at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (width < 1024) await openPlanner(page);
    else {
      await openDiscoverShortcuts(page);
      const planner = page
        .getByRole("navigation", { name: "Primary", exact: true })
        .getByRole("link", { name: "Find My Trip" });
      await planner.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#finder-title")).toBeFocused();
    }
    // Check the persisted entry, not merely a changed address bar. Opaque
    // internals are observed but never reconstructed or changed by the test.
    expect(
      await page.evaluate(() => ({
        app: history.state?.__NA,
        tree: !!history.state?.__PRIVATE_NEXTJS_INTERNALS_TREE,
      })),
    ).toEqual({ app: true, tree: true });
    if (width < 1024)
      await page.getByRole("button", { name: "Open navigation" }).tap();
    const navigation = page.getByRole("navigation", {
      name: width < 1024 ? "Mobile" : "Primary",
      exact: true,
    });
    const packages = navigation.getByRole("link", {
      name: "Travel Packages",
      exact: true,
    });
    if (width < 1024) await packages.tap();
    else {
      await packages.focus();
      await page.keyboard.press("Enter");
    }
    await expectPackagesRoute(page);
    for (let cycle = 0; cycle < 3; cycle++) {
      await page.goBack();
      await expectHomeRoute(page);
      await page.goForward();
      await expectPackagesRoute(page);
    }
    await page.goBack();
    await expectHomeRoute(page);
    if (width < 1024) await openPlanner(page);
    else {
      await openDiscoverShortcuts(page);
      await page
        .getByRole("navigation", { name: "Primary", exact: true })
        .getByRole("link", { name: "Find My Trip" })
        .click();
      await expect(page.locator("#finder-title")).toBeFocused();
    }
    await expectReducedMotionSettled(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });

test("rapid history reversal during route restoration retains the final route", async ({
  page,
}) => {
  await page.goto("/");
  await openPlanner(page);
  await page.getByRole("button", { name: "Open navigation" }).tap();
  await page
    .getByRole("navigation", { name: "Mobile", exact: true })
    .getByRole("link", { name: "Travel Packages", exact: true })
    .tap();
  await expectPackagesRoute(page);
  const before = await page.evaluate(
    () =>
      window.__ghumneHistoryProbe.filter((e) => e.event === "popstate").length,
  );
  await page.evaluate(() => {
    addEventListener(
      "popstate",
      () => queueMicrotask(() => history.forward()),
      { once: true },
    );
    history.back();
  });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          window.__ghumneHistoryProbe.filter((e) => e.event === "popstate")
            .length,
      ),
    )
    .toBe(before + 2);
  await expectPackagesRoute(page);
  await page.goBack();
  await expectHomeRoute(page);
  await openPlanner(page);
});
