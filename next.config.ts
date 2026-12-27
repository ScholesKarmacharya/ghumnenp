import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

import { getSupabaseEnv } from "./src/lib/env/public.ts";

// Reject invalid public configuration before Next.js can bundle its values.
// An entirely unconfigured foundation can still build its static routes.
if (
  process.env.NEXT_PUBLIC_SUPABASE_URL !== undefined ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== undefined
) {
  getSupabaseEnv();
}

const nextConfig: NextConfig = {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  poweredByHeader: false,
  reactStrictMode: true,
  // Legacy/malformed query-token links are rejected; never echo their URL in dev logs.
  logging: {
    incomingRequests: {
      ignore: [
        /^\/auth(?:\/|\?|$)/,
        /^\/login(?:\?|$)/,
        /^\/signup(?:\?|$)/,
        /^\/(?:forgot|reset)-password(?:\/|\?|$)/,
        /^\/account(?:\/|\?|$)/,
      ],
    },
  },
};

export default nextConfig;
