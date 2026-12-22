import { describe, expect, it } from "vitest";
import { demoPackage, DEMO_NOW } from "@/components/dev/marketplace-fixtures";
import { normalizePackageSearch, searchParams } from "@/features/search/query";
import { searchPackages } from "@/features/search/service";
import type { PublicPackageRepository } from "@/features/packages/contracts";
describe("V3 price direction is presentation, never different pricing", () => {
  it("round trips descending sort with comparison and preferences", () => {
    const q = normalizePackageSearch({
      sort: "price-desc",
      destination: "mustang",
      travelers: "4",
      compare: "demo-package-1,demo-package-2",
    });
    expect(q.issues).toEqual([]);
    expect(q.sort).toBe("price-desc");
    expect(normalizePackageSearch(Object.fromEntries(searchParams(q)))).toEqual(
      q,
    );
  });
  it("sorts the complete eligible set before pagination and keeps unquoted items last", async () => {
    const items = Array.from({ length: 8 }, (_, i) => {
      const p = demoPackage(i);
      p.priceRules[0]!.basis = "per_person";
      p.priceRules[0]!.baseMinor = (i + 1) * 10000;
      return p;
    });
    const missing = demoPackage(8);
    missing.priceRules[0]!.fees[0]!.amountMinor = null;
    items.push(missing);
    const repository: PublicPackageRepository = {
      async candidates() {
        return {
          status: "ready",
          complete: true,
          policy: { reconfirmationDays: 30 },
          items,
        };
      },
    };
    const q = normalizePackageSearch(
      { travelers: "2", sort: "price-desc" },
      "2026-10-20",
    );
    const first = await searchPackages(repository, q, DEMO_NOW);
    expect(first.status).toBe("ready");
    if (first.status !== "ready") throw Error("Expected demo result");
    expect(first.items[0]!.id).toBe("demo-package-8");
    expect(first.total).toBe(9);
    const second = await searchPackages(
      repository,
      { ...q, page: 2 },
      DEMO_NOW,
    );
    if (second.status !== "ready") throw Error("Expected demo result");
    expect(second.items.at(-1)!.quote.complete).toBe(false);
    const asc = await searchPackages(
      repository,
      { ...q, sort: "price" },
      DEMO_NOW,
    );
    if (asc.status !== "ready") throw Error("Expected demo result");
    expect(asc.items[0]!.id).toBe("demo-package-1");
    expect(asc.items[0]!.quote).toEqual(
      second.items.find((p) => p.id === "demo-package-1")!.quote,
    );
  });
});
