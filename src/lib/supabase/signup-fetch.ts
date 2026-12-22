import "server-only";
import {
  GHUMNE_ORIGIN,
  CONFIRM_PATH,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";

// A request-scoped, one-attempt transport. Signup has no cookie/session input,
// refresh, resend, verification, password login, role or database capability.
export function createSignupFetch(): typeof fetch {
  let sent = false;
  return async (input, init) => {
    try {
      const url = new URL(input instanceof Request ? input.url : String(input));
      const method = (
        init?.method ?? (input instanceof Request ? input.method : "GET")
      ).toUpperCase();
      if (
        sent ||
        url.origin !== GHUMNE_SUPABASE_ORIGIN ||
        url.username ||
        url.password ||
        url.hash ||
        method !== "POST" ||
        url.pathname !== "/auth/v1/signup" ||
        [...url.searchParams.keys()].length !== 1 ||
        url.searchParams.get("redirect_to") !== GHUMNE_ORIGIN + CONFIRM_PATH
      )
        throw new Error("Registration unavailable");
      sent = true;
      const response = await fetch(input, {
        ...init,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.any([
          AbortSignal.timeout(10_000),
          ...(init?.signal ? [init.signal] : []),
        ]),
      });
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Registration unavailable");
      let bytes = 0,
        text = "";
      const decoder = new TextDecoder("utf-8", { fatal: true });
      let body: unknown;
      try {
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          bytes += part.value.length;
          if (bytes > 262_144) {
            await reader.cancel();
            throw new Error("Registration unavailable");
          }
          text += decoder.decode(part.value, { stream: true });
        }
        body = JSON.parse(text + decoder.decode());
      } finally {
        reader.releaseLock();
      }
      const value = body as Record<string, unknown> | null;
      // Under confirmation-required signup, a provider may obscure an existing
      // account. Do not expose that distinction, an ID, email or metadata.
      if (!response.ok) {
        if (
          (response.status === 400 || response.status === 422) &&
          value?.code === "user_already_exists"
        )
          return Response.json({ id: "confirmation-pending" });
        return Response.json(
          { code: "signup_unavailable", msg: "Registration unavailable" },
          { status: response.status },
        );
      }
      if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value) ||
        typeof value.id !== "string" ||
        !value.id ||
        ["access_token", "refresh_token", "session"].some(
          (key) => value[key] !== undefined && value[key] !== null,
        )
      )
        throw new Error("Registration unavailable");
      // The SDK gets only the minimum shape needed to acknowledge a pending
      // confirmation. No provider user/session object crosses this boundary.
      return Response.json({ id: "confirmation-pending" });
    } catch {
      throw new Error("Registration unavailable");
    }
  };
}
