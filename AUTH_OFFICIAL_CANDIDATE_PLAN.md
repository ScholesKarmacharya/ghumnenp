# Official Auth candidate plan — NOT CREATED

4 November 2026. Overnight Phase 4 is **documentation only**, after Phases 1–3. This plan authorizes no copy, branch, commit, tag, archive, upload or deployment. All existing `auth-turn4hc34-*` trees are disposable simulations, not official candidates.

## Exact proposed source and provenance

The authoritative complete payload is [AUTH_RELEASE_CANDIDATE_MANIFEST.json](AUTH_RELEASE_CANDIDATE_MANIFEST.json): **137 exact build paths**, each with bytes/hash/import provenance, manifest SHA-256 `5f59bad2fbf3d6834379d199e084da3ccd34a94b5c872e8cfec3ebbdfb06a6e2`. Preserve this file's exact bytes when approving construction. Older nested source/audit inventories are historical provenance; `buildInputs` owns the current application pins.

The separate [AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json](AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json), **136 inputs**, SHA-256 `253809736757a8765139455b4b86f294b7c3bbfc4267fc81e621a0ec5a67bd43`, owns tests/tools/fixtures/SQL references. **It is never an upload allowlist.** No paths were added in this overnight correction.

Local provenance base: `668304208b077589d931d9109b26d511db26b85e`, tree `29156d0674d1b6205b49ee32e51b052215ba1dcb`. This is not independently established as the current full Vercel source SHA. Frozen historical 18-file Auth release remains `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, tree `09c30f3b57935b11c84e6b4b728a47b4c0945928`; it is not this complete proposed release and must remain untouched.

Only two application hashes changed overnight:

| Path                                        | Current SHA-256                                                    |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `src/components/home/home-enhancements.tsx` | `e4e7cd142e11a8f0f97180e9254ace234e669e123f9da29d17495d273f7f722b` |
| `src/components/layout/site-navigation.tsx` | `5a036777ec9a83fb5df5c177b76664d9420a778e494d642f0a7556dcd5b6d7d6` |

The preserved pre-task manifests and exact source/verification deltas are in `build/auth-overnight-4hc34/task-7d1c8abb-a887-456d-a733-1d99431bf363/`. No broad dirty-tree snapshot is an approved candidate payload.

## Dependency boundary

| Category                       | Included / excluded                                                                                                                                                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Traveler Auth                  | Login/signup/confirmation/recovery/reset/account/profile/logout routes, policies, forms, restricted transports, session validator and proxy                                              |
| Shared public foundation       | Existing homepage/layout, neutral Account navigation, touch/history fix, UI components/tokens/fonts/media, implemented informational/public routes                                       |
| Marketplace dependency closure | Existing `/packages`, compare/detail route boundaries, canonical query/navigation, presentation/pure pricing/eligibility dependencies; repository stays unavailable                      |
| Database contract              | Profile-only hand-reviewed TypeScript types; migration 001 required on the target, not executed by release                                                                               |
| Build configuration            | Exact reviewed package/lock/Next/TS/CSS/lint inputs in the application manifest                                                                                                          |
| Verification only              | Unit/connected/browser sources, scoped runners/proxies, three synthetic fixture files, 27 SQL parsing references and local template proposals                                            |
| Never included in upload       | Tests, scripts, SQL/migrations/ledger, private env/link metadata, backups/certificates, `.git`, generated builds/caches, evidence, development routes/fixtures and every unlisted source |

The rich unfinished detail/pricing/agency/backend work is not added through an overlay. Do not copy an entire working tree or overlay the 137 paths onto an unexamined base checkout: leftover files would silently expand the source tree. Build dependency closure was demonstrated by the fresh isolated build and 23 build traces / 3,394 entries with no boundary escape.

## Construction steps — separate local-only approval required

1. Approve the two manifest hashes and exactly 137 application paths. Reverify every hash, case uniqueness, path component, file type and link boundary; stop on drift. Confirm frozen HEAD/status/index and preserve all prior evidence.
2. Approve a new UUID-named **local-only** candidate destination, outside the frozen release and all historical output leaves. Record an identifier such as `ghumne-auth-20261104-<manifest-prefix>-<uuid>`. Do not reuse or relabel a simulation as official.
3. Use a reviewed candidate-specific copier into an empty directory, copying only manifest bytes and application inputs. Its implementation/receipt must be reviewed before execution; the existing staging command deliberately labels its results disposable/officialCandidate=false and is not an official-candidate creator.
4. Keep verification material in a different fresh directory. No original-source links, inherited environment, cache fallback, private configuration or remote package fetch. Hash the complete copied payload before build; retain toolchain/dependency provenance separately.
5. Run the same isolated matrix against bytes copied from the candidate: clean production build, both TS projects, lint/scoped format, 874-current full units, 55-current connected mocks, 173-current browser cases, original touch/history 30 each, network diagnostics, output/trace scan and preservation. Expected counts are baselines; fail on skips, failed assertions, cleanup failures, unexpected discovery or input drift. Retain failed evidence and diagnose before any revised run.
6. Keep candidate source immutable: generated `.next`, type/Vitest caches, ephemeral TLS and screenshots belong in disposable verification/build copies. Record source manifest hash, copied-tree inventory, commands, exit codes and final preservation receipt. A filesystem snapshot/archive hash is not a Git commit or a tested rollback.
7. If an immutable Git commit/archive/tag is wanted, obtain a separate exact local-only approval identifying paths, destination/base, exclusions and removals. Audit the complete resulting Git tree; do not stage the broad worktree or publish a branch. Never amend the frozen commit. Remote Git changes remain prohibited because main can auto-deploy.

Tests have passed using Node 24.18.0, installed Next 16.3.8/React 19.3/TypeScript 6.0.3 and an explicit webpack build. Default Vercel build parity and physical devices are separate unresolved checks, not implied by local simulation. Five historically failing document-format checks remain unchanged and excluded from source payload: `ARCHITECTURE.md`, `AUTH_LOGIN_IMPLEMENTATION_REVIEW.md`, `AUTH_RECOVERY_IMPLEMENTATION_REVIEW.md`, `AUTH_SIGNUP_IMPLEMENTATION_REVIEW.md`, `MARKETPLACE_IMPLEMENTATION_REVIEW.md`. No whole-repository formatting pass is claimed.

## Environment and remote gates

Public configuration names: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. URL must privately match the dedicated project, key must privately match its existing publishable key; syntax alone cannot establish association. No service-role key belongs in a browser or source archive.

Server-only enablement names: `GHUMNE_SIGNUP_CONFIGURATION`, `GHUMNE_RECOVERY_CONFIGURATION`, `GHUMNE_ACCOUNT_CONFIGURATION`. They are not mock flags to copy into Production. Do not invent policy JSON or mark hosted review complete; keep gates absent/held until evidence and separate settings approval exist. No `GHUMNE_OFFLINE_*`, `GHUMNE_CONNECTED_AUTH_TEST`, test policy or inert credential belongs in an official runtime environment.

Current/previous Vercel artifacts and recovery unknowns are recorded in `AUTH_DEPLOYMENT_PLAN.md`. Preserve the current canonical artifact; full IDs/source identity and actual fallback eligibility remain unresolved. Official local candidate creation can proceed after exact local-only approval; upload, remote configuration, hosted users/tests/cleanup, canonical promotion and rollback require separate approvals.

**Decision:** GO to request local candidate-construction approval for these exact pins. **No official candidate has been created. Hosted testing and deployment remain NO-GO.**
