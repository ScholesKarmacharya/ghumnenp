import "server-only";
import { GHUMNE_SUPABASE_ORIGIN } from "@/features/auth/confirmation-policy";

// Deliberately separate from confirmation/refresh. No signup, verification,
// refresh, logout, admin, database or user lookup is permitted in this operation.
export function createPasswordFetch(): typeof fetch {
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
        url.pathname + url.search !== "/auth/v1/token?grant_type=password"
      )
        throw new Error("Sign-in transport unavailable");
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
      if (!reader) throw new Error("Sign-in transport unavailable");
      let size = 0,
        text = "";
      const decoder = new TextDecoder("utf-8", { fatal: true });
      let body: unknown;
      try {
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          size += part.value.length;
          if (size > 262_144) {
            await reader.cancel();
            throw new Error("Sign-in transport unavailable");
          }
          text += decoder.decode(part.value, { stream: true });
        }
        body = JSON.parse(text + decoder.decode());
      } catch {
        if (response.ok) throw new Error("Sign-in transport unavailable");
      } finally {
        reader.releaseLock();
      }
      if (!response.ok) {
        // Account-existence, confirmation, banned-user and password distinctions
        // never leave this transport. Preserve status for service/rate-limit errors.
        return Response.json(
          { code: "invalid_credentials", msg: "Sign-in failed" },
          { status: response.status },
        );
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new Error("Sign-in transport unavailable");
      return Response.json(body, { status: response.status });
    } catch {
      throw new Error("Sign-in transport unavailable");
    }
  };
}
