import { describe, expect, it } from "vitest";
import { additionalPlannerFields } from "@/features/home/guided-planning";
import {
  buildTripBrief,
  normalizePlannerPreferences,
} from "@/features/home/planning";
import { tripBriefSearchHref } from "@/features/search/query";
const data = (values: Record<string, string | undefined>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) if (v !== undefined) f.set(k, v);
  return f;
};
describe("V3 affordable planning uses preferences, not quotes", () => {
  it("adds one-to-two days without changing the established default", () => {
    expect(normalizePlannerPreferences({}).duration).toBe("6–9 days");
    expect(normalizePlannerPreferences({ duration: "1–2 days" }).duration).toBe(
      "1–2 days",
    );
  });
  it.each([
    ["Under NPR 10,000", "0.00", "10000.00"],
    ["NPR 10,000–15,000", "10000.00", "15000.00"],
    ["NPR 15,000–30,000", "15000.00", "30000.00"],
  ])("maps %s to canonical group-budget bounds", (budget, min, max) => {
    const q = new URL(
      tripBriefSearchHref(
        data({ budget, duration: "1–2 days", travelers: "2" }),
      ),
      "https://ghumnenp.vercel.app",
    ).searchParams;
    expect(q.get("minBudget")).toBe(min);
    expect(q.get("maxBudget")).toBe(max);
    expect(q.get("minDays")).toBe("1");
    expect(q.get("maxDays")).toBe("2");
  });
  it("validates custom preferences and keeps private notes out of discovery URLs", () => {
    const f = data({
      destination: "mustang",
      budget: "NPR 50,000–100,000",
      customBudget: "12500.50",
      customHub: "Outside the main bus park",
      groupType: "Family",
      startsOn: "2035-01-03",
      endsOn: "2035-01-07",
    });
    expect(additionalPlannerFields(f, "2035-01-01").errors).toEqual({});
    const q = new URL(tripBriefSearchHref(f), "https://ghumnenp.vercel.app")
      .searchParams;
    expect(q.get("maxBudget")).toBe("12500.50");
    expect(q.get("minBudget")).toBe("0.00");
    expect(q.has("customHub")).toBe(false);
    expect(q.has("groupType")).toBe(false);
    expect(buildTripBrief(f)).not.toContain("Outside the main bus park");
  });
  it.each([
    { customBudget: "-1" },
    { customBudget: "100.001" },
    { startsOn: "2035-02-30" },
    { startsOn: "2034-01-01" },
    { endsOn: "2035-01-07" },
    { customHub: "line\ninjection" },
  ])("rejects invalid optional preferences %j", (value) => {
    expect(
      Object.keys(additionalPlannerFields(data(value), "2035-01-01").errors)
        .length,
    ).toBeGreaterThan(0);
  });
});
