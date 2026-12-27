import { createServer, connect } from "node:net";
import { resolve } from "node:path";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  assertPortsFree,
  startLocalTestServer,
} from "../../../scripts/lib/local-test-server.ts";
import { runLocalNode } from "../../../scripts/lib/run-local-node.ts";
import { testOutputDir } from "../../../scripts/lib/playwright-output.ts";

async function freePort() {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error();
  const port = address.port;
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return port;
}
async function fixture(mode = "success", extra = {}) {
  const port = await freePort();
  await mkdir("test-results/auth-turn4hb1/lifecycle", { recursive: true });
  const receipt = resolve(
    `test-results/auth-turn4hb1/lifecycle/${mode}-${port}.jsonl`,
  );
  const options = {
    script: resolve("src/tests/fixtures/local-server-child.mjs"),
    env: {
      GHUMNE_SERVER_FIXTURE_CASE: mode,
      GHUMNE_SERVER_FIXTURE_PORT: String(port),
    },
    ports: [port],
    receipt,
    startupMs: 3000,
    shutdownMs: 3000,
    ...extra,
  };
  return { options, port, receipt };
}
describe("owned browser server lifecycle", () => {
  it("acknowledges cleanup, exits zero, releases its port and tolerates real open sockets", async () => {
    const { options, port, receipt } = await fixture();
    const stop = await startLocalTestServer(options);
    const socket = connect({ host: "127.0.0.1", port });
    await new Promise<void>((resolve) => socket.once("connect", resolve));
    const closed = new Promise<void>((resolve) =>
      socket.once("close", () => resolve()),
    );
    await stop();
    await closed;
    await assertPortsFree([port]);
    const result = JSON.parse(
      (await readFile(receipt, "utf8")).trim().split("\n").at(-1)!,
    );
    expect(result).toMatchObject({
      ok: true,
      code: 0,
      acknowledged: true,
      portsReleased: true,
    });
  });
  it.each(["cleanup-error", "no-ack", "bad-exit"])(
    "does not turn %s into a passing cleanup",
    async (mode) => {
      const { options, port } = await fixture(mode);
      const stop = await startLocalTestServer(options);
      await expect(stop()).rejects.toThrow(/cleanup|IPC/);
      await assertPortsFree([port]);
    },
  );
  it("fails on a hung cleanup, reaps its owned child and releases the port", async () => {
    const { options, port } = await fixture("cleanup-timeout", {
      shutdownMs: 200,
    });
    const stop = await startLocalTestServer(options);
    await expect(stop()).rejects.toThrow("cleanup timed out");
    await assertPortsFree([port]);
  });
  it("fails on startup timeout and reaps the owned startup process", async () => {
    const { options, port } = await fixture("startup-timeout", {
      startupMs: 200,
    });
    await expect(startLocalTestServer(options)).rejects.toThrow(
      "startup timed out",
    );
    await assertPortsFree([port]);
  });
  it("refuses a conflicting port without terminating or reusing its owner", async () => {
    const owner = createServer();
    await new Promise<void>((resolve) => owner.listen(0, "127.0.0.1", resolve));
    const a = owner.address();
    if (!a || typeof a === "string") throw new Error();
    try {
      const { options } = await fixture();
      await expect(
        startLocalTestServer({ ...options, ports: [a.port] }),
      ).rejects.toThrow("unavailable");
      expect(owner.listening).toBe(true);
    } finally {
      await new Promise<void>((resolve) => owner.close(() => resolve()));
    }
  });
});
describe("runner exit propagation", () => {
  it.each([0, 1, 7])(
    "preserves child exit %s even when stderr contains a diagnostic",
    (code) => {
      const result = runLocalNode(
        [
          "-e",
          `console.error('Synthetic diagnostic');process.exitCode=${code}`,
        ],
        { env: {}, echo: false },
      );
      expect(result.exitCode).toBe(code);
      expect(result.output).toContain("Synthetic diagnostic");
    },
  );
  it("treats a failed Node invocation as failure", () => {
    expect(
      runLocalNode(["--not-a-node-option"], { env: {}, echo: false }).exitCode,
    ).not.toBe(0);
  });
});

describe("Playwright output cleanup boundaries", () => {
  it("refuses to spawn Playwright with an implicit default cleanup directory", () => {
    expect(() =>
      runLocalNode(["node_modules/@playwright/test/cli.js", "test"], {
        env: {},
        echo: false,
      }),
    ).toThrow("explicit guarded");
  });
  it("validates every CLI output override before spawning Playwright", () => {
    expect(() =>
      runLocalNode(
        [
          "node_modules/@playwright/test/cli.js",
          "test",
          "--output=test-results/auth-turn4ha/browser",
          "--output",
          "test-results",
        ],
        { env: {}, echo: false },
      ),
    ).toThrow("Unsafe Playwright output");
  });
  it.each([
    ".",
    "test-results",
    "test-results/auth-only-commit-worktree",
    "test-results/auth-only-commit-worktree/browser",
    "test-results/auth-turn4ha",
    "test-results/auth-turn4ha/site",
    "../test-results/auth-turn4ha/browser",
    "src/tests/browser",
  ])("rejects unsafe cleanup target %s at config load", (path) => {
    expect(() => testOutputDir(path)).toThrow("Unsafe Playwright output");
  });
  it.each([
    "test-results/auth-turn4ha/browser",
    "test-results/auth-turn4hb/connected",
    "test-results/test-infrastructure-4hb1/browser",
  ])("allows a dedicated test leaf %s", (path) => {
    expect(testOutputDir(path)).toBe(resolve(path));
  });
  it("requires an explicit guarded output directory in every root Playwright configuration", async () => {
    for (const path of (await readdir(".")).filter((path) =>
      /^playwright.*\.config\.ts$/.test(path),
    )) {
      const source = await readFile(path, "utf8");
      expect(source, path).toMatch(/outputDir:\s*testOutputDir\(/);
    }
  });
});
