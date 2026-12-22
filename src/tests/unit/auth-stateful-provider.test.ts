import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import {
  StatefulAuthProvider,
  INERT_PASSWORD,
} from "../../../scripts/lib/stateful-auth-provider.ts";
const EMAIL = "model-a@example.invalid",
  OTHER = "model-b@example.invalid";
async function call(
  model: StatefulAuthProvider,
  method: string,
  path: string,
  body?: object,
  bearer?: string,
) {
  return model.handle({
    method,
    path,
    body: body && JSON.stringify(body),
    headers: bearer ? { authorization: "Bearer " + bearer } : {},
  });
}
async function session(model: StatefulAuthProvider, email = EMAIL) {
  const response = await call(
    model,
    "POST",
    "/auth/v1/token?grant_type=password",
    { email, password: INERT_PASSWORD },
  );
  return (await response.json()) as {
    access_token: string;
    refresh_token: string;
  };
}
describe("stateful provider protocol model (not hosted evidence)", () => {
  it("rejects non-isolated email fixtures and alternate targets", async () => {
    const m = new StatefulAuthProvider();
    expect(() => m.seed("real@example.com")).toThrow();
    await expect(
      m.handle({
        method: "GET",
        path: "https://untrusted.example.invalid/user",
      }),
    ).rejects.toThrow();
  });
  it("creates an unconfirmed synthetic identity and requires the correct one-time confirmation", async () => {
    const m = new StatefulAuthProvider();
    await call(m, "POST", "/auth/v1/signup", {
      email: EMAIL,
      password: INERT_PASSWORD,
    });
    expect(m.snapshot().users[0]?.confirmed).toBe(false);
    expect(
      (
        await call(m, "POST", "/auth/v1/token?grant_type=password", {
          email: EMAIL,
          password: INERT_PASSWORD,
        })
      ).status,
    ).toBe(400);
    const otp = m.mail(EMAIL, "email");
    expect(
      (await call(m, "POST", "/auth/v1/verify", { ...otp, type: "recovery" }))
        .status,
    ).toBe(400);
    expect((await call(m, "POST", "/auth/v1/verify", otp)).status).toBe(200);
    expect((await call(m, "POST", "/auth/v1/verify", otp)).status).toBe(400);
    expect(m.snapshot().users[0]?.confirmed).toBe(true);
  });
  it("enforces modeled owner filters and protected write columns", async () => {
    const m = new StatefulAuthProvider();
    const a = m.seed(EMAIL),
      b = m.seed(OTHER);
    const s = await session(m);
    expect(
      (
        await call(
          m,
          "GET",
          `/rest/v1/profiles?id=eq.${b.id}`,
          undefined,
          s.access_token,
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await call(
          m,
          "PATCH",
          `/rest/v1/profiles?id=eq.${a.id}`,
          { role: "admin" },
          s.access_token,
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await call(
          m,
          "GET",
          `/rest/v1/profiles?id=eq.${a.id}`,
          undefined,
          s.access_token,
        )
      ).status,
    ).toBe(200);
  });
  it("models optimistic conflict with zero affected rows", async () => {
    const m = new StatefulAuthProvider();
    const a = m.seed(EMAIL);
    const s = await session(m);
    const response = await call(
      m,
      "PATCH",
      `/rest/v1/profiles?id=eq.${a.id}&updated_at=eq.stale`,
      { display_name: "Attempt" },
      s.access_token,
    );
    expect(await response.json()).toEqual([]);
    expect(m.snapshot().users[0]?.profile?.display_name).toBe(
      "Isolated traveler",
    );
  });
  it("rotates and invalidates refresh tokens", async () => {
    const m = new StatefulAuthProvider();
    m.seed(EMAIL);
    const s = await session(m);
    const data = { refresh_token: s.refresh_token };
    expect(
      (await call(m, "POST", "/auth/v1/token?grant_type=refresh_token", data))
        .status,
    ).toBe(200);
    expect(
      (await call(m, "POST", "/auth/v1/token?grant_type=refresh_token", data))
        .status,
    ).toBe(400);
  });
  it("revokes refresh capability but deliberately models short-lived JWT survival after logout", async () => {
    const m = new StatefulAuthProvider();
    m.seed(EMAIL);
    const s = await session(m);
    await call(m, "POST", "/auth/v1/logout?scope=local", {}, s.access_token);
    expect(
      (
        await call(m, "POST", "/auth/v1/token?grant_type=refresh_token", {
          refresh_token: s.refresh_token,
        })
      ).status,
    ).toBe(400);
    expect(
      (await call(m, "GET", "/auth/v1/user", undefined, s.access_token)).status,
    ).toBe(200);
  });
  it("ordinary sessions cannot change a recovery password in the model", async () => {
    const m = new StatefulAuthProvider();
    m.seed(EMAIL);
    const s = await session(m);
    expect(
      (
        await call(
          m,
          "PUT",
          "/auth/v1/user",
          { password: INERT_PASSWORD },
          s.access_token,
        )
      ).status,
    ).toBe(403);
  });
  it("consumes recovery authorization before one password update", async () => {
    const m = new StatefulAuthProvider();
    m.seed(EMAIL);
    await call(m, "POST", "/auth/v1/recover", { email: EMAIL });
    const otp = m.mail(EMAIL, "recovery");
    const response = await call(m, "POST", "/auth/v1/verify", otp);
    const s = (await response.json()) as { access_token: string };
    expect(
      (
        await call(
          m,
          "PUT",
          "/auth/v1/user",
          { password: "Changed-inert-only-123" },
          s.access_token,
        )
      ).status,
    ).toBe(200);
    expect((await call(m, "POST", "/auth/v1/verify", otp)).status).toBe(400);
  });
  it("can drop an acknowledgement after a modeled write without recording credentials", async () => {
    const m = new StatefulAuthProvider();
    m.setFault("POST /auth/v1/signup", "drop-after");
    await expect(
      call(m, "POST", "/auth/v1/signup", {
        email: EMAIL,
        password: INERT_PASSWORD,
      }),
    ).rejects.toThrow();
    expect(m.snapshot().users.length).toBe(1);
    expect(JSON.stringify(m.snapshot()).includes(INERT_PASSWORD)).toBe(false);
    expect(JSON.stringify(m.events).includes(EMAIL)).toBe(false);
  });
  it("deterministically holds a provider response until an independent release", async () => {
    const m = new StatefulAuthProvider();
    m.seed(EMAIL);
    m.hold("POST /auth/v1/token");
    const pending = session(m);
    expect(m.snapshot().barrierEntered).toBe(true);
    m.release();
    expect(Boolean((await pending).access_token)).toBe(true);
  });
});
describe("connected harness containment", () => {
  it("requires explicit opt-in before network patching", () => {
    const run = spawnSync(
      process.execPath,
      ["--import", resolve("scripts/lib/connected-auth-network.mjs"), "-e", ""],
      {
        env: { ...process.env, GHUMNE_CONNECTED_AUTH_TEST: "0" },
        encoding: "utf8",
      },
    );
    expect(run.status).not.toBe(0);
  });
  it("blocks fetch, HTTP, HTTPS, TCP, TLS and DNS before external I/O", () => {
    const code = `import http from 'node:http'; import https from 'node:https'; import net from 'node:net'; import tls from 'node:tls'; import dns from 'node:dns';
      let rejected=0; for(const op of [()=>fetch('https://untrusted.example.invalid'),()=>http.get('http://untrusted.example.invalid'),()=>https.get('https://untrusted.example.invalid'),()=>net.connect({host:'203.0.113.1',port:443}),()=>tls.connect({host:'203.0.113.1',port:443}),()=>dns.lookup('untrusted.example.invalid',()=>{}),()=>dns.resolve('untrusted.example.invalid',()=>{})]) {try {await op();}catch {rejected++;}} if(rejected!==7)process.exit(1);`;
    const run = spawnSync(
      process.execPath,
      [
        "--import",
        pathToFileURL(resolve("scripts/lib/connected-auth-network.mjs")).href,
        "--input-type=module",
        "-e",
        code,
      ],
      {
        env: { ...process.env, GHUMNE_CONNECTED_AUTH_TEST: "1" },
        encoding: "utf8",
      },
    );
    expect(run.status, "all external operations rejected locally").toBe(0);
  });
  it("does not replace application handlers or include the test harness in runtime imports", () => {
    const spec = readFileSync(
      "src/tests/connected/auth-journeys.spec.ts",
      "utf8",
    );
    expect(spec.includes(".fulfill(")).toBe(false);
    const runner = readFileSync("scripts/test-connected-auth.mjs", "utf8");
    expect(runner.includes('".env.local"')).toBe(false);
    expect(runner.includes('status: "reviewed"')).toBe(true);
    expect(runner.includes("INERT_CONNECTED_TEST_ONLY")).toBe(true);
  });
});
