import { test, expect } from "@playwright/test";
import { localKeys } from "../../components/experiences/local-store";
test.beforeEach(async ({ context }) => {
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test("V4.1 native local forms cannot upload personal fields and duplicate submits save once", async ({
  page,
}) => {
  await page.addInitScript(
    ({ key }) => {
      const original = Storage.prototype.setItem;
      let writes = 0;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) writes++;
        return original.call(this, name, value);
      };
      Object.defineProperty(window, "__personalWrites", { get: () => writes });
    },
    { key: localKeys.personal },
  );
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posts.push(new URL(r.url()).pathname);
  });
  await page.goto("/passport/create");
  await expect(page.getByRole("main").locator("form")).toHaveAttribute(
    "method",
    "dialog",
  );
  await page.getByLabel(/^Full name/).fill("Local private test");
  await page
    .getByRole("button", { name: "Create My Passport", exact: true })
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(
    page.getByRole("heading", {
      name: "Your Ghumne Passport is ready.",
      exact: true,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { __personalWrites: number }).__personalWrites,
    ),
  ).toBe(1);
  expect(new URL(page.url()).search).toBe("");
  expect(posts).toEqual([]);
});
test("V4.1 optional photo stays device-local and is excluded from the shared summary", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posts.push(new URL(r.url()).pathname);
  });
  await page.goto("/passport/create");
  await page.getByLabel(/^Full name/).fill("Local image test");
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 4;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#173D38";
    context.fillRect(0, 0, 4, 4);
    return canvas.toDataURL("image/png").split(",")[1]!;
  });
  await page.getByLabel(/^Profile photograph/).setInputFiles({
    name: "local-uat.png",
    mimeType: "image/png",
    buffer: Buffer.from(png, "base64"),
  });
  await expect(
    page.getByRole("img", {
      name: "Private profile photo preview",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Create My Passport", exact: true })
    .click();
  await page
    .getByRole("link", { name: "View My Passport", exact: true })
    .click();
  await expect(
    page.getByRole("img", {
      name: "Your private passport photograph",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Share Passport", exact: true })
    .click();
  await expect(page.locator("pre")).not.toContainText(
    /data:image|base64|Local image test/,
  );
  expect(posts).toEqual([]);
  const raw = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.personal,
  );
  expect(raw.profile.photo).toMatch(/^data:image\/webp;base64,/);
});
test.describe("V4.1 no-JavaScript privacy fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("registration explains the device requirement and renders no private form", async ({
    page,
  }) => {
    await page.goto("/passport/create");
    // Playwright's generic text engine skips NOSCRIPT, even when scripting is
    // disabled and its message is visibly rendered. Preserve both the visible
    // guidance and exact wording checks through the explicit semantic element.
    const notice = page.getByRole("main").locator("noscript");
    await expect(notice).toBeVisible();
    await expect
      .poll(async () => (await notice.innerText()).replace(/\s+/g, " ").trim())
      .toBe(
        "Device-local Passport creation needs JavaScript. No personal details were sent or stored.",
      );
    await expect(page.getByRole("main").locator("form")).toHaveCount(0);
  });
  test("unhydrated directory controls cannot accept choices that would be lost", async ({
    page,
  }) => {
    await page.goto("/passport/districts");
    await expect(
      page.locator(
        'form[aria-label="District filters"] select[aria-label="Province"]',
      ),
    ).toBeDisabled();
    await expect(
      page.locator('form[aria-label="District filters"] input[type="search"]'),
    ).toBeDisabled();
    await expect(
      page
        .locator('form[aria-label="District filters"] button')
        .filter({ hasText: "Clear district filters" }),
    ).toBeDisabled();
  });
  test("calendar views never present the internal prerender date as the current season", async ({
    page,
  }) => {
    for (const route of [
      "/challenge",
      "/challenge/rewards",
      "/challenge/leaderboard",
      "/account",
    ]) {
      await page.goto(route);
      await expect(page.getByRole("main")).not.toContainText("1970-");
    }
  });
});
