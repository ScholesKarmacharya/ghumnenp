import { describe, expect, it } from "vitest";
import {
  canonicalShareUrl,
  selectedBriefText,
} from "@/features/discovery/sharing";
import {
  favoriteDestinations,
  devicePlans,
  storableBrief,
} from "@/features/discovery/local-planning";
import { translated } from "@/features/discovery/translations";
describe("V3 sharing discloses only explicitly selected public information", () => {
  it.each([
    "/account",
    "/login",
    "/auth/confirm?token_hash=secret",
    "/reset-password",
    "/ui-preview/marketplace",
    "//evil.test/x",
    "https://evil.test/packages",
    "/destinations/%2e%2e/auth/confirm",
    "javascript:alert(1)",
  ])("rejects private or noncanonical target %s", (p) => {
    expect(canonicalShareUrl(p)).toBeNull();
  });
  it("strips tokens, fragments and personal preferences by default", () => {
    expect(
      canonicalShareUrl(
        "/destinations/mustang?email=private&token_hash=secret#private",
      ),
    ).toBe("https://ghumnenp.vercel.app/destinations/mustang");
    expect(
      canonicalShareUrl(
        "/packages/compare?compare=a,b,c,d,e&travelers=6&startsOn=2035-01-01&token_hash=secret",
      ),
    ).toBe(
      "https://ghumnenp.vercel.app/packages/compare?compare=a%2Cb%2Cc%2Cd",
    );
  });
  it("includes validated applied preferences only after explicit selection", () => {
    const url = canonicalShareUrl(
      "/packages?destination=mustang&travelers=6&startsOn=2035-01-01&draft=private&token_hash=secret",
      true,
    );
    expect(url).toContain("travelers=6");
    expect(url).toContain("startsOn=2035-01-01");
    expect(url).not.toMatch(/private|token_hash|draft/);
    expect(canonicalShareUrl("/packages?travelers=0", true)).toBeNull();
  });
  it("does not share custom notes even when their key is requested", () => {
    const brief =
      "Destination idea: Mustang\nTravelers: 6\nCustom departure note: my home address\nEmail: private@example.test";
    const selected = selectedBriefText(brief, [
      "Destination idea",
      "Custom departure note",
      "Email",
    ]);
    expect(selected).toContain("Mustang");
    expect(selected).not.toMatch(/Travelers:|home address|private@example/);
    expect(storableBrief(brief)).not.toMatch(/home address|private@example/);
  });
});
describe("V3 device planning is bounded and never identity", () => {
  it("accepts only known destination IDs and deduplicates", () => {
    expect(
      favoriteDestinations('["mustang","mustang","/account","not-real",42]'),
    ).toEqual(["mustang"]);
    expect(favoriteDestinations("bad")).toEqual([]);
  });
  it("rejects malformed plans and caps retained records", () => {
    const plan = {
      id: "local-plan",
      title: "Mustang",
      brief: "Travelers: 2",
      createdAt: 1,
    };
    expect(devicePlans(JSON.stringify([plan]))).toEqual([plan]);
    expect(
      devicePlans(
        JSON.stringify([
          { ...plan, brief: "x".repeat(8001) },
          { ...plan, id: "<script>" },
        ]),
      ),
    ).toEqual([]);
    expect(
      devicePlans(
        JSON.stringify(
          Array.from({ length: 15 }, (_, i) => ({ ...plan, id: `plan-${i}` })),
        ),
      ).length,
    ).toBe(10);
  });
  it("translates common UI with readable English fallback and no prototype lookup", () => {
    expect(translated("Account", "ne")).toBe("खाता");
    expect(translated("Account", "en")).toBe("Account");
    expect(translated("Unknown editorial content", "ne")).toBe(
      "Unknown editorial content",
    );
    expect(translated("constructor", "ne")).toBe("constructor");
  });
});
