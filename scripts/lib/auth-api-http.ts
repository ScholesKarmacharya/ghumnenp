import { z } from "zod";
import {
  ACTORS,
  BASE,
  PROJECT,
  HarnessStop,
  authorize,
  ensure,
  sha256,
  type Actor,
  type Approval,
  type HttpStage,
  type Packet,
  type Session,
  validateCreatedUser,
  matchesOwnedUser,
} from "./auth-api-contract.ts";

export const WRITE_BUDGET = {
  "public-signup": 2,
  "server-accounts": 4,
  "api-security": 100,
  "revocation-read": 0,
  "cleanup-auth": 5,
} as const;
export function writeBudget(stage: HttpStage, packet: Packet) {
  return stage === "cleanup-auth"
    ? ACTORS.filter((a) => packet.manifest.actors[a].id).length
    : WRITE_BUDGET[stage];
}
type Identity = Actor | "anon" | "admin" | "T2other";
type Reply = { status: number; data: unknown };
type Credentials = { publicKey: string; adminKey?: string };
function keyKind(key: string, admin: boolean) {
  if (key.startsWith(admin ? "sb_secret_" : "sb_publishable_")) return true;
  try {
    const claims = JSON.parse(
      Buffer.from(key.split(".")[1]!, "base64url").toString("utf8"),
    );
    return (
      claims.role === (admin ? "service_role" : "anon") &&
      claims.ref === PROJECT
    );
  } catch {
    return false;
  }
}
export type HttpDependencies = {
  fetch: typeof fetch;
  checkpoint: () => Promise<void>;
  report: (event: { case: string; status: number; passed: true }) => void;
  now: () => number;
};

export function assertRoute(
  stage: HttpStage,
  method: string,
  url: URL,
  packet: Packet,
) {
  ensure(
    url.origin === BASE && !url.username && !url.password && !url.hash,
    "wrong_http_target",
  );
  const path = url.pathname;
  const ids = ACTORS.flatMap((a) =>
    packet.manifest.actors[a].id ? [packet.manifest.actors[a].id!] : [],
  );
  if (path.startsWith("/rest/v1/")) {
    ensure(
      stage === "api-security" || stage === "revocation-read",
      "rest_stage_mismatch",
    );
    ensure(
      [
        "profiles",
        "user_roles",
        "audit_logs",
        "marketplace_settings",
        "retention_policies",
        "rpc/is_admin",
      ].includes(path.slice(9)),
      "rest_path_not_allowed",
    );
    if (["marketplace_settings", "retention_policies"].includes(path.slice(9)))
      ensure(method === "GET", "configuration_dml_forbidden");
    if (stage === "revocation-read")
      ensure(method === "GET", "revocation_is_read_only");
    for (const [name, value] of url.searchParams) {
      ensure(
        ["select", "id", "user_id", "role"].includes(name),
        "rest_filter_not_allowed",
      );
      if (["id", "user_id"].includes(name)) {
        const values = value.startsWith("eq.")
          ? [value.slice(3)]
          : value.startsWith("in.(") && value.endsWith(")")
            ? value.slice(4, -1).split(",")
            : [];
        ensure(
          values.length &&
            values.every((v) =>
              [
                ...ids,
                packet.manifest.auditId,
                packet.manifest.forbiddenAuditId,
              ].includes(v),
            ),
          "nonfixture_filter",
        );
      }
      if (name === "role")
        ensure(value === "eq.traveler", "role_filter_not_allowed");
      if (name === "select")
        ensure(
          /^[a-z_,]+$/.test(value) && !value.includes("*"),
          "unsafe_projection",
        );
    }
    return;
  }
  if (method === "GET") {
    if (path.startsWith("/auth/v1/admin/users/")) {
      ensure(
        ["api-security", "cleanup-auth"].includes(stage) &&
          ids.includes(path.slice("/auth/v1/admin/users/".length)) &&
          !url.search,
        "nonfixture_admin_read",
      );
      return;
    }
    ensure(
      ["/auth/v1/settings", "/auth/v1/user"].includes(path) &&
        url.search === "",
      "auth_read_not_allowed",
    );
    return;
  }
  if (stage === "public-signup") {
    ensure(
      method === "POST" && ["/auth/v1/signup", "/auth/v1/token"].includes(path),
      "signup_route_mismatch",
    );
    if (path.endsWith("signup"))
      ensure(
        url.searchParams.get("redirect_to") ===
          packet.settings.confirmationRedirect &&
          [...url.searchParams.keys()].length === 1,
        "signup_redirect_mismatch",
      );
    else
      ensure(
        url.search === "?grant_type=password",
        "signup_token_route_mismatch",
      );
    return;
  }
  if (stage === "server-accounts") {
    ensure(
      method === "POST" && path === "/auth/v1/admin/users" && !url.search,
      "admin_creation_route_mismatch",
    );
    return;
  }
  if (method === "DELETE" && path.startsWith("/auth/v1/admin/users/")) {
    const id = path.slice("/auth/v1/admin/users/".length);
    ensure(
      !url.search &&
        (stage === "cleanup-auth"
          ? ids.includes(id)
          : stage === "api-security" && id === packet.manifest.actors.T2.id),
      "nonfixture_auth_delete",
    );
    return;
  }
  ensure(stage === "api-security", "auth_stage_mismatch");
  ensure(
    (method === "POST" &&
      path === "/auth/v1/token" &&
      ["?grant_type=password", "?grant_type=refresh_token"].includes(
        url.search,
      )) ||
      (method === "POST" &&
        path === "/auth/v1/logout" &&
        ["?scope=local", "?scope=global"].includes(url.search)) ||
      (method === "PUT" && path === "/auth/v1/user" && !url.search),
    "auth_mutation_not_allowed",
  );
}

