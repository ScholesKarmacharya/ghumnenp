// TEST ONLY. An in-memory protocol model, not Supabase or PostgreSQL/RLS.
// No SDK mocking: the installed SDK/SSR adapters send HTTP-shaped requests here.
import { createHmac } from "node:crypto";

export const MOCK_ORIGIN = "https://enyfguwoqhcprqeuhain.supabase.co";
export const INERT_PASSWORD = "Inert-only-password-123";
type User = {
  id: string;
  email: string;
  password: string;
  confirmed: boolean;
  profile: { id: string; display_name: string; updated_at: string } | null;
  padding: number;
};
type Session = {
  user: User;
  access_token: string;
  refresh_token: string;
  expires_at: number;
  revoked: boolean;
  recovery: boolean;
};
type Otp = {
  user: User;
  type: "email" | "recovery";
  used: boolean;
  expired: boolean;
};
export type ProviderCall = {
  method: string;
  path: string;
  body?: string;
  headers?: Record<string, string>;
};
export type Fault = "outage" | "drop-before" | "drop-after" | "wrong-profile";
export class StatefulAuthProvider {
  private users = new Map<string, User>();
  private sessions = new Map<string, Session>();
  private refresh = new Map<string, Session>();
  private otps = new Map<string, Otp>();
  private count = 0;
  private fault: { operation: string; kind: Fault } | null = null;
  private barrier: {
    operation: string;
    entered: boolean;
    release: () => void;
    promise: Promise<void>;
  } | null = null;
  // Deliberately omit email/password/token/header/body values from the event log.
  readonly events: { operation: string; userId: string | null }[] = [];

