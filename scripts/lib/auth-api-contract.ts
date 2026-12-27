import { createHash, randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";

export const PROJECT = "enyfguwoqhcprqeuhain";
export const BASE = `https://${PROJECT}.supabase.co`;
export const ACTORS = ["T1", "T2", "G1", "G2", "A"] as const;
export type Actor = (typeof ACTORS)[number];
export const HTTP_STAGES = [
  "public-signup",
  "server-accounts",
  "api-security",
  "revocation-read",
  "cleanup-auth",
] as const;
export const SQL_STAGES = [
  "snapshot",
  "provision-roles",
  "cleanup-roles",
  "cleanup-application",
] as const;
export type HttpStage = (typeof HTTP_STAGES)[number];
export type SqlStage = (typeof SQL_STAGES)[number];
export type Stage = HttpStage | SqlStage;
export const RUN_PATTERN = /^ghumne-authapi-\d{8}T\d{6}Z-[a-f0-9]{16}$/;
export const HASH_PATTERN = /^[a-f0-9]{64}$/;
const hashSchema = z.string().regex(HASH_PATTERN);
const timestamp = z.iso.datetime({ offset: true });

export class HarnessStop extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
    this.name = "HarnessStop";
  }
}
export function ensure(value: unknown, code: string): asserts value {
  if (!value) throw new HarnessStop(code);
}
export function sha256(value: string | Uint8Array) {
  return createHash("sha256").update(value).digest("hex");
}
export function canonical(value: unknown): string {
  function ordered(v: unknown): unknown {
    if (Array.isArray(v)) return v.map(ordered);
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.entries(v)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, x]) => [k, ordered(x)]),
      );
    return v;
  }
  return JSON.stringify(ordered(value));
}

export const settingsSchema = z
  .object({
    authHooks: z.literal("none"),
    authHooksConfirmedOn: z.literal("2026-10-22"),
    emailDelivery: z.enum(["built-in", "custom"]).nullable(),
    recipientRestrictionsReviewed: z.boolean().nullable(),
    captcha: z.enum(["enabled", "disabled"]).nullable(),
    controlledInbox: z.boolean().nullable(),
    confirmationRedirect: z.url().nullable(),
    confirmationRedirectApproved: z.boolean().nullable(),
    emailConfirmationRequired: z.literal(true),
    cleanupScopeApproved: z.boolean(),
    retainedEffectsAccepted: z.boolean(),
  })
  .strict();
export type Settings = z.infer<typeof settingsSchema>;
export const PENDING_SETTINGS: Settings = {
  authHooks: "none",
  authHooksConfirmedOn: "2026-10-22",
  emailDelivery: null,
  recipientRestrictionsReviewed: null,
  captcha: "disabled", // Owner-confirmed dashboard finding; not changed by this harness.
  controlledInbox: null,
  confirmationRedirect: null,
  confirmationRedirectApproved: null,
  emailConfirmationRequired: true,
  cleanupScopeApproved: false,
  retainedEffectsAccepted: false,
};
const personSchema = z
  .object({
    id: z.uuid().nullable(),
    emailSha256: hashSchema,
    createdAt: timestamp.nullable(),
    profileCreatedAt: timestamp.nullable(),
    confirmed: z.boolean(),
  })
  .strict();
export const manifestSchema = z
  .object({
    version: z.literal(1),
    projectRef: z.literal(PROJECT),
    baseUrl: z.literal(BASE),
    runId: z.string().regex(RUN_PATTERN),
    initializedAt: timestamp,
    actors: z
      .object({
        T1: personSchema,
        T2: personSchema,
        G1: personSchema,
        G2: personSchema,
        A: personSchema,
      })
      .strict(),
    auditId: z.uuid(),
    forbiddenAuditId: z.uuid(),
    sessionIds: z.array(z.uuid()).max(20),
    deletionCausePending: z.boolean(),
    cases: z.record(
      z.string().regex(/^[A-Za-z0-9_.:-]{1,100}$/),
      z.enum(["started", "passed", "failed"]),
    ),
    stages: z.record(z.string(), z.enum(["started", "passed", "failed"])),
    sqlState: z
      .object({
        provisioned: z.boolean(),
        rolesRevoked: z.boolean(),
        applicationRemoved: z.boolean(),
        authRemoved: z.boolean(),
      })
      .strict(),
    snapshot: z
      .object({
        capturedAt: timestamp,
        digest: hashSchema,
        knownIds: z.array(z.uuid()),
        roleState: z.enum(["traveler", "provisioned", "revoked", "removed"]),
      })
      .strict()
      .nullable(),
  })
  .strict();
