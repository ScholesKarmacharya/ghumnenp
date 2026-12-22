import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
describe("V3 development test resources close without forcing success", () => {
  it("closes new owned watchers, preserves a preexisting watcher and exits naturally", () => {
    mkdirSync(resolve("test-results"), { recursive: true });
    const directory = mkdtempSync(
      resolve("test-results/test-infrastructure-watchers-"),
    );
    const moduleUrl = pathToFileURL(
      resolve("scripts/lib/owned-development-watchers.mjs"),
    ).href;
    const code = `import fs from 'node:fs'; import assert from 'node:assert/strict'; import {ownDevelopmentWatchers} from ${JSON.stringify(moduleUrl)};
      const dir=process.argv[1];const preexisting=fs.watch(dir);const close=ownDevelopmentWatchers();fs.watch(dir);fs.watch(dir);
      const result=await close();assert.deepEqual(result,{closedWatchers:2,remainingWatchers:0});
      await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Preexisting watcher was affected')),3000);preexisting.once('change',()=>{clearTimeout(timer);resolve();});fs.writeFileSync(dir+'/proof.txt','local watcher evidence');});
      preexisting.close();assert.throws(()=>fs.watch(dir),/after cleanup began/);console.log('owned-watchers-closed');`;
    const run = spawnSync(
      process.execPath,
      ["--input-type=module", "-e", code, directory],
      {
        env: {
          ...process.env,
          GHUMNE_V3_DEVELOPMENT: "1",
          GHUMNE_OFFLINE_VERIFICATION: "1",
        },
        encoding: "utf8",
        timeout: 6000,
        windowsHide: true,
        shell: false,
      },
    );
    expect(run.error).toBeUndefined();
    expect(run.signal).toBeNull();
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toContain("owned-watchers-closed");
  });
  it("refuses installation outside the explicit offline development test", () => {
    const moduleUrl = pathToFileURL(
      resolve("scripts/lib/owned-development-watchers.mjs"),
    ).href;
    const run = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `import {ownDevelopmentWatchers} from ${JSON.stringify(moduleUrl)};ownDevelopmentWatchers();`,
      ],
      {
        env: {
          ...process.env,
          GHUMNE_V3_DEVELOPMENT: "0",
          GHUMNE_OFFLINE_VERIFICATION: "1",
        },
        encoding: "utf8",
        timeout: 3000,
        windowsHide: true,
        shell: false,
      },
    );
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain(
      "Explicit offline development test scope required",
    );
  });
});
