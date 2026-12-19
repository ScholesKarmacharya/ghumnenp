import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});

test("login recovery and registration links open honest mocked screens without a mutation", async ({
  page,
}) => {
  const mutations: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST")
      mutations.push(new URL(request.url()).pathname);
  });
  await page.goto("/login");
  const recovery = page.getByRole("link", {
    name: "Forgot password?",
    exact: true,
  });
  await expect(recovery).toHaveAccessibleDescription(
    "Local recovery preview only. No email will be sent or password changed.",
  );
  await recovery.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("http://localhost:3126/forgot-password");
  await expect(
    page.getByRole("heading", { name: "Find your way back", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Back to sign in", exact: true })
    .click();
  const signup = page.getByRole("link", {
    name: "Create a traveler account",
    exact: true,
  });
  await expect(signup).toHaveAccessibleDescription(
    "Local registration preview only. No account will be created.",
  );
  await signup.click();
  await expect(page).toHaveURL("http://localhost:3126/signup");
  await expect(
    page.getByRole("heading", { name: "Start your next journey", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Local demonstration only.", { exact: false }),
  ).toBeVisible();
  expect(mutations).toEqual([]);
});

for (const width of [320, 375, 768, 1440])
  test(`neutral public Account entry and login options reflow at ${width}px and 200% text`, async ({
    page,
  }) => {
    const mutations: string[] = [],
      errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.method() === "POST")
        mutations.push(new URL(request.url()).pathname);
    });
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/packages");
    const navigation = page.getByRole("navigation", {
      name: width >= 1024 ? "Primary" : "Mobile",
      exact: true,
    });
    if (width < 1024) {
      await page
        .getByRole("button", { name: "Open navigation", exact: true })
        .focus();
      await page.keyboard.press("Enter");
    }
    const entry = navigation.getByRole("link", {
      name: "Account",
      exact: true,
    });
    await expect(entry).toHaveAttribute("href", "/account");
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    await mkdir("test-results/auth-turn4ha/screenshots", { recursive: true });
    await page.screenshot({
      path: `test-results/auth-turn4ha/screenshots/account-entry-${width}.png`,
      fullPage: true,
    });
    await entry.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("http://localhost:3126/account");
    await expect(
      page.getByRole("heading", {
        name: "Sign in to view your account",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator('input[name="displayName"]')).toHaveCount(0);
    await page
      .getByRole("link", { name: "Back to sign in", exact: true })
      .click();
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      for (const name of [
        "Forgot password?",
        "Create a traveler account",
        "Your account",
      ])
        expect(
          (await page.getByRole("link", { name, exact: true }).boundingBox())!
            .height,
        ).toBeGreaterThanOrEqual(44);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
    await page.goto("/login");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `test-results/auth-turn4ha/screenshots/login-${width}.png`,
      fullPage: true,
    });
    expect(mutations).toEqual([]);
    expect(errors).toEqual([]);
  });