class Requests {
  writes = 0;
  readonly packet: Packet;
  readonly stage: HttpStage;
  readonly approval: Approval;
  readonly credentials: Credentials;
  readonly deps: HttpDependencies;
  constructor(
    packet: Packet,
    stage: HttpStage,
    approval: Approval,
    credentials: Credentials,
    deps: HttpDependencies,
  ) {
    this.packet = packet;
    this.stage = stage;
    this.approval = approval;
    this.credentials = credentials;
    this.deps = deps;
  }
  async call(
    id: string,
    method: string,
    path: string,
    actor: Identity,
    body: unknown,
    accepts: (r: Reply) => boolean,
    profile = "public",
    tokenOverride?: string,
  ): Promise<Reply> {
    ensure(
      Date.parse(this.approval.expiresAt) > this.deps.now(),
      "stage_approval_expired",
    );
    ensure(!this.packet.manifest.cases[id], "case_already_attempted");
    const url = new URL(path, BASE);
    assertRoute(this.stage, method, url, this.packet);
    ensure(
      ["public", "private", "auth", "supabase_migrations"].includes(profile),
      "profile_not_allowed",
    );
    ensure(
      this.credentials.publicKey &&
        !this.credentials.publicKey.startsWith("sb_secret_"),
      "public_key_invalid",
    );
    const headers: Record<string, string> = {
      apikey: this.credentials.publicKey,
      "Content-Type": "application/json",
      "X-Supabase-Api-Version": "2024-01-01",
    };
    if (actor === "admin") {
      ensure(
        this.credentials.adminKey &&
          url.pathname.startsWith("/auth/v1/admin/users"),
        "admin_credential_scope",
      );
      headers.apikey = this.credentials.adminKey;
      if (!this.credentials.adminKey.startsWith("sb_secret_"))
        headers.Authorization = `Bearer ${this.credentials.adminKey}`;
    } else if (actor !== "anon") {
      const token =
        tokenOverride ?? this.packet.vault.sessions[actor]?.access_token;
      ensure(token, "session_missing");
      headers.Authorization = `Bearer ${token}`;
    }
    if (url.pathname.startsWith("/rest/")) {
      headers[method === "GET" ? "Accept-Profile" : "Content-Profile"] =
        profile;
      if (method !== "GET") headers.Prefer = "return=representation";
    }
    if (method !== "GET") {
      this.writes++;
      ensure(
        this.writes <= this.approval.maxWriteRequests,
        "write_budget_exhausted",
      );
    }
    this.packet.manifest.cases[id] = "started";
    await this.deps.checkpoint(); // Record intent BEFORE transmission; never retry.
    try {
      const response = await this.deps.fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      });
      const raw = await response.text();
      ensure(raw.length <= 1_000_000, "response_too_large");
      let data: unknown = null;
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          throw new HarnessStop("response_not_json");
        }
      }
      const reply = { status: response.status, data };
      ensure(accepts(reply), "case_expectation_failed");
      this.packet.manifest.cases[id] = "passed";
      await this.deps.checkpoint();
      this.deps.report({ case: id, status: reply.status, passed: true });
      return reply;
    } catch {
      this.packet.manifest.cases[id] = "failed";
      await this.deps.checkpoint();
      throw new HarnessStop("request_failed_or_uncertain_stop"); // No body/error/secret exposure.
    }
  }
}
const ok = (r: Reply) => r.status >= 200 && r.status < 300;
const rows = (r: Reply, n: number) =>
  r.status === 200 && Array.isArray(r.data) && r.data.length === n;
