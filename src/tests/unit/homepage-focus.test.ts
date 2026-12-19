import { describe, expect, it } from "vitest";
import {
  isPlainPlannerActivation,
  isSamePlannerHref,
} from "@/components/home/home-enhancements";
const current = "https://ghumnenp.vercel.app/";
describe("same-document planner intent", () => {
  it.each(["/#trip-finder", "#trip-finder", current + "#trip-finder"])(
    "accepts %s",
    (href) => expect(isSamePlannerHref(href, current)).toBe(true),
  );
  it.each([
    "https://untrusted.example.invalid/#trip-finder",
    "//untrusted.example.invalid/#trip-finder",
    "/packages#trip-finder",
    "/?q=mustang#trip-finder",
    "/#destinations",
    "javascript:alert(1)",
    "http://[",
  ])("preserves normal routing for %s", (href) =>
    expect(isSamePlannerHref(href, current)).toBe(false),
  );
  it("matches the exact applied query without rewriting preferences", () => {
    expect(
      isSamePlannerHref(
        "/?q=mustang&travelers=4#trip-finder",
        current + "?q=mustang&travelers=4",
      ),
    ).toBe(true);
    expect(
      isSamePlannerHref("/#trip-finder", current + "?q=mustang&travelers=4"),
    ).toBe(false);
  });
  it("fails safely for an invalid current URL", () =>
    expect(isSamePlannerHref("#trip-finder", "invalid")).toBe(false));
});
describe("activation intent", () => {
  const plain = {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
  };
  it("accepts ordinary pointer/keyboard activation", () =>
    expect(isPlainPlannerActivation(plain)).toBe(true));
  it.each(["metaKey", "ctrlKey", "shiftKey", "altKey"])(
    "retains browser behavior for %s",
    (key) =>
      expect(isPlainPlannerActivation({ ...plain, [key]: true })).toBe(false),
  );
  it.each([1, 2])("retains browser behavior for mouse button %s", (button) =>
    expect(isPlainPlannerActivation({ ...plain, button })).toBe(false),
  );
});
