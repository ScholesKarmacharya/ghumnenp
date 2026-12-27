import "server-only";
import { createClient } from "@supabase/supabase-js";
import { GHUMNE_SUPABASE_ORIGIN } from "@/features/auth/confirmation-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import { createSignupFetch } from "./signup-fetch";
import type { Database } from "./database.types";

export function createSignupClient() {
  const env = getSupabaseEnv();
  if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
    throw new Error("Registration unavailable");
  // No SSR cookie adapter or PKCE verifier is needed: the reviewed email
  // template carries TokenHash to the existing explicit verifyOtp handler.
  // Never accept/persist a session or consume old cookies. No application Auth
  // listener is registered; the one-shot transport rejects session responses.
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        flowType: "implicit",
        skipAutoInitialize: true,
        debug: false,
      },
      global: { fetch: createSignupFetch() },
    },
  );
}
