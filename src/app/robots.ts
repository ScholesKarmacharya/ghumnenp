import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/features/discovery/sharing";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/ui-preview",
        "/auth/",
        "/account",
        "/saved",
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/inquiry",
        "/packages/compare",
        "/passport",
        "/challenge",
        "/together",
      ],
    },
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
  };
}
