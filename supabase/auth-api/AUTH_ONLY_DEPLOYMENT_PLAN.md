# Ghumne Auth-only staged deployment and recovery plan — NOT AUTHORIZED

Prepared **23 October 2026**. **Deployment NO-GO.** This is a future procedure, not an executable approval. No remote changes or hosted route/Auth tests are run now. Keep the committed payload immutable; all current edits are original-tree documentation.

Release **ad0eaced8b15e5edeb2ab175b98b283f93252da5**; parent **668304208b077589d931d9109b26d511db26b85e**; tree **09c30f3b57935b11c84e6b4b728a47b4c0945928**; approved 18-file manifest SHA-256 **62ea7a54476aed0b2c7ea6e156c416ae6cecf5e6430db40e664402c3a8fe9c14**. Use only the clean local review worktree, never original dirty main.

## Evidence and unresolved conditions

[Read-only safety checklist](FINAL_DEPLOYMENT_SAFETY_CHECKLIST.md) is the authoritative gate/artifact table. Owner supplies these immutable URLs:

- Current A, Ht9b2fDnY, Ready/Current: **https://ghumnenp-dojrfx5yi-beastkarma2060-4797s-projects.vercel.app**.
- Previous P, EDAKWuTDF, Ready/Stale: **https://ghumnenp-4y1hiclqg-beastkarma2060-4797s-projects.vercel.app**, created October 20, 2026.

Both show only **6683042**. Full deployment IDs/source SHAs and actual Hobby rollback eligibility remain **Unknown**. Full-source comparison with the local base is pending, not a PASS. The canonical alias is **https://ghumnenp.vercel.app**; do not use that movable alias as an immutable fallback identity.

Before any build/upload: review full current source/IDs, effective saved Production values, retained fallback, operator access, automation, routing/protection and privacy. Existing CLI credential's earlier project GET returned **403**, so do not assume it can deploy. The owner can provide nonsecret dashboard evidence; no login, refresh, new token, scope change or key retrieval is authorized by this plan. Do not repeat the denied API call without changed access/evidence. Internal org/team ID remains missing; never substitute the team slug for it.

## Logging review and confirmation-domain behavior

