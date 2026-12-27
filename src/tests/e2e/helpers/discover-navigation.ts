import { expect, type Page } from "@playwright/test";
// V4 keeps the original planner/package links in Discover's native disclosure.
// Open it as a user would; do not bypass visibility, focus or history assertions.
export async function openDiscoverShortcuts(page: Page) {
  if ((page.viewportSize()?.width ?? 1280) < 1024) return;
  const details = page.locator(
    'nav[aria-label="Primary"] [data-discover-menu]',
  );
  await expect(details).toHaveCount(1);
  if (!(await details.evaluate((el: HTMLDetailsElement) => el.open)))
    await details.locator("summary").click();
  await expect(details).toHaveAttribute("open", "");
}
