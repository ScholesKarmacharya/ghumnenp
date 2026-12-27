import { test, expect } from "@playwright/test";

test("detail stress fixtures cannot activate public inventory or development routes in Production", async ({
  page,
}) => {
  const remote: string[] = [];
  page.on("request", (request) => {
    if (!["localhost", "127.0.0.1"].includes(new URL(request.url()).hostname))
      remote.push(request.url());
  });
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
  for (const scenario of [
    "detail-long",
    "detail-missing",
    "detail-extended-policy",
    "detail-gallery",
  ]) {
    await page.goto(
      `/agencies/demo-agency-0/packages/demo-mustang-1?travelers=4&compare=demo-package-1,demo-package-2&scenario=${scenario}&demo=true`,
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Package information is not available yet",
    );
    await expect(page.locator("main")).not.toContainText(
      /Demonstration|NPR \d|Group price not available/,
    );
    await expect(
      page.getByRole("region", {
        name: "Package comparison controls",
        exact: true,
      }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /Add to Compare|Remove from Compare/ }),
    ).toHaveCount(0);
    expect(
      (
        await page.goto(
          `/ui-preview/marketplace/demo-agency-0/demo-mustang-1?scenario=${scenario}`,
        )
      )?.status(),
    ).toBe(404);
    await expect(page.locator("body")).not.toContainText(
      "Synthetic detail stress",
    );
  }
  expect(remote).toEqual([]);
});
