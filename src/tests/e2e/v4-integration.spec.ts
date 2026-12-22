import { test, expect } from "@playwright/test";

for (const [source, destination] of [
  ["/account", "/login"],
  ["/login", "/account"],
] as const) {
  test(`V4 pathname changes before hydration: ${source} to ${destination}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) =>
      ["localhost", "127.0.0.1"].includes(
        new URL(route.request().url()).hostname,
      )
        ? route.continue()
        : route.abort(),
    );
    await page.route("**/auth/account", (route) =>
      route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ state: "anonymous" }),
      }),
    );
    let release!: () => void;
    const scripts = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/_next/static/**/*.js", async (route) => {
      await scripts;
      await route.continue();
    });
    try {
      await page.goto(source, { waitUntil: "commit" });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // A route can change while a streamed layout boundary is still hydrating.
      // Deliberately hold scripts to make the pathname mismatch deterministic.
      await page.evaluate(
        (path) => history.replaceState(history.state, "", path),
        destination,
      );
    } finally {
      release();
    }
    await expect(
      page
        .getByRole("combobox", { name: "Language / भाषा", exact: true })
        .first(),
    ).toBeEnabled();
    if (source === "/account") {
      await expect(
        page.getByRole("heading", {
          name: "Sign in to view your account",
          exact: true,
        }),
      ).toBeVisible();
      await expect(page.locator("[data-mobile-dock]")).toHaveCount(0);
    } else {
      await expect(
        page.getByRole("textbox", { name: "Email address", exact: true }),
      ).toBeEnabled();
    }
    expect(errors).toEqual([]);
  });
}
