import { describe, expect, it } from "vitest";

import { parseSavedTrips } from "@/components/packages/saved-trips";

describe("parseSavedTrips", () => {
  it("returns an empty list for missing or malformed storage", () => {
    expect(parseSavedTrips(null)).toEqual([]);
    expect(parseSavedTrips("")).toEqual([]);
    expect(parseSavedTrips("not json")).toEqual([]);
    expect(parseSavedTrips("{}")).toEqual([]);
  });

  it("keeps valid entries and drops malformed or duplicate ones", () => {
    const raw = JSON.stringify([
      { id: "demo-package-1", title: "Trip One", href: "/packages/one" },
      { id: "", title: "No id", href: "/x" },
      { id: "demo-package-2", title: "", href: "/y" },
      { id: "demo-package-3", title: "External", href: "https://evil.test/x" },
      { id: "demo-package-1", title: "Duplicate", href: "/dup" },
      "nope",
      null,
      { id: "demo-package-4", title: "Trip Four", href: "/packages/four" },
    ]);
    expect(parseSavedTrips(raw)).toEqual([
      { id: "demo-package-1", title: "Trip One", href: "/packages/one" },
      { id: "demo-package-4", title: "Trip Four", href: "/packages/four" },
    ]);
  });
});
