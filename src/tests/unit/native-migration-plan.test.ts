import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { parse } from "@libpg-query/parser";
import { describe, expect, it } from "vitest";

describe("held native001 history bookkeeping", () => {
  const path = "supabase/plans/001-native-ledger-after-apply.sql";
  it("permits only standard history initialization and one insert, with no migration replay or role/extension operations", async () => {
    const sql = readFileSync(path, "utf8");
    expect(createHash("sha256").update(sql).digest("hex")).toBe(
      "ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f",
    );
    const ast = await parse(sql);
    expect(ast.stmts!.map((entry) => Object.keys(entry.stmt!)[0])).toEqual([
      "TransactionStmt",
      "VariableSetStmt",
      "VariableSetStmt",
      "VariableSetStmt",
      "SelectStmt",
      "CreateSchemaStmt",
      "GrantStmt",
      "CreateStmt",
      "GrantStmt",
      "InsertStmt",
      "TransactionStmt",
    ]);
    expect(ast.stmts![0]!.stmt).toMatchObject({
      TransactionStmt: { kind: "TRANS_STMT_BEGIN" },
    });
    expect(ast.stmts!.at(-1)!.stmt).toMatchObject({
      TransactionStmt: { kind: "TRANS_STMT_COMMIT" },
    });
    const localSettings = ast.stmts!.flatMap(({ stmt }) =>
      stmt && "VariableSetStmt" in stmt ? [stmt.VariableSetStmt] : [],
    );
    expect(localSettings.map((setting) => setting.name)).toEqual([
      "search_path",
      "lock_timeout",
      "statement_timeout",
    ]);
    expect(localSettings.every((setting) => setting.is_local)).toBe(true);
    const schema = ast.stmts!.flatMap(({ stmt }) =>
      stmt && "CreateSchemaStmt" in stmt ? [stmt.CreateSchemaStmt] : [],
    )[0]!;
    expect(schema.schemaname).toBe("supabase_migrations");
    const table = ast.stmts!.flatMap(({ stmt }) =>
      stmt && "CreateStmt" in stmt ? [stmt.CreateStmt] : [],
    )[0]!;
    expect(table.relation).toMatchObject({
      schemaname: "supabase_migrations",
      relname: "schema_migrations",
    });
    const insert = ast.stmts!.flatMap(({ stmt }) =>
      stmt && "InsertStmt" in stmt ? [stmt.InsertStmt] : [],
    )[0]!;
    expect(insert.relation).toMatchObject({
      schemaname: "supabase_migrations",
      relname: "schema_migrations",
    });
    expect(insert.onConflictClause).toBeUndefined();
    function inspectCalls(value: unknown) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach(inspectCalls);
        return;
      }
      const node = value as Record<string, unknown>;
      const call = node.FuncCall as
        { funcname: { String: { sval: string } }[] } | undefined;
      if (call) {
        const parts = call.funcname.map((part) => part.String.sval);
        expect(
          parts.length === 1 ||
            (parts.length === 2 && parts[0] === "pg_catalog"),
        ).toBe(true);
        expect(["current_database", "current_setting", "count"]).toContain(
          parts.at(-1),
        );
      }
      Object.values(node).forEach(inspectCalls);
    }
    inspectCalls(ast);
  });

  it("records only001 with the exact reviewed source as inert history text", async () => {
    const ast = await parse(readFileSync(path, "utf8"));
    const insert = ast.stmts!.flatMap(({ stmt }) =>
      stmt && "InsertStmt" in stmt ? [stmt.InsertStmt] : [],
    )[0]!;
    const strings: string[] = [];
    function inspect(value: unknown) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach(inspect);
        return;
      }
      const node = value as Record<string, unknown>;
      const constant = node.A_Const as { sval?: { sval: string } } | undefined;
      if (constant?.sval) strings.push(constant.sval.sval);
      Object.values(node).forEach(inspect);
    }
    inspect(insert);
    expect(strings).toEqual([
      "202610200001",
      "identity",
      readFileSync("supabase/migrations/202610200001_identity.sql", "utf8"),
    ]);
    expect(createHash("sha256").update(strings[2]!).digest("hex")).toBe(
      "d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1",
    );
  });
});
