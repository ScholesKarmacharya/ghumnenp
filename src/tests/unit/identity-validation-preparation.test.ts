import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parse, parsePlPgSQL } from "@libpg-query/parser";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  "supabase/validation/identity-001-rollback.sql",
  "utf8",
);

describe("held identity validation preparation (offline only)", () => {
  it("has no commit or object/permission DDL and rolls both transactions back", async () => {
    const ast = await parse(sql);
    await parsePlPgSQL(sql);
    const statements = ast.stmts!.map((entry) => entry.stmt!);
    for (const statement of statements) {
      expect([
        "TransactionStmt",
        "VariableSetStmt",
        "DoStmt",
        "InsertStmt",
        "SelectStmt",
      ]).toContain(Object.keys(statement)[0]);
    }
    const transactions = statements.flatMap((statement) =>
      "TransactionStmt" in statement ? [statement.TransactionStmt] : [],
    );
    expect(transactions.map((statement) => statement.kind)).toEqual([
      "TRANS_STMT_BEGIN",
      "TRANS_STMT_ROLLBACK",
      "TRANS_STMT_BEGIN",
      "TRANS_STMT_ROLLBACK",
    ]);
    expect(transactions[2]!.options).toMatchObject([
      {
        DefElem: {
          defname: "transaction_read_only",
          arg: { A_Const: { ival: { ival: 1 } } },
        },
      },
    ]);
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(
      /\b(?:create|alter|drop|truncate|grant|revoke|commit|prepare\s+transaction)\b/i,
    );
  });

  it("requires explicit opt-in, pristine identity state and only 001 history before fixtures", () => {
    const guard = sql.slice(0, sql.indexOf("insert into auth.users"));
    expect(guard).toContain("ghumne.allow_identity_validation");
    expect(guard).toContain("version='202610200001'");
    expect(guard).toContain(
      "d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1",
    );
    for (const table of [
      "auth.users",
      "public.profiles",
      "public.user_roles",
      "public.audit_logs",
    ])
      expect(guard).toContain(`exists(select 1 from ${table})`);
    expect(guard).toContain("to_regclass('public.agencies') is not null");
    expect(guard).toContain("tgrelid='public.audit_logs'::regclass");
    expect(sql).not.toMatch(
      /disable\s+(?:trigger|row)|row_security\s*=\s*off|session_replication_role/i,
    );
  });

  it("uses only ordinary API roles for assertions and parses every dynamic negative DML probe", async () => {
    const ast = await parse(sql);
    const roles = ast.stmts!.flatMap((entry) => {
      const statement = entry.stmt;
      return statement &&
        "VariableSetStmt" in statement &&
        statement.VariableSetStmt.name === "role"
        ? [statement.VariableSetStmt]
        : [];
    });
    for (const role of roles) {
      if (role.kind === "VAR_RESET") continue;
      expect(role.is_local).toBe(true);
      const argument = role.args?.[0];
      expect(["anon", "authenticated"]).toContain(
        argument && "A_Const" in argument
          ? argument.A_Const.sval?.sval
          : undefined,
      );
    }
    const probes = [...sql.matchAll(/\$sql\$([\s\S]*?)\$sql\$/g)];
    expect(probes.length).toBeGreaterThan(10);
    for (const [, probe] of probes) {
      const parsed = await parse(probe!);
      expect(parsed.stmts).toHaveLength(1);
      expect([
        "InsertStmt",
        "UpdateStmt",
        "DeleteStmt",
        "SelectStmt",
      ]).toContain(Object.keys(parsed.stmts![0]!.stmt!)[0]);
    }
    expect(sql).toContain("exception when insufficient_privilege then null");
    expect(sql).toContain("exception when foreign_key_violation then null");
  });

  it("preserves the reviewed applied source, 002 source and all 210 deferred assertion bytes", () => {
    const pinned = {
      "supabase/validation/identity-001-rollback.sql":
        "1b47e863140579af145b17aaed8e2770a2ab41d3b4eaab5cb8b068eddf35a679",
      "supabase/migrations/202610200001_identity.sql":
        "d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1",
      "supabase/migrations/202610200002_agencies_subscriptions.sql":
        "31e1380239e820e997cc00c5160d7dff222f908a7fbe499e4178633049c2b38a",
      "supabase/tests/0001_marketplace.test.sql":
        "90d178d90e90a2404239864f6f555adaa08027eaecee7304eb4c975ba516c09a",
      "supabase/tests/0002_pricing_boundaries.test.sql":
        "d4ded2b95401f7db7f2ab7be7ac26b830a72829313f4b2d2a81e9a353f36901e",
    };
    for (const [file, digest] of Object.entries(pinned))
      expect(
        createHash("sha256").update(readFileSync(file)).digest("hex"),
        file,
      ).toBe(digest);
  });

  it("fingerprints each deployed helper against the actual 001 source without returning its body", async () => {
    const source = await parse(
      readFileSync("supabase/migrations/202610200001_identity.sql", "utf8"),
    );
    const snapshot = readFileSync(
      "supabase/preflight/hosted-identity-safety-read-only.sql",
      "utf8",
    );
    let functions = 0;
    for (const entry of source.stmts!) {
      if (!entry.stmt || !("CreateFunctionStmt" in entry.stmt)) continue;
      const declaration = entry.stmt.CreateFunctionStmt;
      const option = declaration.options?.find(
        (item) => "DefElem" in item && item.DefElem.defname === "as",
      );
      if (!option || !("DefElem" in option))
        throw new Error("Missing source body");
      const bodyArg = option.DefElem.arg;
      if (!bodyArg || !("List" in bodyArg))
        throw new Error("Missing source list");
      const bodyNode = bodyArg.List.items?.[0];
      if (!bodyNode || !("String" in bodyNode))
        throw new Error("Missing source text");
      const digest = createHash("sha256")
        .update(bodyNode.String.sval!)
        .digest("hex");
      expect(snapshot).toContain(digest);
      expect(
        readFileSync(
          "supabase/validation/identity-001-fixture-only-rollback.sql",
          "utf8",
        ),
      ).toContain(digest);
      functions++;
    }
    expect(functions).toBe(5);
  });
});
