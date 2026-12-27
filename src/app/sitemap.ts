import type { MetadataRoute } from "next";
import { destinations } from "@/features/discovery/destinations";
import { CANONICAL_ORIGIN } from "@/features/discovery/sharing";
export default function sitemap(): MetadataRoute.Sitemap {
  // Only public editorial pages; no private state or unavailable offers.
  return [
    "/",
    "/discover",
    "/destinations",
    "/agencies",
    "/faq",
    ...destinations.map((d) => `/destinations/${d.slug}`),
  ].map((path) => ({
    url: CANONICAL_ORIGIN + path,
    changeFrequency: "monthly" as const,
  }));
}
