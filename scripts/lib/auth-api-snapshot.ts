import { z } from "zod";
import {
  ACTORS,
  PROJECT,
  canonical,
  ensure,
  fresh,
  sha256,
  type Manifest,
  type Packet,
} from "./auth-api-contract.ts";
import { SNAPSHOT_PHASES, type SnapshotPhase } from "./auth-api-sql.ts";

const snapshotSchema = z
  .object({
    runId: z.string(),
    phase: z.enum(SNAPSHOT_PHASES),
    capturedAt: z.string(),
    contextOk: z.literal(true),
    readOnly: z.literal(true),
    catalogMatches: z.literal(true),
    ledgerMatches: z.literal(true),
    ownershipOk: z.literal(true),
    referencesOk: z.literal(true),
    featuresOk: z.literal(true),
    storageEmpty: z.literal(true),
    outsideAuthRecords: z.literal(false),
    users: z.array(
      z.object({
        label: z.enum(ACTORS),
        id: z.uuid(),
        createdAt: z.string(),
        emailSha256: z.string(),
        confirmed: z.boolean(),
        profileCreatedAt: z.string().nullable(),
        profileAllowed: z.literal(true),
      }),
    ),
    roles: z.array(
      z.object({
        user_id: z.uuid(),
        role: z.enum(["traveler", "agency", "admin"]),
        granted_by: z.null(),
      }),
    ),
    audit: z.array(
      z.object({
        id: z.uuid(),
        actor_id: z.uuid(),
        target_id: z.uuid(),
        target_table: z.literal("profiles"),
        action: z.literal("ghumne_auth_api_validation"),
        agency_id: z.null(),
        reason: z.string(),
        metadata: z.object({ test_run: z.string() }).strict(),
      }),
    ),
    footprint: z.object({
      identities: z.number().int().min(0),
      sessions: z.number().int().min(0),
      refreshTokens: z.number().int().min(0),
      sessionlessRefresh: z.literal(0),
      oneTimeTokens: z.number().int().min(0),
      flowStates: z.literal(0),
    }),
  })
  .strict();

export function expectedRoles(
  m: Manifest,
  state: "traveler" | "provisioned" | "revoked" | "removed",
) {
  if (state === "removed") return [];
  return ACTORS.flatMap((actor) =>
    m.actors[actor].id
      ? [
          { user_id: m.actors[actor].id!, role: "traveler", granted_by: null },
          ...(state === "provisioned" &&
          (actor === "A" || actor.startsWith("G"))
            ? [
                {
                  user_id: m.actors[actor].id!,
                  role: actor === "A" ? "admin" : "agency",
                  granted_by: null,
                },
              ]
            : []),
        ]
      : [],
  ).sort(
    (a, b) =>
      a.user_id.localeCompare(b.user_id) || a.role.localeCompare(b.role),
  );
}

