import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { navigationCurrent } from "@/components/layout/navigation";
import { PackageCard } from "@/components/packages/package-card";
import { demoPackage, DEMO_NOW } from "@/components/dev/marketplace-fixtures";
import { publicPackage } from "@/features/search/service";
import { normalizePackageSearch } from "@/features/search/query";

vi.mock("@/components/packages/marketplace-navigation", () => ({
  MarketplaceLink: ({
    href,
    children,
  }: {
    href: string;
    children: ReactNode;
  }) => createElement("a", { href }, children),
}));
vi.mock("@/components/packages/comparison-controls", () => ({
  CompareAction: ({ title }: { title: string }) =>
    createElement("button", null, `Compare ${title}`),
}));

describe("public navigation context", () => {
  it.each([
    ["/packages", "page"],
    ["/packages/compare", "location"],
    ["/agencies/travel-provider/packages/nepal-journey", "location"],
    ["/ui-preview/marketplace", "location"],
    ["/ui-preview/marketplace/demo-agency/demo-package", "location"],
    ["/packages-other", undefined],
    ["/agencies/travel-provider", undefined],
    ["/agency/packages", undefined],
    ["/account", undefined],
    ["/", undefined],
  ] as const)(
    "uses bounded marketplace context for %s",
    (pathname, expected) => {
      expect(navigationCurrent("/packages", pathname)).toBe(expected);
    },
  );
  it("preserves scroll-driven section highlighting independently", () => {
    expect(navigationCurrent("/", "/")).toBe("page");
    expect(navigationCurrent("/", "/", "/#destinations")).toBeUndefined();
    expect(
      navigationCurrent("/packages", "/", "/#destinations"),
    ).toBeUndefined();
    expect(navigationCurrent("/#destinations", "/", "/#destinations")).toBe(
      "location",
    );
    expect(navigationCurrent("/account", "/account")).toBe("page");
  });
});

describe("package card factual fallbacks", () => {
  const search = normalizePackageSearch({}, "2026-10-20");
  const item = publicPackage(demoPackage(), search, DEMO_NOW)!;
  it("uses explicit missing states, preserves sponsorship and never invents verification", () => {
    const html = renderToStaticMarkup(
      createElement(PackageCard, {
        item: {
          ...item,
          title: " ",
          agency: { ...item.agency, name: " ", verified: true },
          destinations: [],
          origins: [" "],
          description: "\n",
          media: [],
          inclusions: [" ", "\n"],
          availabilityLabel: " ",
        },
        search,
        placement: true,
        demo: true,
      }),
    );
    for (const text of [
      "Package title not provided",
      "Agency name not provided",
      "Destinations not specified",
      "Departure not specified",
      "A description has not been provided.",
      "Inclusions not specified.",
      "Photo unavailable",
      "Sponsored",
      "Agency confirmation is needed.",
    ])
      expect(html).toContain(text);
    expect(html).not.toMatch(/Verified agency|Booking confirmed/);
  });
  it("trims blank inclusions before limiting them and keeps factual descriptions and quotes", () => {
    const html = renderToStaticMarkup(
      createElement(PackageCard, {
        item: {
          ...item,
          description: "  Factual description.  ",
          media: [],
          inclusions: [" ", " Transport ", "Food", "Accommodation", "Other"],
        },
        search,
        demo: true,
      }),
    );
    expect(html).toContain("Factual description.");
    for (const text of ["Transport", "Food", "Accommodation"])
      expect(html).toContain(text);
    expect(html).not.toContain(">Other<");
    expect(html).toContain("Total for 2 travelers");
    expect(item.inclusions).toEqual([
      "Demonstration transport inclusion",
      "Demonstration accommodation inclusion",
    ]);
  });
});
