import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test("V3 guided trip brief keeps answers, validates and downloads with an honest handoff", async ({
  page,
}, info) => {
  await page.goto("/#trip-finder");
  const form = page.getByRole("form", { name: "Smart Trip Finder" });
  await form.getByLabel("Adventure & rivers").check();
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator("#finder-step-title-1")).toBeFocused();
  await form.getByLabel("Destination idea", { exact: false }).fill("pokhara");
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await form.getByRole("radio", { name: "1–2 days", exact: true }).check();
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await form
    .getByRole("radio", { name: "Under NPR 10,000", exact: true })
    .check();
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await form.getByLabel("Number of travelers").fill("0");
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator("#finder-travelers-error")).toBeVisible();
  await form.getByLabel("Number of travelers").fill("2");
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await form.getByRole("button", { name: "Create my trip brief" }).click();
  await expect(form.locator("pre")).toContainText(
    "Duration preference: 1–2 days",
  );
  await expect(form.locator("pre")).toContainText(
    "Total group budget preference: Under NPR 10,000",
  );
  await expect(form.locator("pre")).toContainText("Dates: flexible");
  await form.screenshot({
    path: info.outputPath("guided-trip-review.png"),
    animations: "disabled",
  });
  await expect(
    form.getByRole("link", { name: "Download your trip brief" }),
  ).toHaveAttribute("download", "ghumne-trip-brief.txt");
  await form
    .getByRole("link", { name: "Browse packages with these preferences" })
    .click();
  await expect(page).toHaveURL(/maxBudget=10000.00/);
  await expect(page).toHaveURL(/minDays=1&maxDays=2/);
});
test("V3 guided and full preference views preserve fields without applying a new URL", async ({
  page,
}) => {
  await page.goto("/#trip-finder");
  await page.getByRole("button", { name: "Show all preferences" }).click();
  await page.locator("#finder-travelers").fill("6");
  await page.locator("#finder-customBudget").fill("15000.50");
  await page.getByRole("button", { name: "Use guided steps" }).click();
  await page.getByRole("button", { name: "Show all preferences" }).click();
  await expect(page.locator("#finder-travelers")).toHaveValue("6");
  await expect(page.locator("#finder-customBudget")).toHaveValue("15000.50");
  await expect(page).toHaveURL(/\/#trip-finder$/);
});
for (const width of [320, 375, 768, 1440])
  test(`V3 planner fits ${width} and keeps focus accessible`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/#trip-finder");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Show all preferences" }).click();
    if (width === 375) {
      expect(
        (await new AxeBuilder({ page }).include("#trip-finder").analyze())
          .violations,
      ).toEqual([]);
      await page.addStyleTag({ content: "html{font-size:200% !important}" });
      await testInfo.attach("enlarged-overflow-elements", {
        body: JSON.stringify(
          await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>("body *")]
              .filter((e) => {
                if (
                  e.getBoundingClientRect().right <= innerWidth + 1 ||
                  !e.getClientRects().length
                )
                  return false;
                for (
                  let p = e.parentElement;
                  p && p !== document.body;
                  p = p.parentElement
                ) {
                  if (
                    ["auto", "scroll", "hidden", "clip"].includes(
                      getComputedStyle(p).overflowX,
                    ) &&
                    p.getBoundingClientRect().right <= innerWidth + 1
                  )
                    return false;
                }
                return true;
              })
              .slice(0, 30)
              .map((e) => ({
                tag: e.tagName,
                id: e.id,
                className: e.className,
                width: e.getBoundingClientRect().width,
                right: e.getBoundingClientRect().right,
              })),
          ),
        ),
        contentType: "application/json",
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