export function importSnapshot(
  packet: Packet,
  nativeOutput: string,
  nativeErrors: string,
  exitCode: number,
  phase: SnapshotPhase,
  now = Date.now(),
) {
  ensure(exitCode === 0 && !nativeErrors.trim(), "native_snapshot_errors");
  ensure(
    nativeOutput.includes(`Client User|postgres.${PROJECT}`) &&
      nativeOutput.includes("Host|aws-0-ap-northeast-1.pooler.supabase.com") &&
      nativeOutput.includes("SSL Connection|true") &&
      /SSL Protocol\|TLSv1\.[23]/.test(nativeOutput),
    "native_connection_proof_missing",
  );
  const lines = nativeOutput.replace(/^\uFEFF/, "").split(/\r?\n/);
  ensure(
    lines.filter((x) => x === "ROLLBACK").length === 1 &&
      !lines.includes("COMMIT"),
    "snapshot_transaction_receipt_missing",
  );
  const jsons = lines.filter((x) => x.startsWith("{"));
  ensure(jsons.length === 1, "snapshot_result_count_invalid");
  let input: unknown;
  try {
    input = JSON.parse(jsons[0]!);
  } catch {
    ensure(false, "snapshot_json_invalid");
  }
  const parsed = snapshotSchema.safeParse(input);
  ensure(parsed.success, "snapshot_guard_failed");
  const s = parsed.data,
    m = packet.manifest;
  ensure(
    s.phase === phase && s.runId === m.runId && fresh(s.capturedAt, now),
    "snapshot_scope_or_freshness_failed",
  );
  const expectedIds = ACTORS.flatMap((a) =>
    m.actors[a].id ? [m.actors[a].id!] : [],
  ).sort();
  const final = phase === "after-auth-delete";
  ensure(
    canonical(s.users.map((u) => u.id).sort()) ===
      canonical(final ? [] : expectedIds),
    "snapshot_user_set_invalid",
  );
  ensure(
    s.footprint.identities === (final ? 0 : expectedIds.length),
    "email_identity_count_unexpected",
  );
  const nextState =
    phase === "after-provision"
      ? "provisioned"
      : phase === "after-revoke"
        ? "revoked"
        : phase === "after-remove" || final
          ? "removed"
          : m.sqlState.applicationRemoved
            ? "removed"
            : m.sqlState.rolesRevoked
              ? "revoked"
              : m.sqlState.provisioned
                ? "provisioned"
                : "traveler";
  ensure(
    canonical(s.roles) === canonical(expectedRoles(m, nextState)),
    "snapshot_role_set_invalid",
  );
  const expectsAudit = nextState === "provisioned" || nextState === "revoked";
  const audit = expectsAudit
    ? [
        {
          id: m.auditId,
          actor_id: m.actors.A.id,
          target_id: m.actors.T1.id,
          target_table: "profiles",
          action: "ghumne_auth_api_validation",
          agency_id: null,
          reason: m.runId,
          metadata: { test_run: m.runId },
        },
      ]
    : [];
  ensure(canonical(s.audit) === canonical(audit), "snapshot_audit_set_invalid");
  for (const u of s.users) {
    const p = m.actors[u.label];
    ensure(
      u.id === p.id &&
        u.emailSha256 === p.emailSha256 &&
        Date.parse(u.createdAt) === Date.parse(p.createdAt!),
      "snapshot_user_proof_mismatch",
    );
    ensure(
      (nextState === "removed") === (u.profileCreatedAt === null),
      "snapshot_profile_state_invalid",
    );
    if (p.profileCreatedAt && u.profileCreatedAt)
      ensure(
        Date.parse(p.profileCreatedAt) === Date.parse(u.profileCreatedAt),
        "immutable_profile_timestamp_changed",
      );
    p.profileCreatedAt ??= u.profileCreatedAt;
    p.confirmed = u.confirmed;
  }
  if (["after-provision", "after-revoke"].includes(phase))
    ensure(
      expectedIds.length === 5 && s.users.every((u) => u.confirmed),
      "confirmed_fixture_set_required",
    );
  if (phase === "after-provision") {
    ensure(!m.sqlState.provisioned, "provisioning_already_recorded");
    m.sqlState.provisioned = true;
    m.stages["provision-roles"] = "passed";
  }
  if (phase === "after-revoke") {
    ensure(
      m.sqlState.provisioned && !m.sqlState.rolesRevoked,
      "invalid_revoke_transition",
    );
    m.sqlState.rolesRevoked = true;
    m.stages["cleanup-roles"] = "passed";
  }
  if (phase === "after-remove") {
    ensure(
      (!m.sqlState.provisioned || m.sqlState.rolesRevoked) &&
        !m.sqlState.applicationRemoved,
      "invalid_remove_transition",
    );
    m.sqlState.applicationRemoved = true;
    m.stages["cleanup-application"] = "passed";
  }
  if (final) {
    ensure(
      m.sqlState.applicationRemoved &&
        m.stages["cleanup-auth"] === "passed" &&
        Object.values(s.footprint).every((x) => x === 0),
      "auth_cleanup_incomplete",
    );
    m.sqlState.authRemoved = true;
    packet.vault.sessions = {};
    for (const actor of ACTORS) {
      packet.vault.passwords[actor] = "";
      packet.vault.emails[actor] = "";
    }
  }
  m.snapshot = {
    capturedAt: s.capturedAt,
    digest: sha256(canonical(s)),
    knownIds: expectedIds,
    roleState: nextState,
  };
  return {
    phase,
    users: s.users.length,
    roles: s.roles.length,
    audit: s.audit.length,
    operationalCleanupComplete: final,
    managedLogErasureClaimed: false,
  };
}
