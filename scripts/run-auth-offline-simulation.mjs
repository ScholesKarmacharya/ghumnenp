// Execute only staged, hash-pinned sources; never install, upload or deploy.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  simulationInputs,
  hash,
  slash,
  readSealedCandidate,
} from "./lib/offline-verification-input.mjs";

const [recordPath, mode] = process.argv.slice(2);
if (
  !recordPath ||
  !path.isAbsolute(recordPath) ||
  ![
    "build",
    "unit",
    "static",
    "browser",
    "connected",
    "touch",
    "history",
    "history-repeat",
    "navigation",
    "verify",
    "diagnostic",
  ].includes(mode) ||
  process.argv.length !== 4
)
  throw Error("Explicit absolute simulation receipt and operation required");
const record = JSON.parse(fs.readFileSync(recordPath));
if (
  !record.disposable ||
  record.officialCandidate ||
  path.resolve(recordPath) !== path.join(record.container, "simulation.json")
)
  throw Error("Disposable receipt guard");
if (
  fileURLToPath(import.meta.url) !==
  path.join(record.verification, "scripts/run-auth-offline-simulation.mjs")
)
  throw Error("Execute the staged runner only");
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) =>
    /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
      key,
    ),
  ),
);
Object.assign(env, {
  NODE_ENV: "production",
  // Next 16.3.8's pinned config loader reads this before parent lockfile
  // inference. Test-only boundary; no application config/source is changed.
  NEXT_PRIVATE_OUTPUT_TRACE_ROOT: record.verification,
  NEXT_TELEMETRY_DISABLED: "1",
  GHUMNE_OFFLINE_VERIFICATION: "1",
  GHUMNE_OFFLINE_WORKSPACE: record.sourceWorkspace,
  GHUMNE_OFFLINE_VERIFICATION_ROOT: record.verification,
  GHUMNE_OFFLINE_APPLICATION_ROOT: record.app,
  GHUMNE_OFFLINE_MANIFEST_SHA256: record.verificationManifestSha256,
  GHUMNE_OFFLINE_PORTS:
    mode === "diagnostic"
      ? "3126,3127,3132,3133,3134,3135"
      : mode === "connected"
        ? "3132,3133,3134,3135"
        : [
              "browser",
              "touch",
              "history",
              "history-repeat",
              "navigation",
            ].includes(mode)
          ? "3126,3127"
          : "",
});
Object.assign(
  process.env,
  Object.fromEntries(
    Object.entries(env).filter(([key]) => key.startsWith("GHUMNE_OFFLINE_")),
  ),
);
const { manifest, application } = simulationInputs();
if (!record.candidate) throw Error("Sealed candidate provenance required");
readSealedCandidate(
  record.candidate.root,
  record.candidate.sealSha256,
  record.sourceWorkspace,
);
const preload = pathToFileURL(
  path.join(
    record.verification,
    "scripts/lib/offline-verification-network.mjs",
  ),
).href;
const runId = randomUUID();
const evidence = path.join(record.evidence, mode + "-" + runId);
fs.mkdirSync(evidence);
const commands = [];
function run(label, args, options = {}) {
  const childEnv = {
    ...env,
    NODE_OPTIONS: `--import=${preload}`,
    ...options.env,
  };
  const cwd = options.cwd ?? record.verification;
  const result = spawnSync(process.execPath, args, {
    cwd,
    env: childEnv,
    shell: false,
    windowsHide: true,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  const output = (result.stdout ?? "") + (result.stderr ?? "");
  fs.writeFileSync(path.join(evidence, label + ".log"), output, { flag: "wx" });
  const exitCode =
    result.status !== null && !result.error && !result.signal
      ? result.status
      : 1;
  commands.push({
    label,
    executable: process.execPath,
    args,
    cwd,
    environmentNames: Object.keys(childEnv).sort(),
    exitCode,
    signal: result.signal,
    spawnError: Boolean(result.error),
    spawnErrorCode: result.error?.code,
  });
  fs.writeFileSync(
    path.join(evidence, "commands.json"),
    JSON.stringify(commands, null, 2) + "\n",
  );
  // Do not echo arbitrary Auth responses/logs to the transcript.
  console.log(
    JSON.stringify({ label, exitCode, evidence, logBytes: output.length }),
  );
  if (exitCode !== 0) {
    process.exitCode = exitCode;
    throw Error(
      "Local check failed: " +
        label +
        "; inspect retained log, no automatic retry",
    );
  }
  return output;
}
const bin = (p) => path.join(record.verification, "node_modules", p);
function batches(label, prefix, files) {
  // Long isolated Windows paths exceed CreateProcess's 32K command limit.
  // Every file is still checked; preserve each batch's real exit status.
  for (let i = 0; i < files.length; i += 20)
    run(label + "-" + i / 20, [...prefix, ...files.slice(i, i + 20)]);
}
try {
  if (mode === "diagnostic") {
    const output = run("proxy-diagnostic", [
      path.join(record.verification, "scripts/diagnose-auth-loopback.mjs"),
      evidence,
    ]);
    if (output.includes("INERT_PROXY_DIAGNOSTIC_"))
      throw Error("Diagnostic log canary leaked");
  } else if (mode === "build") {
    // No publishable key, password or mock policy is compiled into the build.
    // Dynamic server routes receive inert configuration only during testing.
    run(
      "production-build",
      [bin("next/dist/bin/next"), "build", record.app, "--webpack"],
      { cwd: record.app },
    );
    const refs = [
      "next-env.d.ts",
      ...fs
        .readdirSync(path.join(record.app, ".next/types"))
        .filter((p) => p.endsWith(".d.ts"))
        .map((p) => ".next/types/" + p),
    ];
    for (const p of refs) {
      const dst = path.join(record.verification, p);
      if (fs.existsSync(dst))
        throw Error("Generated type target unexpectedly exists");
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.linkSync(path.join(record.app, p), dst);
    }
    fs.writeFileSync(
      path.join(evidence, "generated-type-references.json"),
      JSON.stringify(
        refs.map((p) => ({
          path: p,
          sha256: hash(fs.readFileSync(path.join(record.app, p))),
        })),
        null,
        2,
      ),
    );
  } else if (mode === "unit") {
    run(
      "unit",
      [
        bin("vitest/vitest.mjs"),
        "run",
        "--config",
        path.join(record.verification, "vitest.auth-offline.config.mts"),
      ],
      {
        env: {
          NODE_ENV: "test",
          GHUMNE_OFFLINE_CHILD_GUARD: "1",
          GHUMNE_OFFLINE_UNIT_REPORT: path.join(evidence, "unit-results.json"),
        },
      },
    );
    const result = JSON.parse(
      fs.readFileSync(path.join(evidence, "unit-results.json")),
    );
    if (
      result.testResults.length !== 31 ||
      result.numFailedTests ||
      result.numPendingTests ||
      !result.success
    )
      throw Error("Full 31-file unit gate failed");
    console.log(
      JSON.stringify({
        unitFiles: result.testResults.length,
        unitTests: result.numPassedTests,
        failed: result.numFailedTests,
      }),
    );
  } else if (mode === "static") {
    run("application-types", [
      bin("typescript/bin/tsc"),
      "--noEmit",
      "--incremental",
      "false",
      "-p",
      path.join(record.app, "tsconfig.json"),
    ]);
    run("verification-types", [
      bin("typescript/bin/tsc"),
      "--noEmit",
      "--incremental",
      "false",
      "-p",
      path.join(record.verification, "tsconfig.json"),
    ]);
    const appCode = application.buildInputs
      .filter((e) => /\.[cm]?[jt]sx?$/.test(e.path))
      .map((e) => path.join(record.app, e.path));
    const testCode = manifest.inputs
      .filter((e) => /\.[cm]?[jt]sx?$/.test(e.path))
      .map((e) => path.join(record.verification, e.path));
    batches(
      "lint",
      [
        bin("eslint/bin/eslint.js"),
        "--no-ignore",
        "--max-warnings=0",
        "--config",
        path.join(record.verification, "eslint.config.mjs"),
      ],
      [...appCode, ...testCode],
    );
    const emptyIgnore = path.join(evidence, "empty-ignore");
    fs.writeFileSync(emptyIgnore, "");
    const formatted = [
      ...application.buildInputs
        .filter(
          (e) =>
            /\.(?:[cm]?[jt]sx?|json|css)$/.test(e.path) &&
            e.path !== "package-lock.json",
        )
        .map((e) => path.join(record.app, e.path)),
      ...manifest.inputs
        .filter(
          (e) =>
            /\.(?:[cm]?[jt]sx?|json|html)$/.test(e.path) &&
            !e.path.startsWith("supabase/"),
        )
        .map((e) => path.join(record.verification, e.path)),
    ];
    batches(
      "format",
      [
        bin("prettier/bin/prettier.cjs"),
        "--check",
        "--config",
        path.join(record.verification, ".prettierrc.json"),
        "--ignore-path",
        emptyIgnore,
      ],
      formatted,
    );
  } else if (
    [
      "browser",
      "connected",
      "touch",
      "history",
      "history-repeat",
      "navigation",
    ].includes(mode)
  ) {
    const connected = mode === "connected";
    const suite = mode === "browser" ? "all" : mode;
    const root = `test-results/auth-turn4hc2-${runId}`;
    const output = path.join(
      record.verification,
      root,
      connected ? "connected" : "browser",
    );
    const { testOutputDir } = await import("./lib/playwright-output.ts");
    testOutputDir(output, record.verification);
    if (fs.existsSync(path.join(record.verification, root)))
      throw Error("Fresh output root required");
    const cwd = path.join(record.verification, root, "work");
    fs.mkdirSync(cwd, { recursive: true });
    const { signupMockConfiguration } =
      await import("./lib/signup-mock-configuration.mjs");
    const { recoveryMockConfiguration } =
      await import("./lib/recovery-mock-configuration.mjs");
    const testEnv = {
      GHUMNE_RELEASE_SUITE: suite,
      GHUMNE_RELEASE_OUTPUT: output,
      GHUMNE_OFFLINE_BROWSER_REPORT: path.join(
        evidence,
        "browser-results.json",
      ),
      GHUMNE_OFFLINE_AUTH_TEST: "1",
      GHUMNE_SIGNUP_CONFIGURATION: connected
        ? JSON.stringify({
            ...JSON.parse(signupMockConfiguration),
            status: "reviewed",
          })
        : signupMockConfiguration,
      GHUMNE_RECOVERY_CONFIGURATION: connected
        ? JSON.stringify({
            ...JSON.parse(recoveryMockConfiguration),
            status: "reviewed",
          })
        : recoveryMockConfiguration,
      GHUMNE_ACCOUNT_CONFIGURATION: JSON.stringify({
        status: connected ? "reviewed" : "mock",
        projectRef: "enyfguwoqhcprqeuhain",
        identityApiReviewed: true,
      }),
    };
    if (connected) {
      testEnv.GHUMNE_CONNECTED_AUTH_TEST = "1";
      const tls = path.resolve(record.app, "../tls");
      if (fs.existsSync(tls)) throw Error("Fresh local TLS directory required");
      fs.mkdirSync(tls);
      const certificate = spawnSync(
        "C:/Program Files/Git/mingw64/bin/openssl.exe",
        [
          "req",
          "-x509",
          "-newkey",
          "rsa:2048",
          "-nodes",
          "-days",
          "2",
          "-subj",
          "/CN=ghumnenp.vercel.app",
          "-addext",
          "subjectAltName=DNS:ghumnenp.vercel.app",
          "-keyout",
          path.join(tls, "key.pem"),
          "-out",
          path.join(tls, "cert.pem"),
        ],
        { env, windowsHide: true, stdio: "pipe" },
      );
      if (certificate.status !== 0)
        throw Error("Ephemeral loopback TLS creation failed");
    }
    run(
      mode,
      [
        bin("@playwright/test/cli.js"),
        "test",
        "--config=" +
          path.join(record.verification, "playwright.auth-offline.config.ts"),
        "--output=" + output,
        "--repeat-each=" +
          (["touch", "history-repeat"].includes(mode) ? "30" : "1"),
      ],
      { cwd, env: testEnv },
    );
    const result = JSON.parse(
      fs.readFileSync(path.join(evidence, "browser-results.json")),
    );
    if (result.stats.unexpected || result.stats.flaky || result.stats.skipped)
      throw Error("Browser assertion gate failed");
    console.log(JSON.stringify({ suite, stats: result.stats, output }));
  } else {
    const violations = [];
    let traceFiles = 0;
    let traceEntries = 0;
    const appPaths = new Set(application.buildInputs.map((e) => e.path));
    const traceViolations = [];
    function walk(dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.(?:js|json|map)$/.test(e.name)) {
          const text = fs.readFileSync(p, "utf8");
          if (e.name.endsWith(".nft.json")) {
            traceFiles++;
            for (const relative of JSON.parse(text).files) {
              traceEntries++;
              const target = path.resolve(path.dirname(p), relative);
              const local = slash(path.relative(record.verification, target));
              if (
                !target.startsWith(record.app + path.sep) &&
                !local.startsWith("node_modules/") &&
                !appPaths.has(local)
              )
                traceViolations.push(local);
            }
          }
          for (const marker of [
            "Demonstration Mustang journey",
            "demo-agency-",
            "INERT_PRIVATE_",
            "INERT_REFRESH_",
            "INERT_EMAIL_",
            "INERT_recovery_",
            "Inert-only-password-123",
            "sb_publishable_INERT_AUTH_UI_ONLY",
            "supabase/migrations/202610200002",
            "supabase/tests/0001_marketplace",
            "components/dev/marketplace-fixtures",
          ])
            if (text.includes(marker))
              violations.push({
                file: slash(path.relative(record.app, p)),
                marker,
              });
        }
      }
    }
    walk(path.join(record.app, ".next"));
    const contamination = fs
      .readdirSync(record.app)
      .filter((n) => n.startsWith(".env"));
    if (violations.length || contamination.length || traceViolations.length) {
      fs.writeFileSync(
        path.join(evidence, "output-violations.json"),
        JSON.stringify({ violations, contamination, traceViolations }, null, 2),
      );
      throw Error("Production output contamination gate");
    }
    fs.writeFileSync(
      path.join(evidence, "output-scan.json"),
      JSON.stringify(
        {
          pass: true,
          fixtureAndPrivateCredentialMarkers: 0,
          sqlReferenceMarkers: 0,
          environmentFiles: 0,
          traceFiles,
          traceEntries,
          traceViolations,
        },
        null,
        2,
      ),
    );
  }
  simulationInputs();
  fs.writeFileSync(
    path.join(evidence, "result.json"),
    JSON.stringify(
      {
        pass: true,
        mode,
        applicationManifestSha256: record.applicationManifestSha256,
        verificationManifestSha256: record.verificationManifestSha256,
        commands,
        hostedRequests: 0,
        officialCandidate: false,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ complete: mode, evidence, exitCode: 0 }));
} catch (error) {
  fs.writeFileSync(
    path.join(evidence, "result.json"),
    JSON.stringify(
      {
        pass: false,
        mode,
        message: error.message,
        commands,
        officialCandidate: false,
      },
      null,
      2,
    ),
  );
  console.error(error.message);
  process.exitCode = process.exitCode || 1;
}
