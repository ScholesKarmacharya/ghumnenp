import { expect, test } from "@playwright/test";

const GROUP_ID = "11111111-1111-4111-8111-111111111111";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});

test("surprise me reveals a destination and never repeats it in a session", async ({
  page,
}) => {
  await page.goto("/discover/surprise-me");
  await page.getByText("wildlife", { exact: true }).click();
  await page.getByRole("button", { name: /Surprise me/i }).click();
  const heading = page.locator("div.relative h2").first();
  await expect(heading).toBeVisible();
  const first = await heading.textContent();
  expect(first).toBeTruthy();
  await page.getByRole("button", { name: "Reveal another" }).click();
  await expect(heading).not.toHaveText(first!);
});

test("journal create persists after reload and feeds wrapped", async ({
  page,
}) => {
  await page.goto("/passport/journal");
  await page.getByRole("button", { name: "Add a memory" }).click();
  const editor = page.getByRole("form", { name: "New travel memory" });
  await editor.getByLabel(/Trip title/).fill("Muktinath at dawn");
  await editor.getByLabel(/District/).selectOption("mustang");
  await editor.getByLabel(/Visit date/).fill("2026-11-01");
  await editor.getByLabel(/Destination/).fill("Muktinath");
  await editor.getByLabel(/Memories/).fill("Cold wind, prayer flags, dal bhat.");
  await editor.getByLabel(/Companions/).fill("Asha, Bikash");
  await page.getByRole("button", { name: "Save memory" }).click();
  await expect(
    page.getByRole("heading", { name: "Muktinath at dawn" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Muktinath at dawn" }),
  ).toBeVisible();

  await page.goto("/passport/wrapped");
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("heading", { name: "Ghumne Wrapped" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Journeys" }).click();
  await expect(page.getByText(/1 trip recorded/)).toBeVisible();
  await page.getByRole("button", { name: /Download story card/ }).click();
  await expect(page.getByText(/Story card downloaded/)).toBeVisible();
});

test("trip split records and settles an expense against a seeded local trip", async ({
  page,
}) => {
  await page.addInitScript((groupId) => {
    const draft = {
      id: groupId,
      title: "Mustang loop",
      district: "mustang",
      destination: "Jomsom",
      departure: "Kathmandu",
      start: "2026-11-10",
      duration: 5,
      budgetMinor: 20000000,
      maxGroup: 6,
      interests: ["Hiking"],
      description: "A slow Mustang loop with friends.",
      preferences: "",
      adultsOnly: true,
      updatedAt: "2026-11-01T00:00:00.000Z",
      itinerary: "",
      requirements: "",
      request: "unavailable",
      members: ["Asha", "Bikash"],
      shortlist: [],
      vote: "",
      expenses: [],
      packages: [],
      packageVote: "",
      safetyDraft: "none",
    };
    window.localStorage.setItem(
      "ghumne.together.v1",
      JSON.stringify({ version: 1, drafts: [draft] }),
    );
  }, GROUP_ID);
  await page.goto(`/together/${GROUP_ID}/workspace`);
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "Trip Split" })).toBeVisible();
  await page.getByLabel(/Expense title/).fill("Teahouse dinner");
  await page
    .getByRole("form", { name: "Add expense" })
    .getByLabel(/Amount \(NPR\)/)
    .fill("3000");
  await page.getByRole("button", { name: "Add expense" }).click();
  await expect(page.getByText("Teahouse dinner")).toBeVisible();
  await expect(page.getByText("is owed")).toBeVisible();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Teahouse dinner")).toBeVisible();
});

test("alerts derive from local activity and support read state", async ({
  page,
}) => {
  await page.goto("/account/notifications");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Travel alerts",
  );
  await expect(
    page.getByRole("tab", { name: /Challenge reminders/ }),
  ).toBeVisible();
  const firstMark = page.getByRole("button", { name: "Mark as read" }).first();
  if (await firstMark.count()) {
    await firstMark.click();
    await page.getByRole("button", { name: "Mark all as read" }).click();
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.getByRole("tab", { name: "Unread" }).click();
    await expect(page.getByText("All caught up")).toBeVisible();
  }
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByText("Alert preferences saved")).toBeVisible();
});
