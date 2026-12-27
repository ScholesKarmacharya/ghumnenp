import { readFileSync, readdirSync } from "node:fs";
import { parse } from "@libpg-query/parser";
import { describe, expect, it } from "vitest";

describe("hosted database inspection stays read-only", () => {
  it.each(
    readdirSync("supabase/preflight").filter((file) => file.endsWith(".sql")),
  )(
    "%s permits only reviewed bounded reads inside a rolled-back read-only transaction",
    async (file) => {
      const sql = readFileSync(`supabase/preflight/${file}`, "utf8");
      const ast = await parse(sql);
      const statements = ast.stmts!.map((entry) => entry.stmt!);
      const selects = statements.flatMap((statement) =>
        "SelectStmt" in statement ? [statement.SelectStmt] : [],
      );
      const post001Only = file === "hosted-001-post-read-only.sql";
      const dependenciesOnly = file === "hosted-001-dependencies-read-only.sql";
      const backupOnly = file === "hosted-backup-read-only.sql";
      const ledgerPreOnly = file === "hosted-001-ledger-pre-read-only.sql";
      const ledgerPostOnly = file === "hosted-001-ledger-post-read-only.sql";
      const identity002Only = file === "hosted-identity-002-read-only.sql";
      const identitySafetyOnly =
        file === "hosted-identity-safety-read-only.sql";
      const identityActivityOnly =
        file === "hosted-identity-activity-read-only.sql";
      const authApiCleanupOnly =
        file === "hosted-auth-api-cleanup-read-only.sql";
      const sourceFingerprintOnly = identitySafetyOnly || authApiCleanupOnly;
      const summaryOnly =
        file === "hosted-summary-read-only.sql" ||
        post001Only ||
        dependenciesOnly ||
        backupOnly ||
        ledgerPreOnly ||
        ledgerPostOnly ||
        identity002Only ||
        identitySafetyOnly ||
        identityActivityOnly ||
        authApiCleanupOnly;
      const cteNames = new Set(
        summaryOnly
          ? selects
              .flatMap((statement) => statement.withClause?.ctes ?? [])
              .flatMap((entry) =>
                "CommonTableExpr" in entry
                  ? [entry.CommonTableExpr.ctename]
                  : [],
              )
          : [],
      );
      expect(statements[0]).toMatchObject({
        TransactionStmt: {
          kind: "TRANS_STMT_BEGIN",
          options: [
            {
              DefElem: {
                defname: "transaction_read_only",
                arg: { A_Const: { ival: { ival: 1 } } },
              },
            },
          ],
        },
      });
      expect(statements.at(-1)).toMatchObject({
        TransactionStmt: { kind: "TRANS_STMT_ROLLBACK" },
      });
      const functions = new Set([
        "current_database",
        "current_setting",
        "has_schema_privilege",
        "to_regclass",
        "to_regprocedure",
        "pg_get_userbyid",
        "pg_get_function_identity_arguments",
        "pg_options_to_table",
        "to_jsonb",
        "count",
        ...(dependenciesOnly ? ["format_type", "jsonb_object_agg"] : []),
        ...(ledgerPostOnly
          ? [
              "format_type",
              "pg_get_constraintdef",
              "cardinality",
              "array_ndims",
              "array_lower",
              "array_upper",
              "octet_length",
              "convert_to",
              "encode",
              "sha256",
            ]
          : []),
        ...(backupOnly ? ["pg_database_size"] : []),
        ...(identityActivityOnly ? ["pg_backend_pid"] : []),
        ...(authApiCleanupOnly
          ? [
              "format_type",
              "pg_get_constraintdef",
              "pg_get_expr",
              "encode",
              "sha256",
              "convert_to",
            ]
          : []),
        ...(identitySafetyOnly
          ? [
              "encode",
              "sha256",
              "convert_to",
              "pg_get_expr",
              "pg_get_triggerdef",
              "pg_get_ruledef",
              "has_sequence_privilege",
            ]
          : []),
        ...(summaryOnly
          ? [
              "has_table_privilege",
              "has_database_privilege",
              "has_language_privilege",
              "has_function_privilege",
              "has_column_privilege",
              "row_security_active",
              "jsonb_build_object",
              "jsonb_agg",
              "bool_and",
            ]
          : []),
      ]);
      function inspect(value: unknown, ancestors: string[] = []) {
        if (!value || typeof value !== "object") return;
        if (Array.isArray(value)) {
          value.forEach((entry) => inspect(entry, ancestors));
          return;
        }
        const node = value as Record<string, unknown>;
        const inspectedColumn = node.ColumnRef as
          { fields: { String?: { sval: string } }[] } | undefined;
        if (inspectedColumn) {
          expect([
            "rolpassword",
            "subconninfo",
            "srvoptions",
            "umoptions",
            "probin",
          ]).not.toContain(inspectedColumn.fields.at(-1)?.String?.sval);
          if (inspectedColumn.fields.at(-1)?.String?.sval === "prosrc") {
            expect(
              sourceFingerprintOnly,
              "Only safety snapshots may fingerprint source",
            ).toBe(true);
            expect(
              ancestors.slice(-3),
              "Function bodies must stay inside the SHA256 envelope",
            ).toEqual(["encode", "sha256", "convert_to"]);
          }
        }
        const presenceOnly = file === "hosted-data-presence-read-only.sql";
        if (presenceOnly) {
          expect(
            node,
            "Presence probes must not retrieve record columns",
          ).not.toHaveProperty("ColumnRef");
          expect(
            node,
            "Presence probes must not call functions",
          ).not.toHaveProperty("FuncCall");
        }
        if (node.RangeVar) {
          const relation = node.RangeVar as {
            schemaname?: string;
            relname: string;
          };
          if (presenceOnly) {
            expect([
              "auth.users",
              "storage.objects",
              "storage.buckets",
            ]).toContain(`${relation.schemaname}.${relation.relname}`);
          } else if (
            identitySafetyOnly &&
            ["public", "auth", "storage"].includes(relation.schemaname ?? "")
          ) {
            expect([
              "public.profiles",
              "public.user_roles",
              "public.audit_logs",
              "public.marketplace_settings",
              "public.retention_policies",
              "auth.users",
              "auth.identities",
              "auth.sessions",
              "auth.refresh_tokens",
              "storage.buckets",
              "storage.objects",
            ]).toContain(`${relation.schemaname}.${relation.relname}`);
          } else if (identity002Only && relation.schemaname === "public") {
            expect(["profiles", "user_roles", "audit_logs"]).toContain(
              relation.relname,
            );
          } else if (post001Only && relation.schemaname === "public") {
            expect(["marketplace_settings", "retention_policies"]).toContain(
              relation.relname,
            );
          } else if (
            ledgerPostOnly &&
            relation.schemaname === "supabase_migrations"
          ) {
            expect(relation.relname).toBe("schema_migrations");
          } else if (summaryOnly && !relation.schemaname) {
            expect(
              cteNames.has(relation.relname),
              "Only declared read-only CTE names may be unqualified",
            ).toBe(true);
          } else {
            expect([
              "pg_catalog",
              "information_schema",
              ...(!summaryOnly ? ["supabase_migrations"] : []),
            ]).toContain(relation.schemaname);
          }
        }
        let childAncestors = ancestors;
        if (node.FuncCall) {
          const call = node.FuncCall as {
            funcname: { String: { sval: string } }[];
          };
          const parts = call.funcname.map((name) => name.String.sval);
          childAncestors = [...ancestors, parts.at(-1)!];
          if (
            sourceFingerprintOnly &&
            ["pg_get_expr", "pg_get_triggerdef", "pg_get_ruledef"].includes(
              parts.at(-1)!,
            )
          ) {
            expect(
              ancestors.slice(-3),
              "Object definitions may only be returned as fingerprints",
            ).toEqual(["encode", "sha256", "convert_to"]);
          }
          if (identitySafetyOnly && parts.at(-1) === "to_jsonb") {
            expect(
              ancestors.slice(-4),
              "Complete configuration records stay inside the SHA256 envelope",
            ).toEqual(["encode", "sha256", "convert_to", "jsonb_agg"]);
          }
          expect(
            parts.length === 1 ||
              (parts.length === 2 && parts[0] === "pg_catalog"),
          ).toBe(true);
          expect(
            functions.has(parts.at(-1)!),
            `unreviewed function ${parts.join(".")}`,
          ).toBe(true);
        }
        for (const [key, child] of Object.entries(node)) {
          expect(
            key,
            "No nested DDL/DML, procedural execution or row locks in preflight",
          ).not.toMatch(
            /^(InsertStmt|UpdateStmt|DeleteStmt|MergeStmt|Create.*Stmt|Alter.*Stmt|DropStmt|DoStmt|CallStmt|CopyStmt|intoClause|lockingClause)$/,
          );
          inspect(child, childAncestors);
        }
      }
      for (const statement of statements.slice(1, -1)) {
        expect(["VariableSetStmt", "SelectStmt"]).toContain(
          Object.keys(statement)[0],
        );
        if ("VariableSetStmt" in statement) {
          expect([
            "statement_timeout",
            "lock_timeout",
            "search_path",
          ]).toContain(statement.VariableSetStmt.name);
          expect(statement.VariableSetStmt.is_local).toBe(true);
        }
        inspect(statement);
      }
      expect(sql).toContain("set local statement_timeout");
      expect(sql).toContain("set local lock_timeout");
      expect(sql).toContain("set local search_path = pg_catalog;");
    },
  );

  it("summary, presence, post-001 and bookkeeping scripts each expose exactly one result row", async () => {
    for (const file of [
      "hosted-summary-read-only.sql",
      "hosted-data-presence-read-only.sql",
      "hosted-001-post-read-only.sql",
      "hosted-001-dependencies-read-only.sql",
      "hosted-backup-read-only.sql",
      "hosted-001-ledger-pre-read-only.sql",
      "hosted-001-ledger-post-read-only.sql",
      "hosted-identity-002-read-only.sql",
      "hosted-identity-safety-read-only.sql",
      "hosted-identity-activity-read-only.sql",
      "hosted-auth-api-cleanup-read-only.sql",
    ]) {
      const ast = await parse(
        readFileSync(`supabase/preflight/${file}`, "utf8"),
      );
      const selects = ast.stmts!.flatMap((entry) =>
        entry.stmt && "SelectStmt" in entry.stmt ? [entry.stmt.SelectStmt] : [],
      );
      expect(selects, file).toHaveLength(1);
      // Scalar EXISTS/aggregate subqueries belong inside this single outer row.
      expect(selects[0]!.fromClause).toBeUndefined();
      expect(selects[0]!.op).toBe("SETOP_NONE");
      const columns = selects[0]!.targetList!.flatMap((entry) =>
        "ResTarget" in entry ? [entry.ResTarget] : [],
      );
      if (file !== "hosted-data-presence-read-only.sql") {
        expect(columns).toHaveLength(1);
        expect(columns[0]!.name).toBe(
          file === "hosted-summary-read-only.sql"
            ? "preflight_summary"
            : file === "hosted-001-dependencies-read-only.sql"
              ? "migration_001_dependencies"
              : file === "hosted-backup-read-only.sql"
                ? "backup_preflight"
                : file === "hosted-001-ledger-pre-read-only.sql"
                  ? "migration_001_ledger_precheck"
                  : file === "hosted-001-ledger-post-read-only.sql"
                    ? "migration_001_ledger_review"
                    : file === "hosted-identity-002-read-only.sql"
                      ? "identity_002_precheck"
                      : file === "hosted-identity-safety-read-only.sql"
                        ? "identity_safety_snapshot"
                        : file === "hosted-identity-activity-read-only.sql"
                          ? "identity_activity_snapshot"
                          : file === "hosted-auth-api-cleanup-read-only.sql"
                            ? "auth_api_cleanup_review"
                            : "migration_001_review",
        );
        expect(columns[0]!.val).toMatchObject({
          FuncCall: {
            funcname: [
              { String: { sval: "pg_catalog" } },
              { String: { sval: "jsonb_build_object" } },
            ],
          },
        });
      } else {
        expect(columns).toHaveLength(3);
        for (const column of columns) {
          expect(column.val).toMatchObject({
            SubLink: { subLinkType: "EXISTS_SUBLINK" },
          });
        }
      }
    }
  });

  it("dependency inspection restricts setting values and omits credential-bearing catalogs/columns", async () => {
    const ast = await parse(
      readFileSync(
        "supabase/preflight/hosted-001-dependencies-read-only.sql",
        "utf8",
      ),
    );
    const allowedSettings = new Set([
      "search_path",
      "check_function_bodies",
      "row_security",
      "session_replication_role",
      "default_transaction_read_only",
      "transaction_read_only",
      "statement_timeout",
      "lock_timeout",
      "idle_in_transaction_session_timeout",
      "server_encoding",
    ]);
    let settingFilters = 0;
    function inspect(value: unknown, functions: string[] = []) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach((child) => inspect(child, functions));
        return;
      }
      const node = value as Record<string, unknown>;
      const call = node.FuncCall as
        { funcname: { String: { sval: string } }[] } | undefined;
      const path = call
        ? [...functions, call.funcname.at(-1)!.String.sval]
        : functions;
      const relation = node.RangeVar as { relname: string } | undefined;
      if (relation) {
        expect([
          "pg_authid",
          "pg_subscription",
          "pg_user_mapping",
          "pg_foreign_server",
        ]).not.toContain(relation.relname);
      }
      const column = node.ColumnRef as
        { fields: { String?: { sval: string } }[] } | undefined;
      if (column) {
        const leaf = column.fields.at(-1)?.String?.sval;
        expect([
          "prosrc",
          "probin",
          "rolpassword",
          "subconninfo",
          "umoptions",
          "srvoptions",
        ]).not.toContain(leaf);
        if (leaf === "proconfig" || leaf === "setconfig")
          expect(path.at(-1)).toBe("pg_options_to_table");
      }
      const select = node.SelectStmt as
        | {
            fromClause?: {
              RangeVar?: { relname: string };
              RangeFunction?: unknown;
            }[];
            whereClause?: {
              A_Expr?: {
                kind: string;
                name: { String: { sval: string } }[];
                lexpr: {
                  ColumnRef: { fields: { String: { sval: string } }[] };
                };
                rexpr: {
                  A_Const?: { sval: { sval: string } };
                  List?: { items: { A_Const: { sval: { sval: string } } }[] };
                };
              };
            };
          }
        | undefined;
      if (
        select?.fromClause?.some(
          (from) =>
            from.RangeVar?.relname === "pg_settings" || from.RangeFunction,
        )
      ) {
        const filter = select.whereClause?.A_Expr;
        expect(filter).toBeDefined();
        expect(["AEXPR_IN", "AEXPR_OP"]).toContain(filter!.kind);
        expect(filter!.name).toEqual([{ String: { sval: "=" } }]);
        expect(["name", "option_name"]).toContain(
          filter!.lexpr.ColumnRef.fields.at(-1)!.String.sval,
        );
        const names = filter!.rexpr.List?.items.map(
          (item) => item.A_Const.sval.sval,
        ) ?? [filter!.rexpr.A_Const!.sval.sval];
        expect(names.length).toBeGreaterThan(0);
        for (const name of names) expect(allowedSettings.has(name)).toBe(true);
        settingFilters++;
      }
      Object.values(node).forEach((child) => inspect(child, path));
    }
    inspect(ast);
    expect(settingFilters).toBe(3);
  });

  it("post-001 configuration reads require RLS not to apply without changing RLS", async () => {
    const ast = await parse(
      readFileSync("supabase/preflight/hosted-001-post-read-only.sql", "utf8"),
    );
    let guardedReads = 0;
    function inspect(value: unknown, condition?: unknown) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach((child) => inspect(child, condition));
        return;
      }
      const node = value as Record<string, unknown>;
      if (node.CaseWhen) {
        const branch = node.CaseWhen as { expr: unknown; result: unknown };
        inspect(branch.expr, condition);
        inspect(branch.result, branch.expr);
        return;
      }
      if (node.RangeVar) {
        const relation = node.RangeVar as {
          schemaname?: string;
          relname: string;
        };
        if (relation.schemaname === "public") {
          expect(condition).toMatchObject({
            BoolExpr: {
              boolop: "NOT_EXPR",
              args: [
                {
                  FuncCall: {
                    funcname: [
                      { String: { sval: "pg_catalog" } },
                      { String: { sval: "row_security_active" } },
                    ],
                    args: [
                      {
                        TypeCast: {
                          arg: {
                            A_Const: {
                              sval: { sval: `public.${relation.relname}` },
                            },
                          },
                        },
                      },
                    ],
                  },
                },
              ],
            },
          });
          guardedReads += 1;
        }
      }
      Object.values(node).forEach((child) => inspect(child, condition));
    }
    inspect(ast);
    expect(guardedReads).toBe(5);
  });
});
