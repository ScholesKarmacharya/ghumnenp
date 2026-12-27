# Ghumne Auth-only release candidate — 23 October 2026

**Local candidate GO; deployment NO-GO.** No staging, commit, push, deployment, Supabase setting/template change, real Auth/API test, email, cleanup or migration is authorized by this note.

Base source: **668304208b077589d931d9109b26d511db26b85e** in ScholesKarmacharya/ghumnenp. Target Vercel project: ghumnenp / `prj_ohYkviH1cB5sUqED2rCu6jmzxTFx` / beastkarma2060-4797s-projects / `https://ghumnenp.vercel.app`. Supabase target: **enyfguwoqhcprqeuhain** only.

## Application scope

This patch adds email confirmation and the session proxy to the base application. It includes the confirmation page/client/POST handler, pinned origin/token/redirect policy, request-scoped SSR cookies, redacted Auth transport, proxy wiring, one optional BrandLink prefetch prop, development Auth-URL log suppression and deployment-upload exclusions. Two unit-test files, an Auth-only Playwright configuration/spec, two proposed email templates and this note accompany it. Dependencies and package scripts remain exactly at the base commit.

**Candidate-specific integration correction:** the base has no `/packages` route. Confirmation therefore defaults to and permits **`/` only**, with the client and tests adapted accordingly. Explicit `/packages` and arbitrary destinations are rejected. The proposed email templates already omit a `next` parameter and their tested contract now resolves to `/`. This avoids importing unrelated marketplace routes. The broader development tree retains its previous destination behavior; do not stage it as a substitute for the candidate bytes.

No homepage/marketplace/pricing/navigation/photography draft changes, lifecycle Auth/API harness, cleanup/role fixtures, SQL changes, ledger source, private env files or generated artifacts are part of the patch. Previously committed migration drafts remain in base unchanged; the release adds/modifies **zero SQL files** and runs none. Existing configuration validation, empty database type boundary, shared UI, CSS/tokens/fonts and package lock are inherited without changes. No agency, admin, traveler-dashboard or live-query functionality is activated.

## Local validation and limits

An ignored filesystem export of the exact base commit was overlaid with only the selected files. It has no `.git`, branch or index. Installed locked dependencies are reused through a local `node_modules` junction; no install or dependency change occurred. Validation used an inert publishable-key fixture, never the saved Vercel value. Node external networking was blocked; valid browser confirmation responses were intercepted locally. No real token, user or session was used.

| Candidate check           | Actual result                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Complete unit suite       | **188 passed, 10 files**, including mocked Auth transport/route/proxy and baseline regressions                                                       |
| Strict TypeScript         | Route type generation and `tsc --noEmit` passed                                                                                                      |
| Lint                      | Full candidate ESLint passed, zero warnings                                                                                                          |
| Production build          | Default Next.js 16.3.8 **Turbopack build passed**; homepage, confirmation routes and baseline preview only                                           |
| Local production browsers | **9 passed, exit 0**: 8 confirmation security/state/accessibility checks and 1 baseline homepage/preview check                                       |
| Isolation/content checks  | Exact selected delta; no missing base files, SQL changes, private env files or parent application-source references in build traces                  |
| Credential/token audit    | No private-key/provider-error/token-canary matches in 17 built client JS files; selected source credential-pattern scan passed with heuristic limits |

Security regressions cover fragment removal and no GET consumption, bounded token/body/type handling, exact Origin and redirect checks, explicit one-shot submission, expired/invalid/uncertain states, safe error messages, session-cookie staging/refresh/privacy and SDK error redaction. Browser scans include keyboard/state behavior, mobile overflow and axe accessibility checks. These results **do not validate real Auth/JWT/RLS/API authorization**, delivered emails, infrastructure logging, production cookies or recovery.

Next inferred the outer workspace root because the nested export shares installed dependencies. The production build still completed with no traced parent application files; dependency reuse and that warning are recorded limitations, not a clean dependency-install certification. A future release must use the pinned source in an independent checkout with its own lockfile installation. The first sandboxed browser run completed nine assertions but hung during teardown and was terminated; the complete rerun with normal local Windows child-process permissions passed in 9.3 seconds. No assertion was skipped or weakened.

From an independent candidate checkout with dependencies installed from the unchanged lockfile, the source checks are:

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
node node_modules/@playwright/test/cli.js test --config=playwright.auth.config.ts
```

Use private local configuration or explicitly inert build fixtures as appropriate; never dump env values. The recorded isolated run additionally used an external-network guard. Do not run Supabase connectivity scripts, hosted fixtures, lifecycle harness or cleanup as part of these checks. Generated `.next`, receipts, screenshots and test results are excluded from release staging/upload.

## Configuration and activation gates

Exactly two public application names are required: `NEXT_PUBLIC_SUPABASE_URL` (the exact Ghumne HTTPS API origin) and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (an existing Publishable key from that project). No service-role/secret key, PostgreSQL password, SMTP credential or harness credential belongs in this app configuration. Owner confirms both names in Vercel Project scope, Production only. Masked saved values/project provenance are still unverified. A Ghumne-only GET using the existing local CLI credential returned **403** before environment values were retrieved; no login/refresh, env pull, replacement or hosted write followed.

Proposed later Supabase settings: Site URL `https://ghumnenp.vercel.app`, exact redirect `https://ghumnenp.vercel.app/auth/confirm`, optional development-only `http://localhost:3000/auth/confirm`. No wildcard/Preview origin is accepted. The deployed proposal is `templates/confirm-signup.html`; it uses the fixed canonical `/auth/confirm#token_hash={{ .TokenHash }}&type=email` fragment contract and no `.ConfirmationURL`/untrusted `.RedirectTo`. `templates/confirm-signup-local.html` is a mutually exclusive development alternative. **Neither template nor dashboard setting is applied by a code release.** Deploy route code before any separately approved email activation.

The proxy refreshes sessions and applies transport/cache boundaries; it is not an authorization guard. SSR cookies are host-only, Secure on HTTPS, SameSite=Lax and accessible to the browser SDK, not HttpOnly. This is not a full login/logout/account-management interface. Infrastructure query/body/header redaction, team/third-party integrations, routing/cache/forwarding, exact protection coverage, Git auto-deployment rules and retained rollback eligibility remain unresolved. Standard Authentication does not establish a private canonical Production host. No project Drains does not exclude other capture.

Current dashboard identifiers Ht9b2fDnY and EDAKWuTDF both show short source 6683042; full deployed SHAs/immutable URLs/eligibility remain unverified. Preserve the current retained release as the proposed fallback after promotion. Rollback cannot undo Supabase settings, emails, sessions or data; an old build may lack the confirmation route. SMTP/recipient restrictions/controlled inbox remain pending; disabled CAPTCHA/leaked-password protection and production abuse controls need a later launch review. Migration 002+, real Auth/API stages, cleanup and restore testing remain held.

## Separate approvals

Local staging/commit approval must identify the **Auth-only manifest SHA-256**, this base revision, its exact 18-file payload and a new local review worktree/branch. It does not authorize using the dirty main tree, fetching, pushing, opening/merging a PR or deploying. A later code-release approval must bind the full commit, verified Vercel target, publication method, staged candidate checks/promotion and named rollback contingency. Supabase settings/templates, emails/accounts, role/API testing, cleanup scope versus deletion and migrations retain separate approvals.