- The active confirmation handler and proxy contain no request/token/session console logging, emit fixed errors and use debug=false plus allowlisted, bounded upstream-error redaction. The client uses a fragment, removes it from history, then sends one explicit same-origin JSON POST. Cookies/errors are not serialized into page content. Next incoming Auth-URL log suppression is **development-only**.
- Browser/server generic Supabase factories are inherited but not used by this confirmation UI/handler; future features using them need their own review. Proxy refresh is not a role/RLS authorization check. The Auth-only flow has no `.from()`/`.rpc()` application query and does not require migration 002 or any later migration. Migration 001 and its Auth trigger remain the existing identity foundation; runtime Auth/RLS remains separately unverified.
- Vercel runtime request metadata can include search parameters even without app console output; drains may forward query-bearing paths. App redaction does not govern platform ingress, request bodies or Authorization/Cookie/Set-Cookie capture. Verify project/team integrations, APM/replay/support tooling, redaction and access/retention privately. No project Drains was owner-confirmed; other capture remains Unknown. Never send token canaries or export raw logs to investigate. [Runtime metadata](https://vercel.com/docs/logs/runtime), [drain fields](https://vercel.com/docs/drains/reference/logs).
- The owner reports **Standard Vercel Authentication**. Confirm the actual scope separately: if it is **Standard Protection**, canonical Production is expected to avoid Vercel Authentication while generated A/B URLs can remain gated. Scope, domain assignment, overrides/firewall/rewrites and anonymous reachability are pending. The app has no Vercel login gate on `/auth/confirm`; positive POST accepts only canonical HTTPS Origin in Production and uses relative fetch. Do not relax it for a generated URL. [Protection behavior](https://vercel.com/docs/deployment-protection).
- The new routes are not yet deployed. No live anonymous-route certification is possible from local tests alone. After a separately authorized rollout, an empty-session/no-Vercel-login routing check is required. No real token or Auth POST is part of that smoke scope.

## Proposed sequence

1. **Finish read-only gates.** Compare full A source to the exact local base; record both full artifact IDs/URLs, retained A availability, existing rollback/auto-assignment state and operator/target access. Review GitHub/Vercel external triggers and a quiet release window; do not disable automation/settings to obtain one. Stop on mismatch, Unknown critical gates or intervening deployment.
2. **Obtain candidate-only remote approval.** It must name this full release, existing project/team and a single Production-environment build with domain assignment suppressed. No Git publication is needed. Scope may include fresh read-only preflight metadata and token-free GET/HEAD routing checks, but no promotion/rollback. This first remote change creates a hosted artifact and consumes normal build resources; it is not a dry run.
3. **Recheck local and upload scope.** Clean worktree/full commit/tree/parent and all manifest hashes must still match. Existing 188-unit/9-browser/type/lint/build receipts are tied to those bytes. Inspect effective CLI upload exclusions, including the worktree's `.git` pointer, local dependencies/build/results, env files, key containers and receipts; do not force ignored files. No source/settings change, prebuilt upload or credential-bearing CLI flag. If upload scope cannot be established safely, stop and review a clean source-export procedure instead.
4. **Bind the existing target explicitly.** The reviewed installed CLI is 64.0.2 (metadata/source inspection only). Its source supports paired process-only `VERCEL_PROJECT_ID`/`VERCEL_ORG_ID`; this avoids interactive project creation/linking and env pull. Fill org ID from verified nonsecret metadata. A working authorized session is a prerequisite; stop on access failure or login/setup/new-project prompts. No auth repair, project creation, key/env setting, `--yes`, `--public`, `--force`, `--temporary` or hook invocation.
5. **Create B without assigning domains**, using the guarded future block below. Use remote Production configuration, not synthetic local build output. Record full B ID/immutable URL, target environment, Ready state and source/upload evidence. The namespaced commit metadata is a label, not cryptographic proof; compare upload scope and local tree too. Verify canonical still serves exact A; if outcome is uncertain, inspect read-only and stop without a retry or promotion. [Staged Production behavior](https://vercel.com/docs/cli/deploy#skip-domain).
6. **Perform only approved token-free candidate checks**, with existing owner Vercel access if B's generated URL is protected. No bypass credential or protection change. Expected routes are in the table below. Verify no app Auth call occurs for an empty confirmation link; do not POST, attach a Supabase cookie or open an emailed link. A protected candidate may need owner browser inspection; unauthenticated 401 there does not by itself mean canonical will be protected.
7. **Stop with B unpromoted.** Report candidate evidence, A unchanged and remaining risk. Promotion approval must identify actual B and A and acknowledge domain-assignment effects. Current candidate-only scope cannot promote or roll back. No push/PR is needed for either stage.
8. **Only under later promotion approval**, recheck quiet-window A identity/availability and B/source/configuration. Promote B, verify its actual canonical assignment, then repeat approved **anonymous, no-cookie** canonical GET/HEAD checks without Vercel Authentication. If a Vercel login redirect/challenge appears on canonical, stop; no protection setting change is implicit.

## Exact future candidate command — DO NOT RUN NOW

All dashboard gates above must already be recorded/reviewed, and a fresh read-only snapshot must show the same A immediately before execution. This block guards local source/target; it does **not** independently query current hosted alias/rollback/protection state. Unknown org/full A metadata deliberately stops it. Run only after the candidate-only approval; obtain source/target drift review rather than editing the release.

```powershell
$ErrorActionPreference = 'Stop'
$release = 'ad0eaced8b15e5edeb2ab175b98b283f93252da5'
$base = '668304208b077589d931d9109b26d511db26b85e'
$tree = '09c30f3b57935b11c84e6b4b728a47b4c0945928'
$repo = 'C:\Users\Acer\Desktop\CODE\GhumneAd'
$worktree = Join-Path $repo 'test-results/auth-only-commit-worktree'
$project = 'prj_ohYkviH1cB5sUqED2rCu6jmzxTFx'
$scope = 'beastkarma2060-4797s-projects'
$org = '<verified nonsecret internal org/team ID>'
$currentFullId = '<verified full current A deployment ID>'
$currentFullSha = '<verified full current A source SHA>'
$currentUrl = 'https://ghumnenp-dojrfx5yi-beastkarma2060-4797s-projects.vercel.app'
if ($org.Contains('<') -or $currentFullId.Contains('<') -or
    $currentFullSha -cne $base -or [string]::IsNullOrWhiteSpace($org)) {
  throw 'Unresolved hosted identity/recovery gates'
}
$head = & git -C $worktree rev-parse HEAD
if ($LASTEXITCODE -ne 0 -or $head.Trim() -cne $release) { throw 'Release mismatch' }
$parent = & git -C $worktree rev-parse 'HEAD^'
if ($LASTEXITCODE -ne 0 -or $parent.Trim() -cne $base) { throw 'Base mismatch' }
$actualTree = & git -C $worktree rev-parse 'HEAD^{tree}'
if ($LASTEXITCODE -ne 0 -or $actualTree.Trim() -cne $tree) { throw 'Tree mismatch' }
$dirty = & git -C $worktree status --porcelain=v1 --untracked-files=all
if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'Release worktree changed' }
$manifestPath = Join-Path $repo 'test-results/auth-minimal-release-20261023/minimal-auth-release-manifest.json'
$manifestHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $manifestPath).Hash.ToLowerInvariant()
if ($manifestHash -cne '62ea7a54476aed0b2c7ea6e156c416ae6cecf5e6430db40e664402c3a8fe9c14') {
  throw 'Approved manifest changed'
}
$manifest = Get-Content -Raw -Encoding UTF8 -LiteralPath $manifestPath | ConvertFrom-Json
if ($manifest.entries.Count -ne 18) { throw 'Unexpected payload scope' }
foreach ($entry in $manifest.entries) {
  $digest = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $worktree $entry.path)).Hash.ToLowerInvariant()
  if ($digest -cne $entry.sha256) { throw 'Payload changed' }
}
$privateEnv = Get-ChildItem -LiteralPath $worktree -Force -File -Filter '.env*' |
  Where-Object Name -ne '.env.example'
if ($privateEnv) { throw 'Private environment file in release directory' }
$linkPath = Join-Path $worktree '.vercel/project.json'
if (Test-Path -LiteralPath $linkPath) {
  $link = Get-Content -Raw -Encoding UTF8 -LiteralPath $linkPath | ConvertFrom-Json
  if ($link.projectId -cne $project -or $link.orgId -cne $org) { throw 'Conflicting local Vercel link' }
}
if ($env:NODE_TLS_REJECT_UNAUTHORIZED -eq '0') { throw 'Insecure TLS override' }
$oldProject = $env:VERCEL_PROJECT_ID
$oldOrg = $env:VERCEL_ORG_ID
if (($oldProject -and $oldProject -cne $project) -or ($oldOrg -and $oldOrg -cne $org)) {
  throw 'Inherited Vercel target conflict'
}
try {
  $env:VERCEL_PROJECT_ID = $project
  $env:VERCEL_ORG_ID = $org
  # FUTURE REMOTE WRITE: exactly one staged Production build, no promotion.
  & vercel.cmd deploy $worktree --prod --skip-domain --scope $scope --meta "ghumneReleaseCommit=$release"
  if ($LASTEXITCODE -ne 0) { throw 'Failed/uncertain candidate creation; inspect and stop, never retry automatically' }
}
finally {
  $env:VERCEL_PROJECT_ID = $oldProject
  $env:VERCEL_ORG_ID = $oldOrg
}
```

No key/password/token is passed, printed or pulled. These process variables contain nonsecret target IDs only; they are restored afterward. Existing session authentication must be handled privately by the authorized operator. No local `.vercel` link is created by this procedure intentionally; any proposed CLI behavior change is a stop condition. Confirm effective ID selection against the displayed target before continuing if the CLI requests a decision.

## Token-free routing checks — later approval only

| Path / method                   | Expected for this Auth-only release                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `/` GET/HEAD                    | 200, existing homepage                                                                               |
| `/auth/confirm` GET/HEAD        | 200; private/no-store/no-referrer/noindex; after hydration fixed invalid-link state, no Auth request |
| `/auth/confirm/verify` GET/HEAD | 405, POST-only contract; no token verification                                                       |
| `/ui-preview` GET               | 404 in Production                                                                                    |
| `/packages` GET                 | **404**, intentionally absent from this release                                                      |

No query/fragment test token, confirmation POST, account, session or Supabase endpoint call. Do not follow cross-host redirects automatically or export HAR/raw headers/cookies. Check only required status/security-header names and values. Before promotion use owner access to protected B; after promotion verify canonical anonymously. The latter establishes routing/public access only, not real email/session/RLS security.

## Promotion and recovery — separate authority required

Only after actual B is reviewed and a later approval names both artifacts:

```powershell
# FUTURE ONLY, under separate promotion approval and verified project/org/scope.
$candidate = '<verified Ready B immutable URL>'
if ($candidate.Contains('<')) { throw 'Candidate not identified' }
vercel.cmd promote $candidate --scope 'beastkarma2060-4797s-projects'
if ($LASTEXITCODE -ne 0) { throw 'Promotion uncertain; inspect without retry' }
vercel.cmd promote status ghumnenp --scope 'beastkarma2060-4797s-projects'
```

Keep the same verified project/org binding for all later commands, not a scope-wide default. Promotion can restore production-domain auto-assignment if a project is rolled back; that effect must be understood/authorized, especially with Git auto-deploy enabled. No unrelated setting change or Git publication is included. [Promotion command](https://vercel.com/docs/cli/promote).

Preserve A; do not delete/rebuild/redeploy it. After B's promotion A must be the immediately previous eligible Production artifact on Hobby. P is separate earlier history, not the default future fallback. Ready/Stale/visible and a menu item do not prove eligibility or a tested rollback. Pause other deployments during the window; if A is no longer the qualified fallback, stop.

If the staged build fails, leave A in place and stop. If a command's acknowledgement is uncertain, inspect project/artifact/aliases read-only before any decision; no repeated deployment/promotion/rollback. If canonical checks fail after a confirmed promotion, use A only if a **separate explicit rollback contingency** names A and authorizes the following exact action:

```powershell
# FUTURE ONLY, after rechecking A eligibility and the same project/org/scope.
$fallback = 'https://ghumnenp-dojrfx5yi-beastkarma2060-4797s-projects.vercel.app'
vercel.cmd rollback $fallback --scope 'beastkarma2060-4797s-projects' --timeout 3m
if ($LASTEXITCODE -ne 0) { throw 'Rollback uncertain; inspect without retry' }
vercel.cmd rollback status ghumnenp --scope 'beastkarma2060-4797s-projects'
```

Rollback returns old code/configuration; it cannot undo Auth, sessions, data or Supabase settings and does not adopt newly saved env values. It also disables production-domain auto-assignment; do not undo that automatically. A later promotion re-enables it and needs its own authority. No billing upgrade or arbitrary older-artifact recovery is assumed. The old artifact may lack the confirmation route, so URLs/templates/emails must remain held during this code-only release. [Rollback effects/eligibility](https://vercel.com/docs/instant-rollback), [CLI restrictions](https://vercel.com/docs/cli/rollback).

## Exact next remote-change authorization — after pending gates close

> I authorize only one staged Production-environment build of commit `ad0eaced8b15e5edeb2ab175b98b283f93252da5` to existing Vercel project `prj_ohYkviH1cB5sUqED2rCu6jmzxTFx`, team `beastkarma2060-4797s-projects`, using the reviewed procedure and verified internal org ID. Use `--prod --skip-domain`, preserve Current A at `https://ghumnenp-dojrfx5yi-beastkarma2060-4797s-projects.vercel.app` and its canonical assignment, and perform only the reviewed read-only prechecks/token-free GET/HEAD candidate checks. Stop on target/source/configuration/alias drift, access failure or uncertain outcome without retry. Stop with the candidate unpromoted. No Git push/PR, promotion/rollback, settings/credential change, account/email, Auth POST/API test, cleanup or migration is included.

This text is a proposed scope, **not approval**. Do not seek it before the missing findings are reviewed. A future promotion/rollback packet must name actual B, retained A and the auto-assignment consequences. Supabase URL/template changes, SMTP/inbox, real Auth/API stages, cleanup-scope versus deletion and migration 002+ remain separate. No current operation changes the completed commit or hosted project.