export type Manifest = z.infer<typeof manifestSchema>;
export type Session = { access_token: string; refresh_token: string };
export type Vault = {
  emails: Record<Actor, string>;
  passwords: Record<Actor, string>;
  sessions: Partial<Record<Actor | "T2other", Session>>;
};
export type Packet = { manifest: Manifest; settings: Settings; vault: Vault };

export const vaultSchema = z
  .object({
    emails: z
      .object({
        T1: z.string(),
        T2: z.string(),
        G1: z.string(),
        G2: z.string(),
        A: z.string(),
      })
      .strict(),
    passwords: z
      .object({
        T1: z.string(),
        T2: z.string(),
        G1: z.string(),
        G2: z.string(),
        A: z.string(),
      })
      .strict(),
    sessions: z.partialRecord(
      z.enum([...ACTORS, "T2other"]),
      z
        .object({ access_token: z.string(), refresh_token: z.string() })
        .strict(),
    ),
  })
  .strict();
export function validatePacket(value: unknown): Packet {
  const parsed = z
    .object({
      manifest: manifestSchema,
      settings: settingsSchema,
      vault: vaultSchema,
    })
    .strict()
    .safeParse(value);
  ensure(parsed.success, "private_packet_invalid");
  return { ...parsed.data, manifest: validateManifest(parsed.data.manifest) };
}

export const approvalSchema = z
  .object({
    projectRef: z.literal(PROJECT),
    runId: z.string().regex(RUN_PATTERN),
    stage: z.enum([...HTTP_STAGES, ...SQL_STAGES]),
    bundleSha256: hashSchema,
    packetSha256: hashSchema,
    authorizationReference: z.string().min(8).max(150),
    authorizedHostedWrite: z.boolean(),
    quietWindowConfirmed: z.literal(true),
    issuedAt: timestamp,
    expiresAt: timestamp,
    maxWriteRequests: z.number().int().min(0).max(200),
    recoveryAfterFailure: z.boolean(),
  })
  .strict();
export type Approval = z.infer<typeof approvalSchema>;

