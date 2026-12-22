import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
  chmodSync,
} from "node:fs";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  readReleaseManifest,
  sha256,
  validateReleaseInputs,
  validateVerificationInputs,
  type ReleaseManifest,
} from "../../../scripts/lib/auth-release-input.ts";
import { verifySealedPacket } from "../../../scripts/lib/offline-verification-input.mjs";

function fixture() {
  const workspace = resolve(
    `test-results/test-infrastructure-4hc2-${randomUUID()}`,
  );
  const root = resolve(
    workspace,
    `test-results/auth-release-input-${randomUUID()}/source`,
  );
  mkdirSync(resolve(root, "src"), { recursive: true });
  writeFileSync(resolve(root, "src/example.ts"), "// Synthetic input only\n");
  const manifest: ReleaseManifest = {
    schemaVersion: 2,
    buildInputs: [
      {
        path: "src/example.ts",
        sha256: sha256(readFileSync(resolve(root, "src/example.ts"))),
      },
    ],
  };
  return { workspace, root, manifest };
}

describe("explicit Auth release test inputs", () => {
  it("accepts a hash-pinned isolated source without copying or executing it", () => {
    const f = fixture();
    expect(validateReleaseInputs(f.root, f.manifest, f.workspace)).toBe(f.root);
  });
  it.each([undefined, "", ".", "src"])(
    "rejects missing/relative source %s",
    (source) => {
      const f = fixture();
      expect(() =>
        validateReleaseInputs(source, f.manifest, f.workspace),
      ).toThrow("explicit absolute");
    },
  );
  it("rejects the working root unless compatibility input is explicitly requested", () => {
    const f = fixture();
    expect(() =>
      validateReleaseInputs(f.workspace, f.manifest, f.workspace),
    ).toThrow("boundary");
    mkdirSync(resolve(f.workspace, "src"));
    writeFileSync(
      resolve(f.workspace, "src/example.ts"),
      "// Synthetic input only\n",
    );
    expect(
      validateReleaseInputs(f.workspace, f.manifest, f.workspace, true),
    ).toBe(f.workspace);
  });
  it.each([
    "test-results/auth-only-commit-worktree",
    "build/source",
    "../outside",
  ])("rejects protected/outside root %s", (path) => {
    const f = fixture();
    expect(() =>
      validateReleaseInputs(
        resolve(f.workspace, path),
        f.manifest,
        f.workspace,
      ),
    ).toThrow("boundary");
  });
  it.each([
    "../secret.ts",
    "/src/evil.ts",
    "src/../evil.ts",
    "src\\example.ts",
    ".env.local",
    "supabase/migrations/001.sql",
    "src/tests/fixture.ts",
    "src/components/dev/fixture.ts",
    "src/app/(development)/example.ts",
    "src/secret.key",
    "public/private.pem",
  ])("rejects forbidden input %s", (path) => {
    const f = fixture();
    f.manifest.buildInputs[0]!.path = path;
    expect(() =>
      validateReleaseInputs(f.root, f.manifest, f.workspace),
    ).toThrow("Unsafe");
  });
  it("rejects duplicate inputs including case aliases", () => {
    const f = fixture();
    f.manifest.buildInputs.push({
      ...f.manifest.buildInputs[0]!,
      path: "src/EXAMPLE.ts",
    });
    expect(() =>
      validateReleaseInputs(f.root, f.manifest, f.workspace),
    ).toThrow("duplicate");
  });
  it("fails missing inputs rather than retrieving them from another source", () => {
    const f = fixture();
    f.manifest.buildInputs[0]!.path = "src/missing.ts";
    expect(() =>
      validateReleaseInputs(f.root, f.manifest, f.workspace),
    ).toThrow("missing");
  });
  it("fails changed source bytes", () => {
    const f = fixture();
    writeFileSync(resolve(f.root, "src/example.ts"), "// Changed\n");
    expect(() =>
      validateReleaseInputs(f.root, f.manifest, f.workspace),
    ).toThrow("hash differs");
  });
  it("rejects an unresolved or empty manifest", () => {
    const f = fixture();
    expect(() =>
      validateReleaseInputs(
        f.root,
        { ...f.manifest, buildInputs: [] },
        f.workspace,
      ),
    ).toThrow("resolved");
  });
  it("requires the exact manifest file bytes before parsing", () => {
    const f = fixture(),
      path = resolve(f.workspace, "input.json");
    const bytes = Buffer.from(JSON.stringify(f.manifest));
    writeFileSync(path, bytes);
    expect(readReleaseManifest(path, sha256(bytes))).toEqual(f.manifest);
    expect(() => readReleaseManifest(path, "0".repeat(64))).toThrow(
      "Manifest hash",
    );
  });
  it("rejects a linked input directory even when its content hash matches", () => {
    const f = fixture(),
      target = resolve(f.workspace, "link-target");
    mkdirSync(target);
    writeFileSync(resolve(target, "example.ts"), "// Synthetic input only\n");
    symlinkSync(
      target,
      resolve(f.root, "src/link"),
      process.platform === "win32" ? "junction" : "dir",
    );
    f.manifest.buildInputs[0]!.path = "src/link/example.ts";
    expect(() =>
      validateReleaseInputs(f.root, f.manifest, f.workspace),
    ).toThrow("links");
  });
  it("keeps fixture/provider/SQL sources outside the resolved runtime allowlist", () => {
    const manifest = JSON.parse(
      readFileSync("AUTH_RELEASE_CANDIDATE_MANIFEST.json", "utf8"),
    ) as ReleaseManifest;
    expect(manifest.schemaVersion).toBe(2);
    const paths = manifest.buildInputs.map((e) => e.path);
    for (const path of paths)
      expect(path).not.toMatch(
        /src\/tests|components\/dev|\(development\)|^scripts\/|^supabase\/|supabase-contracts|detail-gallery|package-detail\.tsx/,
      );
    expect(paths).toContain("src/app/(public)/packages/page.tsx");
    expect(paths).toContain("src/components/home/home-enhancements.tsx");
    expect(paths).toContain("src/components/layout/site-navigation.tsx");
  });
  it("pins test sources independently from the runtime build inputs", () => {
    const f = fixture(),
      path = "src/tests/example.test.ts";
    mkdirSync(resolve(f.root, "src/tests"));
    const text = "// Synthetic test only\n";
    writeFileSync(resolve(f.root, path), text);
    const entries = [{ path, sha256: sha256(Buffer.from(text)) }];
    expect(() =>
      validateVerificationInputs(f.root, entries, f.workspace),
    ).not.toThrow();
    writeFileSync(resolve(f.root, path), "// Different test\n");
    expect(() =>
      validateVerificationInputs(f.root, entries, f.workspace),
    ).toThrow("Verification source hash");
  });
  it.each([
    "scripts/.env.local",
    "scripts/key.pem",
    "../other.ts",
    "src/app/auth/route.ts",
  ])("rejects verification input %s", (path) => {
    const f = fixture();
    expect(() =>
      validateVerificationInputs(
        f.root,
        [{ path, sha256: "0".repeat(64) }],
        f.workspace,
      ),
    ).toThrow("Unsafe verification");
  });
});