  seed(email: string, confirmed = true, padding = 0) {
    if (!email.endsWith("@example.invalid") || this.users.has(email))
      throw new Error("Invalid isolated fixture");
    const id = `10000000-0000-4000-8000-${String(++this.count).padStart(12, "0")}`;
    const user: User = {
      id,
      email,
      password: INERT_PASSWORD,
      confirmed,
      padding,
      profile: {
        id,
        display_name: "Isolated traveler",
        updated_at: this.timestamp(),
      },
    };
    this.users.set(email, user);
    return { id, email };
  }
  private timestamp() {
    return new Date(1_800_000_000_000 + ++this.count).toISOString();
  }
  private publicUser(u: User) {
    return {
      id: u.id,
      email: u.email,
      aud: "authenticated",
      role: "authenticated",
      email_confirmed_at: u.confirmed ? "2026-01-01T00:00:00Z" : null,
      created_at: "2026-01-01T00:00:00Z",
      app_metadata: { provider: "email" },
      user_metadata: u.padding ? { inert_padding: "x".repeat(u.padding) } : {},
      is_anonymous: false,
    };
  }
  private issue(user: User, recovery = false, expiresIn = 3600) {
    const now = Math.floor(Date.now() / 1000);
    const head = Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" }),
    ).toString("base64url");
    const claims = Buffer.from(
      JSON.stringify({
        sub: user.id,
        iss: MOCK_ORIGIN + "/auth/v1",
        aud: "authenticated",
        role: "authenticated",
        exp: now + expiresIn,
        iat: now,
        session_id: String(++this.count),
      }),
    ).toString("base64url");
    const value = `${head}.${claims}`;
    // This inert signature supports SDK decoding, NOT hosted signature evidence.
    const access =
      value +
      "." +
      createHmac("sha256", "INERT_LOCAL_SIGNATURE_ONLY")
        .update(value)
        .digest("base64url");
    const session: Session = {
      user,
      access_token: access,
      refresh_token: "INERT_REFRESH_" + ++this.count,
      expires_at: now + expiresIn,
      recovery,
      revoked: false,
    };
    this.sessions.set(access, session);
    this.refresh.set(session.refresh_token, session);
    return session;
  }
  private responseSession(s: Session) {
    return {
      access_token: s.access_token,
      refresh_token: s.refresh_token,
      token_type: "bearer",
      expires_in: Math.max(1, s.expires_at - Math.floor(Date.now() / 1000)),
      expires_at: s.expires_at,
      user: this.publicUser(s.user),
    };
  }
  mail(email: string, type: "email" | "recovery") {
    const found = [...this.otps.entries()]
      .reverse()
      .find(([, otp]) => otp.user.email === email && otp.type === type);
    if (!found) throw new Error("No simulated message");
    return { token_hash: found[0], type };
  }
  private send(user: User, type: "email" | "recovery") {
    const token = `INERT_${type}_` + String(++this.count).padStart(48, "0");
    this.otps.set(token, { user, type, used: false, expired: false });
  }
  setFault(operation: string, kind: Fault) {
    this.fault = { operation, kind };
  }
  hold(operation: string) {
    if (this.barrier) throw new Error("Existing barrier");
    let release!: () => void;
    const promise = new Promise<void>((r) => {
      release = r;
    });
    this.barrier = { operation, release, promise, entered: false };
  }
  release() {
    this.barrier?.release();
    this.barrier = null;
  }
  snapshot() {
    return {
      users: [...this.users.values()].map((u) => ({
        id: u.id,
        email: u.email,
        confirmed: u.confirmed,
        profile: u.profile,
      })),
      sessions: [...this.sessions.values()].map((s) => ({
        userId: s.user.id,
        revoked: s.revoked,
        recovery: s.recovery,
      })),
      events: this.events,
      barrierEntered: this.barrier?.entered ?? false,
    };
  }
  // Test-control-only fixture edits. These never appear as application endpoints.
  configure(
    email: string,
    action: "missing-profile" | "change-profile" | "unconfirm",
  ) {
    const u = this.users.get(email);
    if (!u) throw new Error("Missing fixture");
    if (action === "missing-profile") u.profile = null;
    if (action === "unconfirm") u.confirmed = false;
    if (action === "change-profile" && u.profile)
      u.profile = {
        ...u.profile,
        display_name: "Changed by another request",
        updated_at: this.timestamp(),
      };
  }
  cookieSession(email: string, expired = false, deadRefresh = false) {
    const u = this.users.get(email);
    if (!u) throw new Error("Missing fixture");
    const s = this.issue(u, false, expired ? -60 : 3600);
    if (deadRefresh) this.refresh.delete(s.refresh_token);
    return this.responseSession(s);
  }
  expireOtp(token: string) {
    const otp = this.otps.get(token);
    if (otp) otp.expired = true;
  }

  async handle(call: ProviderCall): Promise<Response> {
    const url = new URL(call.path, MOCK_ORIGIN);
    if (url.origin !== MOCK_ORIGIN)
      throw new Error("Provider model target rejected");
    const operation = call.method + " " + url.pathname;
    const headers = new Headers(call.headers);
    const bearer = headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
    const session = this.sessions.get(bearer);
    this.events.push({ operation, userId: session?.user.id ?? null });
    const fault = this.fault?.operation === operation ? this.fault.kind : null;
    if (fault) this.fault = null;
    if (fault === "outage")
      return Response.json(
        { code: "offline", message: "INERT_PRIVATE_PROVIDER_ERROR" },
        { status: 503 },
      );
    if (fault === "drop-before")
      throw new Error("INERT_PRIVATE_NETWORK_DETAIL");
    const body = call.body
      ? (JSON.parse(call.body) as Record<string, unknown>)
      : {};
    const fail = (code = "invalid_credentials", status = 400) =>
      Response.json({ code, msg: "INERT_PRIVATE_PROVIDER_ERROR" }, { status });
    let result: Response;
    if (operation === "POST /auth/v1/signup") {
      if (
        typeof body.email !== "string" ||
        typeof body.password !== "string" ||
        (body.data && Object.keys(body.data as object).length)
      )
        return fail();
      if (this.users.has(body.email)) return fail("user_already_exists", 422);
      this.seed(body.email, false);
      const u = this.users.get(body.email)!;
      u.password = body.password;
      this.send(u, "email");
      result = Response.json(this.publicUser(u));
    } else if (
      operation === "POST /auth/v1/token" &&
      url.searchParams.get("grant_type") === "password"
    ) {
      const u = this.users.get(String(body.email));
      if (!u || u.password !== body.password || !u.confirmed) return fail();
      result = Response.json(this.responseSession(this.issue(u)));
    } else if (
      operation === "POST /auth/v1/token" &&
      url.searchParams.get("grant_type") === "refresh_token"
    ) {
      const s = this.refresh.get(String(body.refresh_token));
      if (!s || s.revoked || s.recovery) return fail("refresh_token_not_found");
      this.refresh.delete(s.refresh_token);
      result = Response.json(this.responseSession(this.issue(s.user)));
    } else if (operation === "POST /auth/v1/verify") {
      const otp = this.otps.get(String(body.token_hash));
      if (!otp || otp.type !== body.type) return fail("access_denied");
      if (otp.used || otp.expired) return fail("otp_expired");
      otp.used = true;
      otp.user.confirmed = true;
      result = Response.json(
        this.responseSession(this.issue(otp.user, otp.type === "recovery")),
      );
    } else if (operation === "POST /auth/v1/recover") {
      const u = this.users.get(String(body.email));
      if (u) this.send(u, "recovery");
      result = Response.json({});
    } else {
      if (!session || session.expires_at <= Math.floor(Date.now() / 1000))
        return fail("session_expired", 401);
      if (operation === "GET /auth/v1/user")
        result = Response.json(this.publicUser(session.user));
      else if (operation === "PUT /auth/v1/user") {
        if (
          !session.recovery ||
          session.revoked ||
          typeof body.password !== "string" ||
          Object.keys(body).length !== 1
        )
          return fail("access_denied", 403);
        session.user.password = body.password;
        for (const s of this.sessions.values())
          if (s.user === session.user) {
            s.revoked = true;
            this.refresh.delete(s.refresh_token);
          }
        result = Response.json(this.publicUser(session.user));
      } else if (operation === "POST /auth/v1/logout") {
        if (url.search !== "?scope=local") return fail();
        session.revoked = true;
        this.refresh.delete(session.refresh_token);
        result = new Response(null, { status: 204 });
      } else if (
        url.pathname === "/rest/v1/profiles" &&
        ["GET", "PATCH"].includes(call.method)
      ) {
        // Explicitly a MODEL of owner-only access, not SQL RLS validation.
        if (
          url.searchParams.get("id") !== "eq." + session.user.id ||
          session.recovery
        )
          return fail("access_denied", 403);
        let row = session.user.profile;
        if (call.method === "PATCH") {
          if (
            Object.keys(body).length !== 1 ||
            typeof body.display_name !== "string"
          )
            return fail("access_denied", 403);
          if (
            !row ||
            url.searchParams.get("updated_at") !== "eq." + row.updated_at
          )
            row = null;
          else {
            row = {
              ...row,
              display_name: body.display_name,
              updated_at: this.timestamp(),
            };
            session.user.profile = row;
          }
        }
        if (fault === "wrong-profile")
          row =
            [...this.users.values()].find((u) => u !== session.user)?.profile ??
            null;
        // PostgREST maybeSingle uses Accept: application/json for GET, object for PATCH.
        result = Response.json(
          headers.get("accept")?.includes("vnd.pgrst.object")
            ? row
            : row
              ? [row]
              : [],
        );
      } else throw new Error("Unexpected provider model operation");
    }
    if (this.barrier?.operation === operation) {
      const gate = this.barrier;
      gate.entered = true;
      await gate.promise;
    }
    if (fault === "drop-after") throw new Error("INERT_PRIVATE_ACK_LOST");
    return result;
  }
}