export function fresh(at: string, now: number, minutes = 15) {
  const age = now - Date.parse(at);
  return Number.isFinite(age) && age >= 0 && age <= minutes * 60_000;
}
export function validateManifest(input: unknown): Manifest {
  const parsed = manifestSchema.safeParse(input);
  ensure(parsed.success, "manifest_invalid");
  const m = parsed.data;
  const ids = ACTORS.flatMap((a) => (m.actors[a].id ? [m.actors[a].id!] : []));
  ensure(new Set(ids).size === ids.length, "duplicate_user_ids");
  ensure(
    new Set(ACTORS.map((a) => m.actors[a].emailSha256)).size === 5,
    "duplicate_addresses",
  );
  ensure(
    m.auditId !== m.forbiddenAuditId &&
      !ids.includes(m.auditId) &&
      !ids.includes(m.forbiddenAuditId),
    "fixture_id_collision",
  );
  for (const actor of ACTORS) {
    const p = m.actors[actor];
    ensure(!p.id || p.id === p.id.toLowerCase(), "uuid_not_canonical");
    ensure(
      (p.id === null) === (p.createdAt === null),
      "creation_proof_incomplete",
    );
    if (p.createdAt)
      ensure(
        Date.parse(p.createdAt) >= Date.parse(m.initializedAt),
        "creation_predates_run",
      );
  }
  return m;
}
export function initialize(
  settings: unknown,
  addresses: Record<Actor, string>,
  now = new Date(),
): Packet {
  const checked = settingsSchema.parse(settings);
  const emails = Object.fromEntries(
    ACTORS.map((a) => [a, z.email().parse(addresses[a]).toLowerCase()]),
  ) as Record<Actor, string>;
  ensure(new Set(Object.values(emails)).size === 5, "duplicate_addresses");
  const actors = Object.fromEntries(
    ACTORS.map((a) => [
      a,
      {
        id: null,
        createdAt: null,
        profileCreatedAt: null,
        confirmed: false,
        emailSha256: sha256(emails[a]),
      },
    ]),
  ) as Manifest["actors"];
  const manifest = validateManifest({
    version: 1,
    projectRef: PROJECT,
    baseUrl: BASE,
    runId: `ghumne-authapi-${now.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z-${randomBytes(8).toString("hex")}`,
    initializedAt: now.toISOString(),
    actors,
    auditId: randomUUID(),
    forbiddenAuditId: randomUUID(),
    sessionIds: [],
    deletionCausePending: false,
    cases: {},
    stages: {},
    sqlState: {
      provisioned: false,
      rolesRevoked: false,
      applicationRemoved: false,
      authRemoved: false,
    },
    snapshot: null,
  });
  return {
    manifest,
    settings: checked,
    vault: {
      emails,
      passwords: Object.fromEntries(
        ACTORS.map((a) => [a, `Gh!${randomBytes(30).toString("base64url")}`]),
      ) as Record<Actor, string>,
      sessions: {},
    },
  };
}
export function readySettings(settings: Settings) {
  ensure(
    settings.emailDelivery !== null &&
      settings.recipientRestrictionsReviewed === true,
    "email_delivery_pending",
  );
  ensure(
    settings.captcha === "disabled",
    "captcha_pending_or_requires_separate_workflow",
  );
  ensure(
    settings.controlledInbox === true &&
      settings.confirmationRedirectApproved === true &&
      settings.confirmationRedirect,
    "confirmation_path_pending",
  );
  const redirect = new URL(settings.confirmationRedirect);
  ensure(
    redirect.protocol === "https:" &&
      !redirect.username &&
      !redirect.password &&
      !redirect.hash,
    "redirect_not_reviewable",
  );
  ensure(
    settings.cleanupScopeApproved && settings.retainedEffectsAccepted,
    "cleanup_approval_pending",
  );
}
export function authorize(
  m: Manifest,
  settings: Settings,
  stage: Stage,
  approval: unknown,
  bundleHash: string,
  packetHash: string,
  now = Date.now(),
): Approval {
  validateManifest(m);
  const parsed = approvalSchema.safeParse(approval);
  ensure(parsed.success, "stage_approval_missing_or_invalid");
  const a = parsed.data;
  ensure(
    a.stage === stage &&
      a.runId === m.runId &&
      a.bundleSha256 === bundleHash &&
      a.packetSha256 === packetHash,
    "approval_scope_mismatch",
  );
  ensure(
    a.authorizedHostedWrite ===
      (stage !== "snapshot" && stage !== "revocation-read"),
    "write_scope_mismatch",
  );
  ensure(
    fresh(a.issuedAt, now, 30) &&
      Date.parse(a.expiresAt) > now &&
      Date.parse(a.expiresAt) - Date.parse(a.issuedAt) <= 30 * 60_000,
    "approval_stale",
  );
  ensure(!m.stages[stage], "stage_already_attempted");
  const failed =
    Object.values(m.cases).some((v) => v !== "passed") ||
    Object.values(m.stages).some((v) => v !== "passed");
  ensure(
    !failed || (stage.startsWith("cleanup-") && a.recoveryAfterFailure),
    "prior_failure_requires_cleanup_decision",
  );
  ensure(
    m.snapshot && fresh(m.snapshot.capturedAt, now),
    "fresh_native_snapshot_required",
  );
  const ids = ACTORS.flatMap((actor) =>
    m.actors[actor].id ? [m.actors[actor].id!] : [],
  ).sort();
  ensure(
    canonical(ids) === canonical([...m.snapshot.knownIds].sort()),
    "snapshot_fixture_set_changed",
  );
  if (!stage.startsWith("cleanup-") && stage !== "revocation-read")
    readySettings(settings);
  const all = ids.length === 5;
  if (stage === "public-signup")
    ensure(ids.length === 0, "signup_requires_empty_baseline");
  if (stage === "server-accounts")
    ensure(
      ids.length === 1 &&
        m.actors.T1.id &&
        m.actors.T1.confirmed &&
        m.stages["public-signup"] === "passed",
      "confirmed_signup_snapshot_required",
    );
  if (stage === "provision-roles")
    ensure(all && !m.sqlState.provisioned, "five_verified_accounts_required");
  if (stage === "api-security")
    ensure(
      all &&
        m.sqlState.provisioned &&
        !m.sqlState.rolesRevoked &&
        !m.sqlState.applicationRemoved,
      "provisioning_receipt_required",
    );
  if (stage === "revocation-read")
    ensure(
      all && m.sqlState.rolesRevoked && !m.sqlState.applicationRemoved,
      "revocation_receipt_required",
    );
  if (stage === "cleanup-roles")
    ensure(
      all && m.sqlState.provisioned && !m.sqlState.rolesRevoked,
      "provisioned_roles_required",
    );
  if (stage === "cleanup-application")
    ensure(
      ids.length > 0 &&
        (!m.sqlState.provisioned || m.sqlState.rolesRevoked) &&
        !m.sqlState.applicationRemoved,
      "role_revocation_receipt_required",
    );
  if (stage === "cleanup-auth")
    ensure(
      ids.length > 0 &&
        m.sqlState.applicationRemoved &&
        !m.sqlState.authRemoved,
      "application_cleanup_receipt_required",
    );
  return a;
}