function packetFixture() {
  const root = resolve(
    `test-results/test-infrastructure-candidate-${randomUUID()}/packet`,
  );
  mkdirSync(resolve(root, "source"), { recursive: true });
  const file = resolve(root, "source/example.txt"),
    sealFile = resolve(root, "seal.json");
  writeFileSync(file, "Synthetic packet, no credentials\n");
  const files = [
    { path: "source/example.txt", sha256: sha256(readFileSync(file)) },
  ];
  function reseal(entries = files) {
    if (readableSeal()) chmodSync(sealFile, 0o644);
    writeFileSync(
      sealFile,
      JSON.stringify({ kind: "ghumne-read-only-packet-v1", files: entries }),
    );
    chmodSync(sealFile, 0o444);
    return sha256(readFileSync(sealFile));
  }
  function readableSeal() {
    try {
      readFileSync(sealFile);
      return true;
    } catch {
      return false;
    }
  }
  chmodSync(file, 0o444);
  return { root, file, sealFile, files, reseal, seal: reseal() };
}
describe("immutable candidate packet guards", () => {
  it("accepts exactly pinned read-only packet contents", () => {
    const f = packetFixture();
    expect(verifySealedPacket(f.root, f.seal).files).toEqual(f.files);
  });
  it("rejects a different seal before trusting metadata", () => {
    const f = packetFixture();
    expect(() => verifySealedPacket(f.root, "0".repeat(64))).toThrow(
      "seal hash",
    );
  });
  it("rejects changed content even when the file is read-only again", () => {
    const f = packetFixture();
    chmodSync(f.file, 0o644);
    writeFileSync(f.file, "Changed synthetic data");
    chmodSync(f.file, 0o444);
    expect(() => verifySealedPacket(f.root, f.seal)).toThrow("Input drift");
  });
  it("rejects an added unlisted file", () => {
    const f = packetFixture(),
      extra = resolve(f.root, "extra.txt");
    writeFileSync(extra, "synthetic");
    chmodSync(extra, 0o444);
    expect(() => verifySealedPacket(f.root, f.seal)).toThrow("Unlisted");
  });
  it("rejects writable inputs even when their hashes still match", () => {
    const f = packetFixture();
    chmodSync(f.file, 0o644);
    expect(() => verifySealedPacket(f.root, f.seal)).toThrow("Writable");
  });
  it("rejects traversal and duplicate packet entries", () => {
    const f = packetFixture();
    let seal = f.reseal([
      { path: "../escape.txt", sha256: f.files[0]!.sha256 },
    ]);
    expect(() => verifySealedPacket(f.root, seal)).toThrow("Unsafe");
    seal = f.reseal([...f.files, ...f.files]);
    expect(() => verifySealedPacket(f.root, seal)).toThrow("Duplicate");
  });
  it("rejects a linked packet root", () => {
    const f = packetFixture(),
      link = f.root + "-link";
    symlinkSync(
      f.root,
      link,
      process.platform === "win32" ? "junction" : "dir",
    );
    expect(() => verifySealedPacket(link, f.seal)).toThrow("unlinked");
  });
});
