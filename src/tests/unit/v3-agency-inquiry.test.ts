import { describe, expect, it } from "vitest";
import {
  agencyContactLinks,
  validPublicReviews,
} from "@/features/discovery/agencies";
import { prepareInquiryDraft } from "@/features/discovery/inquiry-draft";
const form = (values: Record<string, string | undefined> = {}) => {
  const data = new FormData();
  for (const [k, v] of Object.entries({
    name: "Local test traveler",
    travelers: "2",
    contactPreference: "Not selected",
    ...values,
  }))
    if (v !== undefined) data.set(k, v);
  return data;
};
const context = {
  agencyName: "Not selected — draft only",
  packageTitle: "Local test requirements",
};
describe("V3 agency contact presentation never invents or automatically contacts", () => {
  it("omits absent and unsafe contact values", () => {
    expect(agencyContactLinks({})).toEqual([]);
    expect(
      agencyContactLinks({
        phone: "      ",
        whatsapp: "javascript:evil",
        email: "hello@example.invalid\r\nBcc:other",
        website: "javascript:alert(1)",
      }),
    ).toEqual([]);
    expect(
      agencyContactLinks({ website: "https://user:password@example.invalid" }),
    ).toEqual([]);
  });
  it("constructs explicit safe contact links and strips website query data", () => {
    const links = agencyContactLinks({
      phone: "+977 9800000000",
      whatsapp: "9779800000000",
      email: "local@example.invalid",
      website: "https://example.invalid/about?private=value#draft",
    });
    expect(links.map((l) => l.label)).toEqual([
      "Phone",
      "WhatsApp",
      "Email",
      "Website",
    ]);
    expect(links.at(-1)!.href).toBe("https://example.invalid/about");
  });
  it("does not accept malformed ratings, dates or empty comments as reviews", () => {
    const r = {
      id: "unit-only",
      publicAuthor: "Local unit record",
      rating: 4,
      comment: "Unit-only test content",
      publishedOn: "2030-01-01",
      bookingEvidence: "none" as const,
    };
    expect(validPublicReviews([r])).toEqual([r]);
    expect(
      validPublicReviews([
        { ...r, rating: 8 },
        { ...r, publishedOn: "2030-02-30" },
        { ...r, comment: " " },
      ]),
    ).toEqual([]);
  });
});
describe("V3 inquiry is local validation and review only", () => {
  it("prepares flexible-date drafts without requiring contact details", () => {
    const result = prepareInquiryDraft(form(), context, "2030-01-01");
    expect(result.errors).toEqual({});
    expect(result.draft).toContain("Preferred dates: Flexible");
    expect(result.draft).toContain("nothing has been sent");
    expect(result.draft).not.toMatch(/successfully submitted|email delivered/i);
  });
  it.each([
    { travelers: "0" },
    { travelers: "1.5" },
    { travelers: "10001" },
    { email: "not-email" },
    { phone: "javascript:evil" },
    { budget: "100.001" },
    { startsOn: "2030-02-30" },
    { startsOn: "2029-01-01" },
    { endsOn: "2030-01-03" },
    { message: "x".repeat(4001) },
    { requirements: "x".repeat(4001) },
    { contactPreference: "external-script" },
  ])("rejects invalid draft input %j", (value) => {
    expect(
      Object.keys(
        prepareInquiryDraft(form(value), context, "2030-01-01").errors,
      ).length,
    ).toBeGreaterThan(0);
  });
  it("preserves actual dates, budget and questions without making a booking", () => {
    const result = prepareInquiryDraft(
      form({
        startsOn: "2030-01-02",
        endsOn: "2030-01-05",
        budget: "12500.50",
        requirements: "A slower walking pace",
        message: "What is excluded?",
      }),
      context,
      "2030-01-01",
    );
    expect(result.errors).toEqual({});
    expect(result.draft).toContain("NPR 12500.50");
    expect(result.draft).toContain("no booking made");
    expect(result.draft).toContain("What is excluded?");
  });
});
