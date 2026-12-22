import "server-only";

// Keep error bodies away from auth-js: some asynchronous SDK recovery paths log
// errors before an outer route/proxy catch can intercept them. Never patch console.
const SAFE_CODES = new Set([
  "otp_expired",
  "access_denied",
  "validation_failed",
  "otp_disabled",
  "invalid_credentials",
  "refresh_token_not_found",
  "refresh_token_already_used",
  "session_expired",
  "session_not_found",
]);

async function boundedResponseJson(response: Response): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Authentication response unavailable");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0,
    text = "";
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.length;
      if (size > 262_144) {
        await reader.cancel();
        throw new Error("Authentication response unavailable");
      }
      text += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export function createAuthFetch(expectedOrigin: string): typeof fetch {
  return async (input, init) => {
    try {
      const url = new URL(input instanceof Request ? input.url : String(input));
      const method = (
        init?.method ?? (input instanceof Request ? input.method : "GET")
      ).toUpperCase();
      const operation = method + " " + url.pathname + url.search;
      if (
        url.origin !== expectedOrigin ||
        url.username ||
        url.password ||
        url.hash ||
        ![
          "POST /auth/v1/verify",
          "POST /auth/v1/token?grant_type=refresh_token",
          "GET /auth/v1/user",
          "GET /auth/v1/.well-known/jwks.json",
        ].includes(operation)
      )
        throw new Error("Authentication transport unavailable");
      const signal = AbortSignal.any([
        AbortSignal.timeout(10_000),
        ...(init?.signal ? [init.signal] : []),
      ]);
      const response = await fetch(input, {
        ...init,
        cache: "no-store",
        redirect: "error",
        signal,
      });
      let body: unknown;
      try {
        body = await boundedResponseJson(response);
      } catch {
        // Preserve failure status/retry classification even for malformed errors.
        if (response.ok) throw new Error("Authentication response unavailable");
      }
      if (!response.ok) {
        const data = body as { code?: unknown; error_code?: unknown } | null;
        const candidate = data?.code ?? data?.error_code;
        const code =
          typeof candidate === "string" && SAFE_CODES.has(candidate)
            ? candidate
            : "unknown_error";
        return Response.json(
          { code, error_code: code, msg: "Authentication request failed" },
          { status: response.status },
        );
      }
      // Parse/serialize here so a malformed JSON response cannot reach SDK logging.
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new Error("Authentication response unavailable");
      return Response.json(body, { status: response.status });
    } catch {
      // No raw network exception, URL, body, cookie or provider error escapes.
      throw new Error("Authentication transport unavailable");
    }
  };
}
