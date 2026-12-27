// Default is OFFLINE. No top-level fetch/client creation, environment loading or credentials.
import { readFile, writeFile, mkdir, rename, lstat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  PROJECT,
  BASE,
  ACTORS,
  HTTP_STAGES,
  SQL_STAGES,
  PENDING_SETTINGS,
  HarnessStop,
  canonical,
  ensure,
  initialize,
  settingsSchema,
  sha256,
  validateManifest,
  safeReport,
  vaultSchema,
  validatePacket,
  cleanupInventory,
} from "./lib/auth-api-contract.ts";
import { runHttpStage, WRITE_BUDGET } from "./lib/auth-api-http.ts";
import { renderSql, SNAPSHOT_PHASES } from "./lib/auth-api-sql.ts";
import { importSnapshot } from "./lib/auth-api-snapshot.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const PRIVATE_ROOT = "C:/Users/Acer/Documents/Supabase/GhumneAuthApi";
const FILES = [
  "scripts/ghumne-auth-api.mjs",
  "scripts/Invoke-GhumneAuthApi.ps1",
  "scripts/lib/auth-api-contract.ts",
  "scripts/lib/auth-api-http.ts",
  "scripts/lib/auth-api-sql.ts",
  "scripts/lib/auth-api-snapshot.ts",
  "supabase/auth-api/reviewed-identity.json",
  "supabase/auth-api/settings.example.json",
];
async function bundleHash() {
  const hashes = {};
  for (const file of FILES)
    hashes[file] = sha256(await readFile(path.join(ROOT, file)));
  return sha256(canonical(hashes));
}
const output = (value) => process.stdout.write(JSON.stringify(value) + "\n");
async function privateDirectory(runId, create = false) {
  ensure(
    process.platform === "win32" &&
      /^ghumne-authapi-\d{8}T\d{6}Z-[a-f0-9]{16}$/.test(runId),
    "windows_run_directory_required",
  );
  const dir = path.join(PRIVATE_ROOT, runId);
  if (create) await mkdir(dir, { recursive: true });
  let entry = dir;
  while (true) {
    const item = await lstat(entry);
    ensure(
      item.isDirectory() && !item.isSymbolicLink(),
      "private_reparse_or_nondirectory",
    );
    const parent = path.dirname(entry);
    if (parent === entry) break;
    entry = parent;
  }
  return dir;
}
const PROTECT_SCRIPT = String.raw`$ErrorActionPreference='Stop'; try { Add-Type -AssemblyName System.Security; [Console]::InputEncoding=New-Object Text.UTF8Encoding($false); [Console]::OutputEncoding=New-Object Text.UTF8Encoding($false); $p=[Text.Encoding]::UTF8.GetBytes([Console]::In.ReadToEnd()); $e=[Text.Encoding]::UTF8.GetBytes('ghumne-enyfguwoqhcprqeuhain-authapi-v1'); $c=[Security.Cryptography.ProtectedData]::Protect($p,$e,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($c)); [Array]::Clear($p,0,$p.Length) } catch { [Console]::Error.Write('DPAPI_PROTECT_FAILED'); exit 1 }`;
async function checkpoint(packet, dir) {
  validateManifest(packet.manifest);
  vaultSchema.parse(packet.vault);
  ensure(
    dir === path.join(PRIVATE_ROOT, packet.manifest.runId),
    "checkpoint_path_mismatch",
  );
  // Only ciphertext leaves this helper's stdout; plaintext exists in private input pipes/memory.
  let cipher;
  try {
    cipher = execFileSync(
      "C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe",
      ["-NoProfile", "-NonInteractive", "-Command", PROTECT_SCRIPT],
      {
        input: JSON.stringify(packet),
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"],
        windowsHide: true,
        maxBuffer: 8_000_000,
      },
    );
  } catch {
    throw new HarnessStop("encrypted_checkpoint_failed");
  }
  ensure(
    /^[A-Za-z0-9+/=]+$/.test(cipher) && cipher.length > 100,
    "encrypted_checkpoint_invalid",
  );
  const tmp = path.join(dir, `runtime-${randomBytes(8).toString("hex")}.tmp`);
  await writeFile(tmp, cipher, { encoding: "ascii", flag: "wx" });
  await rename(tmp, path.join(dir, "runtime.dpapi"));
}
async function nativeText(file, dir) {
  ensure(
    typeof file === "string" && path.dirname(path.resolve(file)) === dir,
    "native_receipt_outside_run_directory",
  );
  const item = await lstat(file);
  ensure(item.isFile() && !item.isSymbolicLink(), "native_receipt_reparse");
  const b = await readFile(file);
  return b[0] === 0xff && b[1] === 0xfe
    ? b.toString("utf16le").replace(/^\uFEFF/, "")
    : b.toString("utf8").replace(/^\uFEFF/, "");
}

