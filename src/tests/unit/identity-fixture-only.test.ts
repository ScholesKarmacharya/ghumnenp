import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parse, parsePlPgSQL } from "@libpg-query/parser";
import { describe, expect, it } from "vitest";

const file = "supabase/validation/identity-001-fixture-only-rollback.sql";
const source = readFileSync(file, "utf8");
const fixtureUuid =
  /^1d001002-0000-4000-8000-(00000000000[1-5]|00000000010[12])$/;

function visit(
  value: unknown,
  inspect: (node: Record<string, unknown>) => void,
) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value))
    return value.forEach((entry) => visit(entry, inspect));
  const node = value as Record<string, unknown>;
  inspect(node);
  Object.values(node).forEach((child) => visit(child, inspect));
}

function boundedPredicate(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const node = value as Record<string, unknown>;
  if (node.BoolExpr) {
    const expression = node.BoolExpr as { boolop: string; args: unknown[] };
    if (expression.boolop === "AND_EXPR")
      return expression.args.some(boundedPredicate);
    if (expression.boolop === "OR_EXPR")
      return expression.args.every(boundedPredicate);
    return false;
  }
  const expression = node.A_Expr as
    | {
        name?: { String: { sval: string } }[];
        lexpr?: { ColumnRef?: { fields: { String?: { sval: string } }[] } };
        rexpr?: {
          A_Const?: { sval?: { sval: string } };
          ColumnRef?: { fields: { String?: { sval: string } }[] };
        };
      }
    | undefined;
  return (
    expression?.name?.[0]?.String.sval === "=" &&
    ["id", "user_id"].includes(
      expression.lexpr?.ColumnRef?.fields.at(-1)?.String?.sval ?? "",
    ) &&
    (fixtureUuid.test(expression.rexpr?.A_Const?.sval?.sval ?? "") ||
      expression.rexpr?.ColumnRef?.fields[0]?.String?.sval === "actor")
  );
}

async function allMutationQueries() {
  const ast = await parse(source);
  const pl = await parsePlPgSQL(source);
  const queries: string[] = [];
  visit(pl, (node) => {
    const statement = node.PLpgSQL_stmt_execsql as
      { sqlstmt?: { PLpgSQL_expr?: { query?: string } } } | undefined;
    if (statement?.sqlstmt?.PLpgSQL_expr?.query)
      queries.push(statement.sqlstmt.PLpgSQL_expr.query);
    const dynamic = node.PLpgSQL_stmt_dynexecute as
      { query?: { PLpgSQL_expr?: { query?: string } } } | undefined;
    if (dynamic) expect(dynamic.query?.PLpgSQL_expr?.query).toBe("probe");
  });
  for (const [, query] of source.matchAll(/\$sql\$([\s\S]*?)\$sql\$/g))
    queries.push(query!);
  const statements = ast.stmts!.map((entry) => entry.stmt!);
  for (const query of queries)
    statements.push(...(await parse(query)).stmts!.map((entry) => entry.stmt!));
  return statements;
}

describe("fixture-only identity review, no database connection", () => {
  it("parses procedural/dynamic SQL and permits mutations only on four fixture tables", async () => {
    const statements = await allMutationQueries();
    let mutations = 0;
    for (const statement of statements) {
      const mutation =
        "InsertStmt" in statement
          ? statement.InsertStmt
          : "UpdateStmt" in statement
            ? statement.UpdateStmt
            : "DeleteStmt" in statement
              ? statement.DeleteStmt
              : undefined;
      if (!mutation) continue;
      mutations++;
      expect([
        "auth.users",
        "public.profiles",
        "public.user_roles",
        "public.audit_logs",
      ]).toContain(
        `${mutation.relation?.schemaname}.${mutation.relation?.relname}`,
      );
      if ("UpdateStmt" in statement || "DeleteStmt" in statement) {
        const predicate =
          "UpdateStmt" in statement
            ? statement.UpdateStmt.whereClause
            : statement.DeleteStmt.whereClause;
        expect(
          boundedPredicate(predicate),
          "Every UPDATE/DELETE must be bounded by a synthetic ID",
        ).toBe(true);
      }
      if ("InsertStmt" in statement)
        expect(statement.InsertStmt.onConflictClause).toBeUndefined();
      visit(mutation, (node) => {
        const constant = node.A_Const as
          { sval?: { sval: string } } | undefined;
        const text = constant?.sval?.sval;
        if (text && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(text))
          expect(fixtureUuid.test(text)).toBe(true);
      });
    }
    expect(mutations).toBeGreaterThan(20);
    expect(source).toMatch(
      /foreach actor in array array\[\s*'1d001002-[\s\S]*?'1d001002-[\s\S]*?'1d001002-/,
    );
  });

  it("has only two repeatable-read rollback transactions and no commit/DDL/network/sequence escape", async () => {
    const ast = await parse(source);
    const transactions = ast.stmts!.flatMap((entry) =>
      entry.stmt && "TransactionStmt" in entry.stmt
        ? [entry.stmt.TransactionStmt]
        : [],
    );
    expect(transactions.map((entry) => entry.kind)).toEqual([
      "TRANS_STMT_BEGIN",
      "TRANS_STMT_ROLLBACK",
      "TRANS_STMT_BEGIN",
      "TRANS_STMT_ROLLBACK",
    ]);
    expect(source.match(/begin isolation level repeatable read/g)).toHaveLength(
      2,
    );
    expect(source).toContain(
      "begin isolation level repeatable read read only;",
    );
    expect(source.replace(/--[^\n]*/g, "")).not.toMatch(
      /\b(commit|create|alter|drop|truncate|copy|nextval|setval|dblink|pg_notify|lo_export|vacuum)\b/i,
    );
    expect(source).not.toMatch(/^\s*\\/m);
    expect(source).not.toMatch(/\b(?:net|http|dblink)\s*\./i);
  });

  it("requires isolated opt-in, known identity state/source and bounded shared-database exposure", () => {
    const guard = source.slice(0, source.indexOf("insert into auth.users"));
    expect(guard).toContain("ghumne.allow_identity_fixture_only");
    expect(guard).toContain("version='202610200001' and name='identity'");
    expect(guard).toContain("row_security_active('auth.users'::regclass)");
    expect(guard).toContain(
      "Other active/unknown client activity or transaction",
    );
    expect(guard).toContain("Default/generated expressions changed");
    expect(guard).toContain(
      "Identity helper source/owner/language/search path differs",
    );
    expect(source).toContain("set local transaction_timeout = '90s'");
    expect(source).toContain("set local lock_timeout = '5s'");
    expect(source).not.toMatch(
      /\block table\b|pg_(?:try_)?advisory|pg_cancel_backend|pg_terminate_backend|session_replication_role\s*=/i,
    );
    expect(source).toContain("Configuration UPDATE behavior is DEFERRED");
  });

  it("keeps the original held suite unchanged", () => {
    expect(createHash("sha256").update(source).digest("hex")).toBe(
      "cbc749aa742e5dce66632c823d505b7d730dabbeeb8c3962e66fae492c96d06f",
    );
    expect(
      createHash("sha256")
        .update(readFileSync("supabase/validation/identity-001-rollback.sql"))
        .digest("hex"),
    ).toBe("1b47e863140579af145b17aaed8e2770a2ab41d3b4eaab5cb8b068eddf35a679");
  });
});