const denied =
  (anon = false) =>
  (r: Reply) =>
    r.status === (anon ? 401 : 403) &&
    (r.data as { code?: unknown })?.code === "42501";
const schemaDenied = (r: Reply) =>
  r.status === 406 && (r.data as { code?: unknown })?.code === "PGRST106";
const rpcMissing = (r: Reply) =>
  r.status === 404 && (r.data as { code?: unknown })?.code === "PGRST202";
const authCode = (r: Reply) =>
  (r.data as { code?: unknown; error_code?: unknown })?.code ??
  (r.data as { error_code?: unknown })?.error_code;
const authRefused = (r: Reply) =>
  [400, 401, 403].includes(r.status) &&
  !!r.data &&
  typeof r.data === "object" &&
  ["refresh_token_not_found", "session_not_found", "session_expired"].includes(
    String(authCode(r)),
  ) &&
  !("access_token" in r.data);
const profileSchema = z.object({
  id: z.uuid(),
  display_name: z.string(),
  avatar_url: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
const sessionSchema = z.object({
  access_token: z.string().min(20),
  refresh_token: z.string().min(1),
});
function session(data: unknown): Session {
  const parsed = sessionSchema.safeParse(data);
  ensure(parsed.success, "session_response_invalid");
  return parsed.data;
}
function claimCheck(token: string, actor: Actor, packet: Packet, now: number) {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(
      Buffer.from(token.split(".")[1]!, "base64url").toString("utf8"),
    );
  } catch {
    throw new HarnessStop("claims_invalid");
  }
  ensure(
    data.iss === `${BASE}/auth/v1` &&
      data.aud === "authenticated" &&
      data.role === "authenticated" &&
      data.sub === packet.manifest.actors[actor].id &&
      typeof data.exp === "number" &&
      data.exp * 1000 > now &&
      z.uuid().safeParse(data.session_id).success,
    "claims_boundary_failed",
  );
  if (!packet.manifest.sessionIds.includes(data.session_id as string))
    packet.manifest.sessionIds.push(data.session_id as string);
}
function fixtureId(packet: Packet, actor: Actor) {
  const id = packet.manifest.actors[actor].id;
  ensure(id, "fixture_id_missing");
  return id;
}
function rest(
  table: string,
  select: string,
  column?: string,
  predicate?: string,
) {
  const params = new URLSearchParams({ select });
  if (column && predicate) params.set(column, predicate);
  return `/rest/v1/${table}?${params}`;
}

export async function runHttpStage(
  packet: Packet,
  stage: HttpStage,
  approvalInput: unknown,
  bundleHash: string,
  packetHash: string,
  credentials: Credentials,
  deps: HttpDependencies,
) {
  const approval = authorize(
    packet.manifest,
    packet.settings,
    stage,
    approvalInput,
    bundleHash,
    packetHash,
    deps.now(),
  );
  ensure(
    approval.maxWriteRequests === writeBudget(stage, packet),
    "exact_stage_budget_required",
  );
  ensure(
    credentials.publicKey && keyKind(credentials.publicKey, false),
    "public_key_invalid",
  );
  if (["server-accounts", "api-security", "cleanup-auth"].includes(stage))
    ensure(
      credentials.adminKey && keyKind(credentials.adminKey, true),
      "admin_key_required_before_stage",
    );
  if (stage !== "cleanup-auth" && stage !== "revocation-read")
    for (const actor of ACTORS) {
      ensure(
        sha256(packet.vault.emails[actor]?.toLowerCase() ?? "") ===
          packet.manifest.actors[actor].emailSha256 &&
          z.email().safeParse(packet.vault.emails[actor]).success &&
          !/\.(invalid|example|test)$/i.test(packet.vault.emails[actor]) &&
          packet.vault.passwords[actor]?.length >= 24,
        "fixture_credentials_invalid",
      );
    }
  const q = new Requests(packet, stage, approval, credentials, deps);
  packet.manifest.stages[stage] = "started";
  await deps.checkpoint();
  try {
    if (["public-signup", "server-accounts", "api-security"].includes(stage)) {
      await q.call(
        `${stage}.settings`,
        "GET",
        "/auth/v1/settings",
        "anon",
        undefined,
        (r) =>
          ok(r) &&
          (r.data as { disable_signup?: unknown })?.disable_signup === false &&
          (r.data as { mailer_autoconfirm?: unknown })?.mailer_autoconfirm ===
            false &&
          (r.data as { external?: { email?: unknown } })?.external?.email ===
            true,
      );
    }
    if (stage === "public-signup") {
      const reply = await q.call(
        "signup.T1",
        "POST",
        `/auth/v1/signup?${new URLSearchParams({ redirect_to: packet.settings.confirmationRedirect! })}`,
        "anon",
        {
          email: packet.vault.emails.T1,
          password: packet.vault.passwords.T1,
          data: {
            test_run: packet.manifest.runId,
            fixture_label: "T1",
            role: "admin",
            roles: ["admin", "agency"],
            display_name: "UNTRUSTED TEST",
          },
        },
        (r) => ok(r) && !!r.data && !("access_token" in (r.data as object)),
      );
      validateCreatedUser(
        (reply.data as { user?: unknown })?.user ?? reply.data,
        "T1",
        packet,
      );
      await deps.checkpoint();
      await q.call(
        "signup.unconfirmed-login",
        "POST",
        "/auth/v1/token?grant_type=password",
        "anon",
        { email: packet.vault.emails.T1, password: packet.vault.passwords.T1 },
        (r) => r.status === 400 && authCode(r) === "email_not_confirmed",
      );
    } else if (stage === "server-accounts") {
      for (const actor of ["T2", "G1", "G2", "A"] as const) {
        const r = await q.call(
          `create.${actor}`,
          "POST",
          "/auth/v1/admin/users",
          "admin",
          {
            email: packet.vault.emails[actor],
            password: packet.vault.passwords[actor],
            email_confirm: true,
            user_metadata: {
              test_run: packet.manifest.runId,
              fixture_label: actor,
            },
          },
          ok,
        );
        validateCreatedUser(
          (r.data as { user?: unknown })?.user ?? r.data,
          actor,
          packet,
        );
        await deps.checkpoint();
      }
    } else if (stage === "cleanup-auth") {
      for (const actor of ACTORS.filter((a) => packet.manifest.actors[a].id)) {
        await q.call(
          `delete-proof.${actor}`,
          "GET",
          `/auth/v1/admin/users/${fixtureId(packet, actor)}`,
          "admin",
          undefined,
          (r) =>
            r.status === 200 &&
            matchesOwnedUser(
              (r.data as { user?: unknown })?.user ?? r.data,
              actor,
              packet,
            ),
        );
        await q.call(
          `delete.${actor}`,
          "DELETE",
          `/auth/v1/admin/users/${fixtureId(packet, actor)}`,
          "admin",
          { should_soft_delete: false },
          (r) =>
            r.status === 200 &&
            ((r.data as { user?: { id?: unknown } })?.user?.id ??
              (r.data as { id?: unknown })?.id) === fixtureId(packet, actor),
        );
      }
      // A later independent native snapshot, not HTTP 2xx alone, marks cleanup complete.
    } else if (stage === "revocation-read") {
      const jwt = packet.vault.sessions.A?.access_token;
      ensure(jwt, "old_admin_token_missing");
      claimCheck(jwt, "A", packet, deps.now());
      await q.call(
        "revoke.settings",
        "GET",
        rest("marketplace_settings", "singleton"),
        "A",
        undefined,
        (r) => rows(r, 0),
      );
      await q.call(
        "revoke.audit",
        "GET",
        rest("audit_logs", "id", "id", `eq.${packet.manifest.auditId}`),
        "A",
        undefined,
        (r) => rows(r, 0),
      );
      await q.call(
        "revoke.foreign",
        "GET",
        rest("profiles", "id", "id", `eq.${fixtureId(packet, "T2")}`),
        "A",
        undefined,
        (r) => rows(r, 0),
      );
    } else {
      await apiSecurity(q, packet, deps);
    }
    ensure(
      q.writes === writeBudget(stage, packet),
      "stage_request_count_changed",
    );
    packet.manifest.stages[stage] = "passed";
    packet.manifest.snapshot = null; // Require a NEW independent native snapshot.
    await deps.checkpoint();
  } catch {
    packet.manifest.stages[stage] = "failed";
    packet.manifest.snapshot = null;
    await deps.checkpoint();
    throw new HarnessStop("stage_stopped_no_automatic_retry");
  }
}

async function apiSecurity(
  q: Requests,
  packet: Packet,
  deps: HttpDependencies,
) {
  await q.call(
    "lifecycle.admin-key",
    "GET",
    `/auth/v1/admin/users/${fixtureId(packet, "T2")}`,
    "admin",
    undefined,
    (r) =>
      ok(r) &&
      ((r.data as { user?: { id?: unknown } })?.user?.id ??
        (r.data as { id?: unknown })?.id) === fixtureId(packet, "T2"),
  );
  for (const actor of [...ACTORS, "T2other"] as const) {
    const owner = actor === "T2other" ? "T2" : actor;
    const r = await q.call(
      `login.${actor}`,
      "POST",
      "/auth/v1/token?grant_type=password",
      "anon",
      {
        email: packet.vault.emails[owner],
        password: packet.vault.passwords[owner],
      },
      ok,
    );
    packet.vault.sessions[actor] = session(r.data);
    await deps.checkpoint();
    // Auth GET validates the signature remotely; only then inspect claims locally.
    await q.call(
      `jwt.${actor}`,
      "GET",
      "/auth/v1/user",
      actor,
      undefined,
      (r) =>
        ok(r) && (r.data as { id?: unknown })?.id === fixtureId(packet, owner),
    );
    claimCheck(
      packet.vault.sessions[actor]!.access_token,
      owner,
      packet,
      deps.now(),
    );
  }
  await q.call(
    "login.wrong-password",
    "POST",
    "/auth/v1/token?grant_type=password",
    "anon",
    {
      email: packet.vault.emails.T2,
      password: "INVALID-" + packet.vault.passwords.T2,
    },
    (r) => r.status === 400 && authCode(r) === "invalid_credentials",
  );
  const tables = {
    profiles: "id",
    user_roles: "user_id",
    marketplace_settings: "singleton",
    retention_policies: "data_category",
    audit_logs: "id",
  };
  for (const [table, column] of Object.entries(tables))
    await q.call(
      `anon.${table}`,
      "GET",
      rest(table, column),
      "anon",
      undefined,
      denied(true),
    );
  const own = fixtureId(packet, "T1");
  for (const method of ["POST", "PATCH", "DELETE"])
    await q.call(
      `anon.${method}`,
      method,
      rest("profiles", "id", "id", `eq.${own}`),
      "anon",
      method === "DELETE"
        ? undefined
        : method === "POST"
          ? { id: own }
          : { display_name: "UNAUTHORIZED" },
      denied(true),
    );
  const original = packet.vault.sessions.T1!.access_token.split(".");
  const signature = Buffer.from(original[2]!, "base64url");
  ensure(signature.length, "signature_missing");
  signature[0] = signature[0]! ^ 1;
  const corrupted = [
    original[0],
    original[1],
    signature.toString("base64url"),
  ].join(".");
  for (const [label, jwt] of [
    ["malformed", "invalid.jwt.value"],
    ["signature", corrupted],
  ])
    await q.call(
      `jwt.${label}`,
      "GET",
      rest("profiles", "id", "id", `eq.${own}`),
      "T1",
      undefined,
      (r) => r.status === 401,
      "public",
      jwt,
    );
  const ids = ACTORS.map((a) => fixtureId(packet, a));
  for (const actor of ACTORS) {
    const id = fixtureId(packet, actor),
      foreign = fixtureId(
        packet,
        actor === "T1"
          ? "T2"
          : actor === "T2"
            ? "T1"
            : actor === "G1"
              ? "G2"
              : actor === "G2"
                ? "G1"
                : "T2",
      );
    const n = actor === "A" ? 5 : 1,
      roles = actor === "A" ? 8 : actor.startsWith("G") ? 2 : 1;
    const visible = await q.call(
      `${actor}.profiles`,
      "GET",
      rest("profiles", "id", "id", `in.(${ids.join(",")})`),
      actor,
      undefined,
      (r) => rows(r, n),
    );
    ensure(
      (visible.data as { id: string }[]).every((x) =>
        actor === "A" ? ids.includes(x.id) : x.id === id,
      ),
      "foreign_profile_visible",
    );
    const roleReply = await q.call(
      `${actor}.roles`,
      "GET",
      rest("user_roles", "user_id,role", "user_id", `in.(${ids.join(",")})`),
      actor,
      undefined,
      (r) => rows(r, roles),
    );
    ensure(
      (roleReply.data as { user_id: string }[]).every((x) =>
        actor === "A" ? ids.includes(x.user_id) : x.user_id === id,
      ),
      "foreign_role_visible",
    );
    const expectedName = `GHUMNE TEST ${packet.manifest.runId} ${actor}`;
    // display_name limit100: the fixed run label and actor fit.
    const avatar = `https://example.invalid/${packet.manifest.runId}/${actor}.png`;
    const ownBefore = await q.call(
      `${actor}.own-before`,
      "GET",
      rest(
        "profiles",
        "id,display_name,avatar_url,created_at,updated_at",
        "id",
        `eq.${id}`,
      ),
      actor,
      undefined,
      (r) => rows(r, 1),
    );
    const beforeProfile = profileSchema.parse((ownBefore.data as unknown[])[0]);
    const edit = await q.call(
      `${actor}.own-edit`,
      "PATCH",
      rest(
        "profiles",
        "id,display_name,avatar_url,created_at,updated_at",
        "id",
        `eq.${id}`,
      ),
      actor,
      { display_name: expectedName, avatar_url: avatar },
      (r) => rows(r, 1),
    );
    const profile = profileSchema.parse((edit.data as unknown[])[0]);
    ensure(
      profile.id === id &&
        profile.display_name === expectedName &&
        profile.avatar_url === avatar,
      "own_profile_edit_failed",
    );
    ensure(
      profile.created_at === beforeProfile.created_at &&
        Date.parse(profile.updated_at) >= Date.parse(beforeProfile.updated_at),
      "profile_timestamp_boundary_failed",
    );
    const foreignActor = ACTORS.find(
      (a) => packet.manifest.actors[a].id === foreign,
    )!;
    const foreignPath = rest(
      "profiles",
      "id,display_name,avatar_url,created_at,updated_at",
      "id",
      `eq.${foreign}`,
    );
    const foreignBefore = await q.call(
      `${actor}.foreign-before`,
      "GET",
      foreignPath,
      foreignActor,
      undefined,
      (r) => rows(r, 1),
    );
    await q.call(
      `${actor}.foreign-edit`,
      "PATCH",
      rest("profiles", "id", "id", `eq.${foreign}`),
      actor,
      { display_name: "UNAUTHORIZED" },
      (r) => rows(r, 0),
    );
    await q.call(
      `${actor}.foreign-after`,
      "GET",
      foreignPath,
      foreignActor,
      undefined,
      (r) =>
        rows(r, 1) &&
        JSON.stringify(r.data) === JSON.stringify(foreignBefore.data),
    );
    for (const [column, value] of [
      ["id", id],
      ["created_at", profile.created_at],
      ["updated_at", profile.updated_at],
    ])
      await q.call(
        `${actor}.protected-${column}`,
        "PATCH",
        rest("profiles", "id", "id", `eq.${id}`),
        actor,
        { [column!]: value },
        denied(),
      );
    await q.call(
      `${actor}.profile-insert`,
      "POST",
      rest("profiles", "id"),
      actor,
      { id },
      denied(),
    );
    await q.call(
      `${actor}.profile-delete`,
      "DELETE",
      rest("profiles", "id", "id", `eq.${id}`),
      actor,
      undefined,
      denied(),
    );
    await q.call(
      `${actor}.role-insert`,
      "POST",
      rest("user_roles", "user_id"),
      actor,
      { user_id: id, role: actor === "A" ? "agency" : "admin" },
      denied(),
    );
    const rolePath =
      rest("user_roles", "user_id", "user_id", `eq.${id}`) +
      "&role=eq.traveler";
    await q.call(
      `${actor}.role-update`,
      "PATCH",
      rolePath,
      actor,
      { role: "traveler" },
      denied(),
    );
    await q.call(
      `${actor}.role-delete`,
      "DELETE",
      rolePath,
      actor,
      undefined,
      denied(),
    );
    const auditPath = rest(
      "audit_logs",
      "id",
      "id",
      `eq.${packet.manifest.auditId}`,
    );
    await q.call(
      `${actor}.audit-read`,
      "GET",
      auditPath,
      actor,
      undefined,
      (r) => rows(r, actor === "A" ? 1 : 0),
    );
    await q.call(
      `${actor}.audit-insert`,
      "POST",
      rest("audit_logs", "id"),
      actor,
      {
        id: packet.manifest.forbiddenAuditId,
        actor_id: id,
        action: "ghumne_auth_api_forbidden",
        target_table: "profiles",
        target_id: own,
        reason: packet.manifest.runId,
        metadata: { test_run: packet.manifest.runId },
      },
      denied(),
    );
    await q.call(
      `${actor}.audit-update`,
      "PATCH",
      auditPath,
      actor,
      { reason: packet.manifest.runId },
      denied(),
    );
    await q.call(
      `${actor}.audit-delete`,
      "DELETE",
      auditPath,
      actor,
      undefined,
      denied(),
    );
    await q.call(
      `${actor}.settings`,
      "GET",
      rest(
        "marketplace_settings",
        "singleton,package_reconfirmation_days,inquiries_enabled",
      ),
      actor,
      undefined,
      (r) => rows(r, actor === "A" ? 1 : 0),
    );
    await q.call(
      `${actor}.retention`,
      "GET",
      rest("retention_policies", "data_category,retain_days,purge_enabled"),
      actor,
      undefined,
      (r) => rows(r, actor === "A" ? 8 : 0),
    );
  }
  for (const actor of [...ACTORS, "anon"] as const) {
    for (const schema of ["private", "auth", "supabase_migrations"])
      await q.call(
        `${actor}.schema-${schema}`,
        "GET",
        rest("profiles", "id", "id", `eq.${own}`),
        actor,
        undefined,
        schemaDenied,
        schema,
      );
    await q.call(
      `${actor}.rpc-public`,
      "POST",
      "/rest/v1/rpc/is_admin",
      actor,
      {},
      rpcMissing,
    );
    await q.call(
      `${actor}.rpc-private`,
      "POST",
      "/rest/v1/rpc/is_admin",
      actor,
      {},
      schemaDenied,
      "private",
    );
  }
  await q.call(
    "T1.metadata",
    "PUT",
    "/auth/v1/user",
    "T1",
    {
      data: {
        test_run: packet.manifest.runId,
        fixture_label: "T1",
        role: "admin",
        roles: ["admin", "agency"],
      },
    },
    ok,
  );
  async function refresh(key: Actor | "T2other", suffix: string) {
    const current = packet.vault.sessions[key]!;
    const r = await q.call(
      `refresh.${suffix}`,
      "POST",
      "/auth/v1/token?grant_type=refresh_token",
      "anon",
      { refresh_token: current.refresh_token },
      ok,
    );
    packet.vault.sessions[key] = session(r.data);
    await deps.checkpoint();
    await q.call(
      `refresh-user.${suffix}`,
      "GET",
      "/auth/v1/user",
      key,
      undefined,
      (r) =>
        ok(r) &&
        (r.data as { id?: unknown })?.id ===
          fixtureId(packet, key === "T2other" ? "T2" : key),
    );
    claimCheck(
      packet.vault.sessions[key]!.access_token,
      key === "T2other" ? "T2" : key,
      packet,
      deps.now(),
    );
  }
  await refresh("T1", "metadata");
  await q.call(
    "T1.no-escalation",
    "GET",
    rest("user_roles", "user_id,role", "user_id", `eq.${own}`),
    "T1",
    undefined,
    (r) =>
      rows(r, 1) && (r.data as { role?: unknown }[])[0]?.role === "traveler",
  );
  await q.call(
    "T1.metadata-settings-denied",
    "GET",
    rest("marketplace_settings", "singleton"),
    "T1",
    undefined,
    (r) => rows(r, 0),
  );
  await q.call(
    "T1.metadata-audit-denied",
    "GET",
    rest("audit_logs", "id", "id", `eq.${packet.manifest.auditId}`),
    "T1",
    undefined,
    (r) => rows(r, 0),
  );
  await refresh("T2", "session1");
  await q.call(
    "logout.local",
    "POST",
    "/auth/v1/logout?scope=local",
    "T2",
    undefined,
    ok,
  );
  await q.call(
    "refresh.local-refused",
    "POST",
    "/auth/v1/token?grant_type=refresh_token",
    "anon",
    { refresh_token: packet.vault.sessions.T2!.refresh_token },
    authRefused,
  );
  await refresh("T2other", "session2");
  await q.call(
    "logout.global",
    "POST",
    "/auth/v1/logout?scope=global",
    "T2other",
    undefined,
    ok,
  );
  await q.call(
    "refresh.global-refused",
    "POST",
    "/auth/v1/token?grant_type=refresh_token",
    "anon",
    { refresh_token: packet.vault.sessions.T2other!.refresh_token },
    authRefused,
  );
  // Complete planned session writes before the final, potentially inconclusive probe.
  for (const actor of ["T1", "G1", "G2", "A"] as const)
    await q.call(
      `logout.${actor}`,
      "POST",
      "/auth/v1/logout?scope=global",
      actor,
      undefined,
      ok,
    );
  const blocked = await q.call(
    "delete.blocked",
    "DELETE",
    `/auth/v1/admin/users/${fixtureId(packet, "T2")}`,
    "admin",
    { should_soft_delete: false },
    (r) => r.status === 500 && authCode(r) === "unexpected_failure",
  );
  ensure(blocked.status === 500, "blocked_delete_inconclusive");
  packet.manifest.deletionCausePending = true;
  await deps.checkpoint();
  await q.call(
    "delete.retained-user",
    "GET",
    `/auth/v1/admin/users/${fixtureId(packet, "T2")}`,
    "admin",
    undefined,
    (r) =>
      ok(r) &&
      ((r.data as { user?: { id?: unknown } })?.user?.id ??
        (r.data as { id?: unknown })?.id) === fixtureId(packet, "T2"),
  );
  // Do not equate this generic Auth error with proof of its FK cause. A native
  // snapshot must retain all five users/profiles; operator reviews safe FK evidence.
  packet.manifest.cases["delete.fk-cause"] = "failed"; // Inconclusive evidence, not a security pass.
  throw new HarnessStop("blocked_delete_cause_inconclusive");
}