async function main() {
  const action = process.argv[2] ?? "plan";
  const baseline = JSON.parse(
    await readFile(
      path.join(ROOT, "supabase/auth-api/reviewed-identity.json"),
      "utf8",
    ),
  );
  const bundle = await bundleHash();
  if (action === "plan") {
    output({
      projectRef: PROJECT,
      baseUrl: BASE,
      bundleSha256: bundle,
      mode: "offline-only",
      hostedRequests: 0,
      stages: HTTP_STAGES.map((stage) => ({
        stage,
        maxWriteRequests: WRITE_BUDGET[stage],
      })),
      nativeSqlStages: SQL_STAGES,
      pendingSettings: PENDING_SETTINGS,
      credentialsPrinted: false,
    });
    return;
  }
  if (action === "sql-preview") {
    const addresses = Object.fromEntries(
      ACTORS.map((a) => [a, `${a.toLowerCase()}@example.invalid`]),
    );
    const p = initialize(
      PENDING_SETTINGS,
      addresses,
      new Date("2026-10-22T00:00:00Z"),
    );
    for (const [index, a] of ACTORS.entries())
      Object.assign(p.manifest.actors[a], {
        id: `1d001003-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
        createdAt: "2026-10-22T00:01:00Z",
        profileCreatedAt: "2026-10-22T00:01:00Z",
        confirmed: true,
      });
    p.manifest.sqlState.provisioned = true;
    const dir = path.join(ROOT, "test-results/ghumne-auth-api-preview");
    await mkdir(dir, { recursive: true });
    for (const stage of SQL_STAGES) {
      const sql = renderSql(stage, p.manifest, baseline, "0".repeat(32));
      const file = path.join(dir, `${stage}.sql`);
      await writeFile(file, sql);
      output({
        offlineSyntheticPreview: true,
        stage,
        file,
        sha256: sha256(sql),
        executed: false,
      });
    }
    return;
  }
  ensure(action === "private-driver", "unknown_command");
  let raw = "";
  for await (const chunk of process.stdin) {
    raw += chunk;
    ensure(raw.length < 8_000_000, "private_input_too_large");
  }
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    throw new HarnessStop("private_input_invalid");
  }
  raw = "";
  if (input.action === "initialize") {
    const packet = initialize(input.config.settings, input.config.addresses);
    const dir = await privateDirectory(packet.manifest.runId, true);
    await checkpoint(packet, dir);
    output({
      ...safeReport("initialize", packet.manifest),
      privateDirectory: dir,
      hostedRequests: 0,
    });
    return;
  }
  const packet = validatePacket(input.packet),
    dir = await privateDirectory(packet.manifest.runId);
  ensure(input.runId === packet.manifest.runId, "run_id_mismatch");
  const encrypted = await readFile(path.join(dir, "runtime.dpapi"));
  ensure(sha256(encrypted) === input.packetSha256, "private_packet_changed");
  if (input.action === "status") {
    output({
      ...safeReport("status", packet.manifest),
      packetSha256: input.packetSha256,
      bundleSha256: bundle,
      sqlState: packet.manifest.sqlState,
      snapshotFreshAt: packet.manifest.snapshot?.capturedAt ?? null,
    });
    return;
  }
  if (input.action === "cleanup-inventory") {
    const inventory = cleanupInventory(packet.manifest);
    output({
      ...inventory,
      inventorySha256: sha256(canonical(inventory)),
      packetSha256: input.packetSha256,
      bundleSha256: bundle,
      hostedRequests: 0,
    });
    return;
  }
  if (input.action === "update-settings") {
    packet.settings = settingsSchema.parse(input.config.settings);
    await checkpoint(packet, dir);
    output({
      ...safeReport("local-settings-record-only", packet.manifest),
      hostedSettingsChanged: false,
    });
    return;
  }
  if (input.action === "export-sql") {
    ensure(
      SQL_STAGES.includes(input.stage) && SNAPSHOT_PHASES.includes(input.phase),
      "sql_stage_or_phase_invalid",
    );
    const nonce = randomBytes(16).toString("hex"),
      sql = renderSql(
        input.stage,
        packet.manifest,
        baseline,
        nonce,
        input.phase,
      );
    const file = path.join(dir, `${input.stage}-${nonce}.sql`);
    await writeFile(file, sql, { flag: "wx" });
    output({
      stage: input.stage,
      file,
      sha256: sha256(sql),
      sessionOptIn:
        input.stage === "snapshot"
          ? null
          : `${packet.manifest.runId}:${input.stage}:${nonce}`,
      hostedSqlExecuted: false,
      requiresExactFileApproval: input.stage !== "snapshot",
    });
    return;
  }
  if (input.action === "import-snapshot") {
    const report = importSnapshot(
      packet,
      await nativeText(input.outputFile, dir),
      await nativeText(input.errorFile, dir),
      input.nativeExitCode,
      input.phase,
    );
    await checkpoint(packet, dir);
    output(report);
    return;
  }
  ensure(
    input.action === "execute" &&
      input.executeHosted === true &&
      HTTP_STAGES.includes(input.stage),
    "explicit_http_execution_required",
  );
  ensure(input.approval?.bundleSha256 === bundle, "execution_bundle_changed");
  await runHttpStage(
    packet,
    input.stage,
    input.approval,
    bundle,
    input.packetSha256,
    { publicKey: input.publicKey, adminKey: input.adminKey },
    {
      fetch: globalThis.fetch,
      checkpoint: () => checkpoint(packet, dir),
      report: output,
      now: Date.now,
    },
  );
  output({
    ...safeReport(input.stage, packet.manifest),
    nativePostcheckRequired: true,
    fullSecurityVerified: false,
  });
}
try {
  await main();
} catch (error) {
  // Never print error.message/stack/cause/request/response/input: they may contain secrets.
  output({
    stopped: true,
    code: error instanceof HarnessStop ? error.code : "local_validation_failed",
    automaticRetry: false,
    furtherWritesAuthorized: false,
  });
  process.exitCode = 1;
}