export function validateCreatedUser(
  user: unknown,
  actor: Actor,
  packet: Packet,
) {
  const schema = z.object({
    id: z.uuid(),
    email: z.email(),
    created_at: timestamp,
    user_metadata: z.object({
      test_run: z.literal(packet.manifest.runId),
      fixture_label: z.literal(actor),
    }),
  });
  const parsed = schema.safeParse(user);
  ensure(parsed.success, "created_user_proof_invalid");
  const u = parsed.data;
  ensure(
    sha256(u.email.toLowerCase()) ===
      packet.manifest.actors[actor].emailSha256 &&
      Date.parse(u.created_at) >= Date.parse(packet.manifest.initializedAt),
    "created_user_not_owned",
  );
  ensure(
    !ACTORS.some((a) => packet.manifest.actors[a].id === u.id),
    "returned_existing_fixture_id",
  );
  packet.manifest.actors[actor].id = u.id;
  packet.manifest.actors[actor].createdAt = u.created_at;
}

// Revalidate an already recorded fixture; never adopt an account during cleanup.
export function matchesOwnedUser(user: unknown, actor: Actor, packet: Packet) {
  const parsed = z
    .object({
      id: z.uuid(),
      email: z.email(),
      created_at: timestamp,
      user_metadata: z.object({
        test_run: z.literal(packet.manifest.runId),
        fixture_label: z.literal(actor),
      }),
    })
    .safeParse(user);
  if (!parsed.success) return false;
  const u = parsed.data,
    p = packet.manifest.actors[actor];
  return (
    !!p.id &&
    u.id === p.id &&
    sha256(u.email.toLowerCase()) === p.emailSha256 &&
    Date.parse(u.created_at) === Date.parse(p.createdAt!) &&
    Date.parse(u.created_at) >= Date.parse(packet.manifest.initializedAt)
  );
}

// Local approval evidence only. Never include the vault or raw Auth responses.
export function cleanupInventory(input: Manifest) {
  const m = validateManifest(input);
  const people = ACTORS.flatMap((label) =>
    m.actors[label].id ? [{ label, ...m.actors[label] }] : [],
  );
  const ids = people.map((p) => p.id!);
  const seededRoles =
    m.sqlState.provisioned && !m.sqlState.rolesRevoked
      ? people
          .filter((p) => p.label === "A" || p.label.startsWith("G"))
          .map((p) => ({
            user_id: p.id!,
            role: p.label === "A" ? "admin" : "agency",
            granted_by: null,
          }))
      : [];
  return {
    projectRef: PROJECT,
    runId: m.runId,
    executionAuthorized: false,
    accountProofs: people,
    privilegedRoleDeletes: seededRoles,
    applicationAuditDeletes:
      m.sqlState.provisioned && !m.sqlState.applicationRemoved
        ? [
            {
              id: m.auditId,
              actor_id: m.actors.A.id,
              target_id: m.actors.T1.id,
              reason: m.runId,
            },
          ]
        : [],
    travelerRoleDeletes: m.sqlState.applicationRemoved
      ? []
      : ids.map((user_id) => ({ user_id, role: "traveler", granted_by: null })),
    profileDeletes: m.sqlState.applicationRemoved ? [] : ids,
    authHardDeletes: m.sqlState.authRemoved ? [] : ids,
    managedFootprintUserIds: ids,
    capturedSessionIds: [...m.sessionIds],
    probeAuditIdExpectedAbsent: m.forbiddenAuditId,
    unknownOrUnacknowledgedRequestsRequireReconciliation:
      Object.values(m.cases).some((s) => s !== "passed") ||
      Object.values(m.stages).some((s) => s !== "passed"),
    requiresFreshNativeSnapshot: true,
    requiresSeparateStageApprovals: true,
  };
}

export function safeReport(stage: string, manifest: Manifest) {
  return {
    projectRef: PROJECT,
    stage,
    runId: manifest.runId,
    passedCases: Object.values(manifest.cases).filter((x) => x === "passed")
      .length,
    failedCases: Object.values(manifest.cases).filter((x) => x === "failed")
      .length,
    blockedDeletionCauseRequiresReview: manifest.deletionCausePending,
    furtherWritesAuthorized: false,
  };
}
