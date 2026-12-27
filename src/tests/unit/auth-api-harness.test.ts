import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { parse, parsePlPgSQL } from "@libpg-query/parser";
import { describe, expect, it, vi } from "vitest";
import {
  ACTORS,
  BASE,
  PROJECT,
  PENDING_SETTINGS,
  authorize,
  initialize,
  safeReport,
  validateManifest,
  validatePacket,
  cleanupInventory,
  readySettings,
  type Actor,
  type Approval,
  type HttpStage,
  type Packet,
} from "../../../scripts/lib/auth-api-contract";
import {
  assertRoute,
  runHttpStage,
  WRITE_BUDGET,
} from "../../../scripts/lib/auth-api-http";
import {
  renderSql,
  expectedCatalog,
  type SnapshotPhase,
} from "../../../scripts/lib/auth-api-sql";
import {
  expectedRoles,
  importSnapshot,
} from "../../../scripts/lib/auth-api-snapshot";

const NOW = Date.parse("2026-10-22T00:03:00Z");
const BUNDLE = "a".repeat(64),
  CIPHER = "b".repeat(64);
const baseline = JSON.parse(
  readFileSync("supabase/auth-api/reviewed-identity.json", "utf8"),
);
function packet(registered = true): Packet {
  const p = initialize(
    {
      ...PENDING_SETTINGS,
      emailDelivery: "built-in",
      recipientRestrictionsReviewed: true,
      captcha: "disabled",
      controlledInbox: true,
      confirmationRedirect: "https://ghumne.example.org/confirm",
      confirmationRedirectApproved: true,
      cleanupScopeApproved: true,
      retainedEffectsAccepted: true,
    },
    Object.fromEntries(
      ACTORS.map((a) => [a, `${a.toLowerCase()}@controlled.example.org`]),
    ) as Record<Actor, string>,
    new Date("2026-10-22T00:00:00Z"),
  );
  if (registered) {
    for (const [index, actor] of ACTORS.entries())
      Object.assign(p.manifest.actors[actor], {
        id: `1d001003-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
        createdAt: "2026-10-22T00:01:00Z",
        profileCreatedAt: "2026-10-22T00:01:00Z",
        confirmed: true,
      });
    p.manifest.stages = {
      "public-signup": "passed",
      "server-accounts": "passed",
      "provision-roles": "passed",
    };
    p.manifest.sqlState.provisioned = true;
  }
  p.manifest.snapshot = {
    capturedAt: new Date(NOW).toISOString(),
    digest: "c".repeat(64),
    knownIds: ACTORS.flatMap((a) =>
      p.manifest.actors[a].id ? [p.manifest.actors[a].id!] : [],
    ),
    roleState: registered ? "provisioned" : "traveler",
  };
  return p;
}
function approval(p: Packet, stage: HttpStage): Approval {
  return {
    projectRef: PROJECT,
    runId: p.manifest.runId,
    stage,
    bundleSha256: BUNDLE,
    packetSha256: CIPHER,
    authorizationReference: "UNIT-TEST-NOT-A-REAL-APPROVAL",
    authorizedHostedWrite: stage !== "revocation-read",
    quietWindowConfirmed: true,
    issuedAt: new Date(NOW).toISOString(),
    expiresAt: new Date(NOW + 600_000).toISOString(),
    maxWriteRequests: WRITE_BUDGET[stage],
    recoveryAfterFailure: false,
  };
}
const creds = {
  publicKey: "sb_publishable_UNIT_TEST_ONLY",
  adminKey: "sb_secret_UNIT_TEST_ONLY",
};
const dependencies = (fetcher: typeof fetch) => ({
  fetch: fetcher,
  checkpoint: vi.fn(async () => {}),
  report: vi.fn(),
  now: () => NOW,
});

describe("held real Auth/API runner guards", () => {
  it("records verified protection/URL facts without inferring SMTP or redirect approval", () => {
    const f = JSON.parse(
      readFileSync("supabase/auth-api/dashboard-findings.json", "utf8"),
    );
    expect(f.projectRef).toBe(PROJECT);
    expect(f.authHooks).toBe("none");
    expect(f.captcha).toBe("disabled");
    expect(f.leakedPasswordProtection).toBe("disabled");
    expect(f.smtpSettingsTabReviewed).toBe(false);
    expect(f.emailDelivery).toBeNull();
    expect(f.recipientRestrictionsReviewed).toBeNull();
    expect(f.controlledTestInbox).toBeNull();
    expect(f.siteUrl).toBe("http://localhost:3000");
    expect(f.additionalRedirectUrls).toEqual([]);
    expect(f.verifiedDeployedOrigin).toBe("https://ghumnenp.vercel.app");
    expect(f.localConfirmationHandlerImplemented).toBe(true);
    expect(f.sessionProxyWiredLocally).toBe(true);
    expect(f.deployedBuildContainsHandler).toBeNull();
    expect(f.approvedConfirmationRedirect).toBeNull();
    expect(f.hostedChangesAuthorized).toBe(false);
  });
  it("does not silently relax HTTPS redirect guards for the current localhost Site URL", () => {
    const p = packet(false);
    p.settings.confirmationRedirect = "http://localhost:3000";
    expect(() => readySettings(p.settings)).toThrow("redirect_not_reviewable");
  });
  it.each(["smtp", "recipients", "inbox", "redirect"])(
    "keeps %s pending even with confirmed CAPTCHA disabled",
    async (gate) => {
      const p = packet(false);
      p.settings.captcha = "disabled";
      if (gate === "smtp") p.settings.emailDelivery = null;
      if (gate === "recipients")
        p.settings.recipientRestrictionsReviewed = null;
      if (gate === "inbox") p.settings.controlledInbox = null;
      if (gate === "redirect") {
        p.settings.confirmationRedirect = null;
        p.settings.confirmationRedirectApproved = null;
      }
      const f = vi.fn<typeof fetch>();
      await expect(
        runHttpStage(
          p,
          "public-signup",
          approval(p, "public-signup"),
          BUNDLE,
          CIPHER,
          creds,
          dependencies(f),
        ),
      ).rejects.toThrow();
      expect(f).not.toHaveBeenCalled();
    },
  );
  it("accepts an empty initial vault but rejects unexpected stored credentials", () => {
    const p = packet(false);
    expect(validatePacket(p).vault.sessions).toEqual({});
    expect(() => validatePacket({ ...p, adminKey: "unit-secret" })).toThrow();
    expect(() =>
      validatePacket({ ...p, vault: { ...p.vault, apiKey: "unit-secret" } }),
    ).toThrow();
  });
  it("uses a fixed CurrentUser DPAPI pipeline without plaintext file commands", () => {
    const driver = readFileSync("scripts/ghumne-auth-api.mjs", "utf8");
    const protect = driver.match(
      /const PROTECT_SCRIPT = String\.raw`([\s\S]*?)`;/,
    )![1]!;
    expect(protect).toContain("DataProtectionScope]::CurrentUser");
    expect(protect).toContain("[Console]::In.ReadToEnd()");
    expect(protect).toContain("ghumne-enyfguwoqhcprqeuhain-authapi-v1");
    expect(protect).not.toMatch(
      /WriteAllText|Out-File|Set-Content|Invoke-WebRequest/,
    );
  });
  it("keeps the PowerShell 5.1 launcher private and avoids unsupported pipe encoding setters", () => {
    const ps = readFileSync("scripts/Invoke-GhumneAuthApi.ps1", "utf8");
    expect(ps).not.toMatch(/\$info\.StandardInputEncoding\s*=/);
    expect(ps).toContain("Read-Host $Prompt -AsSecureString");
    expect(ps).toContain("DataProtectionScope]::CurrentUser");
    expect(ps).not.toMatch(
      /Set-ExecutionPolicy|ExecutionPolicy\s+Bypass|PGPASSWORD|SUPABASE_SERVICE_ROLE_KEY/,
    );
  });
  it("initializes unique namespaces/IDs/passwords locally without assuming pending settings", () => {
    const a = packet(false),
      b = packet(false);
    expect(a.manifest.runId).not.toBe(b.manifest.runId);
    expect(a.manifest.auditId).not.toBe(a.manifest.forbiddenAuditId);
    expect(new Set(Object.values(a.vault.passwords)).size).toBe(5);
    expect(PENDING_SETTINGS.authHooks).toBe("none");
    expect(PENDING_SETTINGS.emailDelivery).toBeNull();
    expect(PENDING_SETTINGS.captcha).toBe("disabled");
  });
  it.each([
    "target",
    "hash",
    "expired",
    "quiet",
    "stage",
    "unapproved",
    "settings",
    "snapshot",
    "replay",
  ])("rejects %s before fetch", async (kind) => {
    const p = packet(),
      a = approval(p, "api-security");
    if (kind === "target")
      (a as { projectRef: string }).projectRef = "other-project";
    if (kind === "hash") a.bundleSha256 = "d".repeat(64);
    if (kind === "expired") a.expiresAt = "2026-10-21T00:00:00Z";
    if (kind === "quiet")
      (a as { quietWindowConfirmed: boolean }).quietWindowConfirmed = false;
    if (kind === "stage") a.stage = "server-accounts";
    if (kind === "unapproved") a.authorizedHostedWrite = false;
    if (kind === "settings") p.settings.captcha = null;
    if (kind === "snapshot") p.manifest.snapshot = null;
    if (kind === "replay") p.manifest.stages["api-security"] = "passed";
    const f = vi.fn<typeof fetch>();
    await expect(
      runHttpStage(
        p,
        "api-security",
        a,
        BUNDLE,
        CIPHER,
        creds,
        dependencies(f),
      ),
    ).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
  });
  it("rejects missing/incorrectly scoped lifecycle credentials before any ordinary write", async () => {
    const p = packet(),
      f = vi.fn<typeof fetch>();
    await expect(
      runHttpStage(
        p,
        "api-security",
        approval(p, "api-security"),
        BUNDLE,
        CIPHER,
        { publicKey: creds.publicKey },
        dependencies(f),
      ),
    ).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
    const q = packet();
    await expect(
      runHttpStage(
        q,
        "api-security",
        approval(q, "api-security"),
        BUNDLE,
        CIPHER,
        { ...creds, publicKey: creds.adminKey },
        dependencies(f),
      ),
    ).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
  });
  it("rejects duplicate UUIDs, preexisting accounts, duplicate addresses and injection", () => {
    const p = packet();
    p.manifest.actors.T2.id = p.manifest.actors.T1.id;
    expect(() => validateManifest(p.manifest)).toThrow();
    const q = packet();
    q.manifest.actors.T1.createdAt = "2026-10-21T00:00:00Z";
    expect(() => validateManifest(q.manifest)).toThrow();
    const r = packet();
    r.manifest.runId = "';delete from auth.users;--";
    expect(() =>
      renderSql("cleanup-roles", r.manifest, baseline, "0".repeat(32)),
    ).toThrow();
  });
  it("hard-blocks configuration DML, foreign targets, unowned filters and other API paths", () => {
    const p = packet();
    for (const method of ["POST", "PATCH", "DELETE"])
      expect(() =>
        assertRoute(
          "api-security",
          method,
          new URL("/rest/v1/marketplace_settings", BASE),
          p,
        ),
      ).toThrow();
    expect(() =>
      assertRoute(
        "api-security",
        "GET",
        new URL("https://other-project.supabase.co/rest/v1/profiles"),
        p,
      ),
    ).toThrow();
    expect(() =>
      assertRoute(
        "api-security",
        "GET",
        new URL(
          "/rest/v1/profiles?id=eq.1d001003-0000-4000-8000-999999999999",
          BASE,
        ),
        p,
      ),
    ).toThrow();
    expect(() =>
      assertRoute(
        "cleanup-auth",
        "DELETE",
        new URL(
          "/auth/v1/admin/users/1d001003-0000-4000-8000-999999999999",
          BASE,
        ),
        p,
      ),
    ).toThrow();
    expect(() =>
      assertRoute(
        "api-security",
        "POST",
        new URL("/rest/v1/rpc/write_audit", BASE),
        p,
      ),
    ).toThrow();
  });
  it("records intent before sending and stops without retry or leaked errors", async () => {
    const p = packet(false),
      a = approval(p, "public-signup"),
      events: string[] = [];
    const fetcher = vi.fn<typeof fetch>(async (input) => {
      if (new URL(input.toString()).pathname.endsWith("settings"))
        return Response.json({
          disable_signup: false,
          mailer_autoconfirm: false,
          external: { email: true },
        });
      events.push("send");
      throw Error("PASSWORD_AND_TOKEN_MUST_NOT_LEAK");
    });
    const d = dependencies(fetcher);
    d.checkpoint = vi.fn(async () => {
      if (p.manifest.cases["signup.T1"] === "started") events.push("intent");
    });
    await expect(
      runHttpStage(p, "public-signup", a, BUNDLE, CIPHER, creds, d),
    ).rejects.toThrow("stage_stopped_no_automatic_retry");
    expect(events.indexOf("intent")).toBeLessThan(events.indexOf("send"));
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(p.manifest.cases["signup.T1"]).toBe("failed");
    expect(p.manifest.snapshot).toBeNull();
    const report = JSON.stringify(safeReport("public-signup", p.manifest));
    expect(report).not.toContain("PASSWORD");
    expect(report).not.toContain(p.vault.passwords.T1);
  });
});

describe("native cleanup SQL", () => {
  it("keeps returned role/audit rows scoped while checking globally for unknown references", async () => {
    const p = packet(),
      sql = renderSql("snapshot", p.manifest, baseline, "0".repeat(32));
    expect(sql).toContain(
      "from public.user_roles r where r.user_id=any(array[",
    );
    expect(sql).toContain(
      `from public.audit_logs a where a.id='${p.manifest.auditId}'::uuid and a.actor_id='${p.manifest.actors.A.id}'::uuid`,
    );
    expect(sql).toContain("or a.reason is distinct from");
    const empty = renderSql(
      "snapshot",
      packet(false).manifest,
      baseline,
      "0".repeat(32),
    );
    expect(empty).toContain("a.actor_id=null::uuid");
    expect(empty).not.toContain("''::text::uuid");
    await parse(empty);
    await parsePlPgSQL(empty);
  });
  it("prepares bounded cleanup for a known partial signup without inventing the other accounts", async () => {
    const p = packet(false);
    p.manifest.actors.T1 = { ...packet().manifest.actors.T1, confirmed: false };
    p.manifest.snapshot!.knownIds = [p.manifest.actors.T1.id!];
    p.manifest.stages["public-signup"] = "failed";
    const a = {
      ...approval(p, "cleanup-auth"),
      stage: "cleanup-application",
      recoveryAfterFailure: true,
      maxWriteRequests: 0,
    };
    expect(() =>
      authorize(
        p.manifest,
        p.settings,
        "cleanup-application",
        a,
        BUNDLE,
        CIPHER,
        NOW,
      ),
    ).not.toThrow();
    const sql = renderSql(
      "cleanup-application",
      p.manifest,
      baseline,
      "0".repeat(32),
    );
    await parse(sql);
    await parsePlPgSQL(sql);
    expect(sql).toContain(
      "if n<>1 then raise exception 'STOP: traveler delete count'",
    );
    expect(sql).not.toContain("delete from public.audit_logs");
    expect(sql).not.toContain(packet().manifest.actors.T2.id!);
    importSnapshot(
      p,
      snapshotText(p, "after-remove"),
      "",
      0,
      "after-remove",
      NOW,
    );
    expect(p.manifest.sqlState.applicationRemoved).toBe(true);
  });
  it("reviews all33FKs including noncascading managed objects", () => {
    expect(baseline.foreignKeys).toHaveLength(33);
    const userRefs = baseline.foreignKeys.filter(
      (x: { target_schema: string; target_table: string }) =>
        x.target_schema === "auth" && x.target_table === "users",
    );
    expect(
      userRefs.some((x: { definition: string }) =>
        x.definition.includes("RESTRICT"),
      ),
    ).toBe(true);
    expect(
      userRefs.some(
        (x: { source_table: string; definition: string }) =>
          x.source_table === "scim_users" && x.definition.includes("SET NULL"),
      ),
    ).toBe(true);
    expect(
      userRefs.some((x: { source_table: string }) =>
        ["flow_state", "audit_log_entries", "refresh_tokens"].includes(
          x.source_table,
        ),
      ),
    ).toBe(false);
    expect(expectedCatalog(baseline)).toHaveProperty("privateRelationCount", 0);
  });
  it.each([
    "snapshot",
    "provision-roles",
    "cleanup-roles",
    "cleanup-application",
  ] as const)(
    "parses %s and restricts DML to guarded application fixtures",
    async (stage) => {
      const p = packet(),
        sql = renderSql(stage, p.manifest, baseline, "0".repeat(32));
      const ast = await parse(sql);
      await parsePlPgSQL(sql);
      expect(sql).not.toMatch(
        /create (role|extension|function|table)|alter (table|role|policy)|truncate|disable row/i,
      );
      if (stage === "snapshot") {
        expect(ast.stmts![0]!.stmt).toMatchObject({
          TransactionStmt: {
            kind: "TRANS_STMT_BEGIN",
            options: [{ DefElem: { defname: "transaction_read_only" } }],
          },
        });
        expect(sql.trimEnd().endsWith("rollback;")).toBe(true);
        expect(sql).not.toMatch(/\b(insert into|delete from|update public)\b/i);
      } else {
        expect(sql).toContain("transaction_timeout='90s'");
        expect(sql).toContain("lock_timeout='5s'");
        expect(sql).toContain("statement_timeout='60s'");
        expect(sql).toContain("ghumne.auth_api_approval");
        expect(sql).toContain("other client activity");
        expect(sql).toContain("ownership/reference/features guard");
        expect(sql).not.toMatch(
          /(?:insert into|delete from|update)\s+(?:auth\.|public\.(?:marketplace_settings|retention_policies)|supabase_migrations\.)/i,
        );
        expect(sql.trimEnd().endsWith("commit;")).toBe(true);
      }
    },
  );
  it("deletes exact audit, then traveler roles, then profiles; never Auth or system logs", () => {
    const sql = renderSql(
      "cleanup-application",
      packet().manifest,
      baseline,
      "1".repeat(32),
    );
    expect(sql.indexOf("delete from public.audit_logs")).toBeLessThan(
      sql.indexOf("delete from public.user_roles"),
    );
    expect(sql.indexOf("delete from public.user_roles")).toBeLessThan(
      sql.indexOf("delete from public.profiles"),
    );
    expect(sql).toContain("if n<>1");
    expect(sql).toContain("if n<>5");
    expect(sql).not.toMatch(/delete from auth|setval\(|restart/i);
  });
});

function snapshotText(p: Packet, phase: SnapshotPhase = "current") {
  const removed = phase === "after-remove" || phase === "after-auth-delete",
    final = phase === "after-auth-delete";
  const state =
    phase === "after-revoke"
      ? "revoked"
      : removed
        ? "removed"
        : p.manifest.sqlState.provisioned
          ? "provisioned"
          : "traveler";
  const s = {
    runId: p.manifest.runId,
    phase,
    capturedAt: new Date(NOW).toISOString(),
    contextOk: true,
    readOnly: true,
    catalogMatches: true,
    ledgerMatches: true,
    ownershipOk: true,
    referencesOk: true,
    featuresOk: true,
    storageEmpty: true,
    outsideAuthRecords: false,
    users: final
      ? []
      : ACTORS.flatMap((a) =>
          p.manifest.actors[a].id
            ? [
                {
                  label: a,
                  ...{
                    id: p.manifest.actors[a].id,
                    createdAt: p.manifest.actors[a].createdAt,
                    emailSha256: p.manifest.actors[a].emailSha256,
                    confirmed: true,
                    profileCreatedAt: removed
                      ? null
                      : p.manifest.actors[a].profileCreatedAt,
                    profileAllowed: true,
                  },
                },
              ]
            : [],
        ),
    roles: expectedRoles(p.manifest, state),
    audit:
      state === "provisioned" || state === "revoked"
        ? [
            {
              id: p.manifest.auditId,
              actor_id: p.manifest.actors.A.id,
              target_id: p.manifest.actors.T1.id,
              target_table: "profiles",
              action: "ghumne_auth_api_validation",
              agency_id: null,
              reason: p.manifest.runId,
              metadata: { test_run: p.manifest.runId },
            },
          ]
        : [],
    footprint: {
      identities: final
        ? 0
        : ACTORS.filter((a) => p.manifest.actors[a].id).length,
      sessions: 0,
      refreshTokens: 0,
      sessionlessRefresh: 0,
      oneTimeTokens: 0,
      flowStates: 0,
    },
  };
  return `Client User|postgres.${PROJECT}\nHost|aws-0-ap-northeast-1.pooler.supabase.com\nSSL Connection|true\nSSL Protocol|TLSv1.3\n${JSON.stringify(s)}\nROLLBACK\n`;
}

function cleanupPacket() {
  const p = packet();
  p.manifest.sqlState.rolesRevoked = true;
  p.manifest.sqlState.applicationRemoved = true;
  p.manifest.stages["cleanup-roles"] = "passed";
  p.manifest.stages["cleanup-application"] = "passed";
  p.manifest.snapshot!.roleState = "removed";
  return p;
}
function cleanupUser(p: Packet, id: string) {
  const actor = ACTORS.find((a) => p.manifest.actors[a].id === id)!;
  return {
    id,
    email: p.vault.emails[actor],
    created_at: p.manifest.actors[actor].createdAt,
    user_metadata: { test_run: p.manifest.runId, fixture_label: actor },
  };
}
describe("cleanup identity and partial-failure boundaries (offline only)", () => {
  it("exports exact tuple/UUID inventory without secrets or broad selectors", () => {
    const p = packet(),
      i = cleanupInventory(p.manifest),
      report = JSON.stringify(i);
    expect(i.authHardDeletes).toEqual(
      ACTORS.map((a) => p.manifest.actors[a].id),
    );
    expect(i.privilegedRoleDeletes).toHaveLength(3);
    expect(i.applicationAuditDeletes).toHaveLength(1);
    expect(i.travelerRoleDeletes).toHaveLength(5);
    expect(i.executionAuthorized).toBe(false);
    for (const a of ACTORS) {
      expect(report).not.toContain(p.vault.emails[a]);
      expect(report).not.toContain(p.vault.passwords[a]);
    }
    expect(cleanupInventory(packet(false).manifest).authHardDeletes).toEqual(
      [],
    );
  });
  it.each(["id", "email", "created_at", "test_run", "fixture_label"])(
    "refuses a mismatching %s before DELETE",
    async (field) => {
      const p = cleanupPacket();
      const f = vi.fn<typeof fetch>(async (input) => {
        const u = cleanupUser(
          p,
          new URL(input.toString()).pathname.split("/").at(-1)!,
        );
        if (field === "id") u.id = "1d001003-0000-4000-8000-999999999999";
        if (field === "email") u.email = "unrelated@controlled.example.org";
        if (field === "created_at") u.created_at = "2026-10-21T00:01:00Z";
        if (field === "test_run") u.user_metadata.test_run = "another-run";
        if (field === "fixture_label") u.user_metadata.fixture_label = "T2";
        return Response.json(u);
      });
      await expect(
        runHttpStage(
          p,
          "cleanup-auth",
          approval(p, "cleanup-auth"),
          BUNDLE,
          CIPHER,
          creds,
          dependencies(f),
        ),
      ).rejects.toThrow();
      expect(f).toHaveBeenCalledTimes(1);
      expect(f.mock.calls[0]![1]?.method).toBe("GET");
      expect(p.manifest.sqlState.authRemoved).toBe(false);
    },
  );
  it.each(["timeout", "malformed", "wrong-ack", "server-error"])(
    "stops after a partial %s without deleting subsequent users or retrying",
    async (failure) => {
      const p = cleanupPacket(),
        deleted: string[] = [];
      const f = vi.fn<typeof fetch>(async (input, init) => {
        const id = new URL(input.toString()).pathname.split("/").at(-1)!;
        if (init?.method === "GET") return Response.json(cleanupUser(p, id));
        deleted.push(id);
        if (deleted.length === 1) return Response.json({ id });
        if (failure === "timeout")
          throw new DOMException("UNIT-SECRET-MUST-NOT-LEAK", "TimeoutError");
        if (failure === "malformed")
          return new Response("not-json", { status: 200 });
        if (failure === "wrong-ack")
          return Response.json({ id: p.manifest.actors.G1.id });
        return Response.json({ code: "unexpected_failure" }, { status: 500 });
      });
      const d = dependencies(f);
      await expect(
        runHttpStage(
          p,
          "cleanup-auth",
          approval(p, "cleanup-auth"),
          BUNDLE,
          CIPHER,
          creds,
          d,
        ),
      ).rejects.toThrow();
      expect(deleted).toEqual([
        p.manifest.actors.T1.id,
        p.manifest.actors.T2.id,
      ]);
      expect(p.manifest.cases["delete.T1"]).toBe("passed");
      expect(p.manifest.cases["delete.T2"]).toBe("failed");
      expect(p.manifest.stages["cleanup-auth"]).toBe("failed");
      expect(p.manifest.snapshot).toBeNull();
      expect(p.manifest.sqlState.authRemoved).toBe(false);
      expect(JSON.stringify(d.report.mock.calls)).not.toContain("UNIT-SECRET");
      await expect(
        runHttpStage(
          p,
          "cleanup-auth",
          approval(p, "cleanup-auth"),
          BUNDLE,
          CIPHER,
          creds,
          d,
        ),
      ).rejects.toThrow("stage_already_attempted");
      expect(deleted).toHaveLength(2);
    },
  );
  it("rechecks every account and deletes only the exact five approved UUIDs", async () => {
    const p = cleanupPacket(),
      requests: { id: string; method: string }[] = [];
    const f = vi.fn<typeof fetch>(async (input, init) => {
      const id = new URL(input.toString()).pathname.split("/").at(-1)!;
      requests.push({ id, method: init!.method! });
      return Response.json(
        init?.method === "GET"
          ? { user: cleanupUser(p, id) }
          : { user: { id } },
      );
    });
    await runHttpStage(
      p,
      "cleanup-auth",
      approval(p, "cleanup-auth"),
      BUNDLE,
      CIPHER,
      creds,
      dependencies(f),
    );
    expect(requests).toEqual(
      ACTORS.flatMap((a) => [
        { id: p.manifest.actors[a].id!, method: "GET" },
        { id: p.manifest.actors[a].id!, method: "DELETE" },
      ]),
    );
    expect(p.manifest.stages["cleanup-auth"]).toBe("passed");
    expect(p.manifest.sqlState.authRemoved).toBe(false); // Final independent native proof is mandatory.
  });
  it("checks expiry again between ownership proof and deletion", async () => {
    const p = cleanupPacket(),
      a = approval(p, "cleanup-auth");
    const f = vi.fn<typeof fetch>(async () =>
      Response.json(cleanupUser(p, p.manifest.actors.T1.id!)),
    );
    const d = dependencies(f);
    d.now = () => (f.mock.calls.length ? Date.parse(a.expiresAt) : NOW);
    await expect(
      runHttpStage(p, "cleanup-auth", a, BUNDLE, CIPHER, creds, d),
    ).rejects.toThrow();
    expect(f).toHaveBeenCalledTimes(1);
    expect(f.mock.calls[0]![1]?.method).toBe("GET");
  });
  it("rejects a preexisting replacement UUID without contacting Auth", async () => {
    const p = cleanupPacket();
    p.manifest.actors.T1.createdAt = "2026-10-21T00:00:00Z";
    const f = vi.fn<typeof fetch>();
    await expect(
      runHttpStage(
        p,
        "cleanup-auth",
        approval(p, "cleanup-auth"),
        BUNDLE,
        CIPHER,
        creds,
        dependencies(f),
      ),
    ).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
  });
});
describe("independent native snapshots", () => {
  it("requires explicit read-only, TLS/target proof, unchanged catalogs and complete ownership", () => {
    for (const mutation of [
      (s: string) => s.replace("TLSv1.3", "none"),
      (s: string) =>
        s.replace('"catalogMatches":true', '"catalogMatches":false'),
      (s: string) =>
        s.replace('"outsideAuthRecords":false', '"outsideAuthRecords":true'),
      (s: string) => s.replace('"flowStates":0', '"flowStates":1'),
      (s: string) => s.replace("ROLLBACK", "COMMIT"),
    ]) {
      const p = packet();
      expect(() =>
        importSnapshot(p, mutation(snapshotText(p)), "", 0, "current", NOW),
      ).toThrow();
    }
  });
  it("records cleanup stages only from expected independently verified post-state", () => {
    const p = packet();
    importSnapshot(
      p,
      snapshotText(p, "after-revoke"),
      "",
      0,
      "after-revoke",
      NOW,
    );
    expect(p.manifest.sqlState.rolesRevoked).toBe(true);
    importSnapshot(
      p,
      snapshotText(p, "after-remove"),
      "",
      0,
      "after-remove",
      NOW,
    );
    expect(p.manifest.sqlState.applicationRemoved).toBe(true);
    p.manifest.stages["cleanup-auth"] = "passed";
    importSnapshot(
      p,
      snapshotText(p, "after-auth-delete"),
      "",
      0,
      "after-auth-delete",
      NOW,
    );
    expect(p.manifest.sqlState.authRemoved).toBe(true);
    expect(Object.values(p.vault.passwords).every((x) => x === "")).toBe(true);
  });
});

function mockServer(p: Packet, { hiddenWrite = false } = {}) {
  const profiles = new Map(
    ACTORS.map((a) => [
      p.manifest.actors[a].id!,
      {
        id: p.manifest.actors[a].id!,
        display_name: "",
        avatar_url: null as string | null,
        created_at: "2026-10-22T00:01:00Z",
        updated_at: "2026-10-22T00:01:00Z",
      },
    ]),
  );
  const issued = new Map<string, Actor>();
  let seq = 0;
  const requests: { method: string; path: string; headers: Headers }[] = [];
  const user = (a: Actor) => ({
    id: p.manifest.actors[a].id,
    email: p.vault.emails[a],
    created_at: p.manifest.actors[a].createdAt,
    user_metadata: { test_run: p.manifest.runId, fixture_label: a },
  });
  const issue = (a: Actor) => {
    const header = Buffer.from('{"alg":"UNIT-TEST-ONLY"}').toString(
      "base64url",
    );
    const payload = Buffer.from(
      JSON.stringify({
        iss: BASE + "/auth/v1",
        aud: "authenticated",
        role: "authenticated",
        sub: p.manifest.actors[a].id,
        exp: NOW / 1000 + 600,
        session_id: `1d001004-0000-4000-8000-${String(++seq).padStart(12, "0")}`,
      }),
    ).toString("base64url");
    const access_token = `${header}.${payload}.${Buffer.from("unit-signature-" + seq).toString("base64url")}`,
      refresh_token = "unit-refresh-" + seq;
    issued.set(access_token, a);
    issued.set(refresh_token, a);
    return { access_token, refresh_token };
  };
  const fetcher = vi.fn<typeof fetch>(async (input, init) => {
    const url = new URL(input.toString()),
      method = init?.method ?? "GET",
      headers = new Headers(init?.headers);
    requests.push({ method, path: url.pathname, headers });
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    if (url.pathname.endsWith("/settings"))
      return Response.json({
        disable_signup: false,
        mailer_autoconfirm: false,
        external: { email: true },
      });
    if (url.pathname.includes("/admin/users/")) {
      if (method === "DELETE")
        return Response.json({ code: "unexpected_failure" }, { status: 500 });
      return Response.json(user("T2"));
    }
    if (url.pathname.endsWith("/token")) {
      if (url.searchParams.get("grant_type") === "password") {
        const actor = ACTORS.find((a) => p.vault.emails[a] === body.email)!;
        return body.password === p.vault.passwords[actor]
          ? Response.json(issue(actor))
          : Response.json({ code: "invalid_credentials" }, { status: 400 });
      }
      const actor = issued.get(body.refresh_token);
      return actor
        ? Response.json(issue(actor))
        : Response.json({ code: "refresh_token_not_found" }, { status: 400 });
    }
    const token = headers.get("Authorization")?.slice(7),
      actor = token ? issued.get(token) : undefined;
    if (url.pathname.endsWith("/logout")) {
      for (const key of [...issued.keys()])
        if (
          key.startsWith("unit-refresh-") &&
          (url.search.includes("global")
            ? issued.get(key) === actor
            : key === p.vault.sessions.T2?.refresh_token)
        )
          issued.delete(key);
      return new Response(null, { status: 204 });
    }
    if (url.pathname === "/auth/v1/user")
      return actor
        ? Response.json(user(actor))
        : Response.json({ code: "bad_jwt" }, { status: 401 });
    const schema =
      headers.get("Accept-Profile") ?? headers.get("Content-Profile");
    if (schema !== "public")
      return Response.json({ code: "PGRST106" }, { status: 406 });
    if (url.pathname.includes("/rpc/"))
      return Response.json({ code: "PGRST202" }, { status: 404 });
    if (token && !actor)
      return Response.json({ code: "PGRST301" }, { status: 401 });
    if (!actor) return Response.json({ code: "42501" }, { status: 401 });
    const table = url.pathname.slice(9),
      id = p.manifest.actors[actor].id!;
    if (method !== "GET") {
      if (
        table === "profiles" &&
        method === "PATCH" &&
        Object.keys(body).every((k) =>
          ["display_name", "avatar_url"].includes(k),
        )
      ) {
        const target = url.searchParams.get("id")!.slice(3),
          row = profiles.get(target)!;
        if (target !== id) {
          if (hiddenWrite) row.display_name = "UNAUTHORIZED";
          return Response.json([]);
        }
        Object.assign(row, body, { updated_at: "2026-10-22T00:02:00Z" });
        return Response.json([row]);
      }
      return Response.json({ code: "42501" }, { status: 403 });
    }
    if (table === "profiles") {
      const filter = url.searchParams.get("id")!,
        targets = filter.startsWith("eq.")
          ? [filter.slice(3)]
          : filter.slice(4, -1).split(",");
      return Response.json(
        targets
          .filter((x) => actor === "A" || x === id)
          .map((x) => profiles.get(x)),
      );
    }
    if (table === "user_roles")
      return Response.json(
        expectedRoles(p.manifest, "provisioned").filter(
          (x) => actor === "A" || x.user_id === id,
        ),
      );
    if (table === "audit_logs")
      return Response.json(actor === "A" ? [{ id: p.manifest.auditId }] : []);
    if (table === "marketplace_settings")
      return Response.json(
        actor === "A"
          ? [
              {
                singleton: true,
                package_reconfirmation_days: 30,
                inquiries_enabled: false,
              },
            ]
          : [],
      );
    if (table === "retention_policies")
      return Response.json(
        actor === "A"
          ? Array.from({ length: 8 }, (_, i) => ({
              data_category: "category" + i,
            }))
          : [],
      );
    throw Error("Unexpected mock path");
  });
  return { fetcher, requests };
}
describe("offline protocol simulation (not database security proof)", () => {
  it("bounds the protocol at100 writes and stops on inconclusive deletion cause", async () => {
    const p = packet(),
      server = mockServer(p),
      d = dependencies(server.fetcher);
    await expect(
      runHttpStage(
        p,
        "api-security",
        approval(p, "api-security"),
        BUNDLE,
        CIPHER,
        creds,
        d,
      ),
    ).rejects.toThrow("stage_stopped_no_automatic_retry");
    expect(server.requests.filter((x) => x.method !== "GET")).toHaveLength(100);
    expect(
      server.requests
        .filter((x) => x.path.startsWith("/auth/v1/admin/"))
        .every(
          (x) =>
            x.headers.get("apikey") === creds.adminKey &&
            !x.headers.has("Authorization"),
        ),
    ).toBe(true);
    expect(
      server.requests
        .filter((x) => x.path.startsWith("/rest/"))
        .every((x) => x.headers.get("apikey") === creds.publicKey),
    ).toBe(true);
    expect(p.manifest.deletionCausePending).toBe(true);
    expect(p.manifest.stages["api-security"]).toBe("failed");
    expect(p.manifest.cases["delete.fk-cause"]).toBe("failed");
    expect(server.requests.at(-2)?.method).toBe("DELETE");
    expect(server.requests.at(-1)?.method).toBe("GET");
    expect(p.manifest.snapshot).toBeNull();
    expect(JSON.stringify(d.report.mock.calls)).not.toContain("sb_secret");
    expect(JSON.stringify(d.report.mock.calls)).not.toContain(
      p.vault.passwords.T1,
    );
  });
  it("detects a hidden cross-user mutation even if PATCH claims zero affected rows", async () => {
    const p = packet(),
      s = mockServer(p, { hiddenWrite: true });
    await expect(
      runHttpStage(
        p,
        "api-security",
        approval(p, "api-security"),
        BUNDLE,
        CIPHER,
        creds,
        dependencies(s.fetcher),
      ),
    ).rejects.toThrow();
    expect(p.manifest.cases["T1.foreign-after"]).toBe("failed");
    expect(s.requests.filter((x) => x.method === "PATCH")).toHaveLength(3);
  });
  it("default CLI is offline and outputs no credentials", () => {
    const result = JSON.parse(
      execFileSync(process.execPath, ["scripts/ghumne-auth-api.mjs", "plan"], {
        encoding: "utf8",
      }),
    );
    expect(result.mode).toBe("offline-only");
    expect(result.hostedRequests).toBe(0);
    expect(result.pendingSettings.captcha).toBe("disabled");
    expect(result.bundleSha256).toMatch(/^[a-f0-9]{64}$/);
  });
});
