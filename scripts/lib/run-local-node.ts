import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { testOutputDir } from "./playwright-output.ts";
export function runLocalNode(
  args: string[],
  {
    env,
    log,
    echo = true,
    cwd,
  }: {
    env: Record<string, string | undefined>;
    log?: string;
    echo?: boolean;
    cwd?: string;
  },
) {
  if (
    args[0]
      ?.replaceAll("\\", "/")
      .endsWith("node_modules/@playwright/test/cli.js") &&
    args[1] === "test"
  ) {
    const outputs: string[] = [];
    for (let index = 2; index < args.length; index++) {
      const arg = args[index]!;
      if (arg.startsWith("--output="))
        outputs.push(arg.slice("--output=".length));
      if (arg === "--output") outputs.push(args[++index] ?? "");
    }
    if (!outputs.length)
      throw new Error("An explicit guarded Playwright output leaf is required");
    for (const output of outputs) testOutputDir(output);
  }
  const result = spawnSync(process.execPath, args, {
    cwd,
    env: { NODE_ENV: "test", ...env },
    shell: false,
    windowsHide: true,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  const output = (result.stdout ?? "") + (result.stderr ?? "");
  if (log) writeFileSync(log, output);
  if (echo) process.stdout.write(output);
  if (result.error)
    process.stdout.write("Local Node command could not complete\n");
  return {
    ...result,
    exitCode:
      result.status !== null && !result.error && !result.signal
        ? result.status
        : 1,
    output,
  };
}
