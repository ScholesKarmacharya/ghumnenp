# Application architecture

<!-- GHUMNE_V41_CURRENT -->

## V4.1 Passport and Challenge - 22 December 2026

The original application on localhost:3000 now composes Passport personalization, a versioned 77-district stamp registry/renderer, collection/detail routes and development-only claim scenarios. Country/brand configuration and shape templates are separate. Existing self-recorded memories, Discover, Together and marketplace gates remain. Exact scoped paths/hashes are recorded in GHUMNE_V41_CHANGE_MANIFEST.json.

New device stores are `ghumne.passport.personal.v1` (profile), `ghumne.passport.claims.demo.v1` (demo entitlement/claims) and `ghumne.challenge.v41` (record version 2). All are bounded, validated, resettable client data, never authorization. The original V4 keys remain; the old five-question model is legacy/test-only and is not rescored.

The active Challenge model derives unique demonstration ledger entries from 3×5-second daily and 10×10-second monthly attempts, Nepal calendar periods, calendar-quarter seasons and highest-only milestones. Ninety source-reviewed public learning questions are intentionally non-authoritative. Server questions/answers, claims, scoring, account sync, ranking and rewards remain future integration boundaries. Agency/test controls return 404 in Production. No SQL/Auth authority, credentials, dependencies or hosted settings changed. See the Passport, Challenge, content, reward, QA and backend requirement reviews.

<!-- END_GHUMNE_V41_CURRENT -->

<!-- GHUMNE_V4_INTEGRATED -->

## Active original application - V4 integration, 21 December 2026

The active frontend is now the original `C:/Users/Acer/Desktop/CODE/GhumneAd` application on `http://localhost:3000`. Discover, Passport, Challenge and Together are integrated routes of that project. The V3/V4 isolated snapshots remain historical evidence and are no longer the application users need to run. This section supersedes older snapshot-only status statements below.

The approved frontend dependencies, official logo/design system and existing marketplace/planner behavior have been retained. The account hydration mismatch was reproduced with a pathname change before layout hydration and corrected by a stable initial mobile-dock render. Auth authority, Supabase/database/migrations and SMTP were not changed. Backend features remain gated.

See [GHUMNE_V4_INTEGRATION_REVIEW.md](GHUMNE_V4_INTEGRATION_REVIEW.md) for root-project validation, localhost verification, preservation evidence and remaining hosted limitations. Exact integration paths/hashes are in `GHUMNE_V4_INTEGRATION_MANIFEST.json`. Deployment remains **NO-GO**; no commit or push is part of this integration.

<!-- END_GHUMNE_V4_INTEGRATED -->


<!-- GHUMNE_V4_CURRENT -->

## Current V4 frontend architecture - 21 December 2026

V4 continues the reviewed isolated V3 source in `test-results/ghumne-v4-4e7c1743-e247-43ab-b736-4813258f2a54/site`. No original checkout overwrite, release commit or deployment is implied. Full provenance and exact source deltas are in GHUMNE_V4_CHANGE_MANIFEST.json.

The existing App Router has fifteen new page patterns under Discover, Passport, Challenge and Together. Server pages compose client experiences; dynamic params/searchParams follow the installed Next.js 16.3.8 conventions. Private local feature routes are noindex/no-referrer, excluded from the sitemap, and resolve UUID records only from the current browser. Next's Turbopack root is explicit to avoid ancestor lockfile inference.

`features/experiences` contains sourced district/question catalogues, bounded Zod schemas, pure scoring/progress/filter/estimate functions and future integration ports. `components/experiences` contains presentation and three versioned browser stores: `ghumne.passport.v1`, `ghumne.challenge.v1`, `ghumne.together.v1`. Storage is bounded, validated, private to the device rather than encrypted account storage, and never a role or authorization source. Data corruption is reported without automatic overwrite. Explicit reset is feature-scoped. Cooperating-tab locks do not establish authoritative rewards; simultaneous same-record edits remain a local limitation.

The protected AccountPanel still independently verifies identity/profile requests server-side; local summaries beside it do not infer login or account synchronization. Auth handlers/transports/proxy, profile ownership, policies, migrations, package eligibility/repository, availability and verified group-pricing algorithms are unchanged. The Auth shell only gains account presentation/gutters; recovery feedback focus now waits for its committed element. Marketplace initial focus defers to an active header target without changing URL/draft/comparison state.

There is no V4 hosted persistence, photo upload, stranger matching, real membership, messaging, inquiry delivery, payment or reward redemption path. Future persistence must reconcile with the existing nine-migration architecture; frontend integration ports are not an alternate database schema. Separate requirements and approval gates are in GHUMNE_V4_BACKEND_REQUIREMENTS.md.

Historical architecture records below remain unchanged. Hosted migration/Auth/RLS status is historical evidence until separately reverified; deployment remains **NO-GO**.

<!-- END_GHUMNE_V4_CURRENT -->


<!-- GHUMNE_V3_CURRENT -->

> Current local frontend status (20 December 2026): see the dated Ghumne V3 record at the end of this document and GHUMNE_V3_UI_UX_REVIEW.md. Older foundation-only status statements are historical. Runtime work is isolated in test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site; it has not been merged, committed or deployed. Hosted backend/Auth work remains paused.


Updated: 2026-11-02. Product and logical database authority: [GHUMNE_MASTER_SPEC.md](GHUMNE_MASTER_SPEC.md), especially sections 3, 5 and 6. This document distinguishes the implemented application foundation, SQL foundation and future marketplace modules. **Identity 001 and its ledger are applied; bounded SQL identity/RLS validation passed with rollback. Real Auth/API and marketplace security remain untested;002–009 remain unapplied.** [V1_BUSINESS_POLICIES.md](V1_BUSINESS_POLICIES.md) and [DATABASE_IMPLEMENTATION_REVIEW.md](DATABASE_IMPLEMENTATION_REVIEW.md) record policy and review gates.

## Implemented foundation

Ghumne is one Next.js App Router application with strict TypeScript, React, Tailwind semantic tokens, Zod configuration validation, Vitest and Supabase SSR client factories. Preserve these files and their existing tests.

The public route group provides the approved Stitch homepage and shared responsive header/footer. Seven reusable sections in `src/components/home` compose typed editorial previews, native GET destination search, client-side itinerary filters, a local downloadable trip brief, stories and agency information. `src/features/home` owns preview contracts, query normalization and pure filtering/brief logic. These presentation contracts do not expose live inventory or call Supabase. Root/public error boundaries, loading/not-found UI and reusable feedback components remain. `/ui-preview` returns not-found outside development. Public package search, comparison and agency-scoped detail routes now provide safe unavailable states. A separate development-only marketplace preview exercises the full presentation with synthetic fixtures. Auth confirmation, traveler login, gated local signup and password recovery are implemented outside the public shell; dashboard directories remain markers. See MARKETPLACE_IMPLEMENTATION_REVIEW.md for marketplace boundaries and blockers.

Supabase browser/server clients are request-scoped; `src/proxy.ts` wires the existing claims/session helper for matching Ghumne session cookies. Anonymous discovery makes no Auth call. `/auth/confirm` and its POST-only verification handler implement email confirmation with staged SSR cookies. Identity001 and its ledger are applied;002–009 remain held. The bounded hosted fixture-only SQL identity/RLS suite passed with rollback/unchanged-state checks. Real Auth/JWT/HTTP/API, deployed SSR integration and recovery remain untested. Signup/password recovery and the minimal personal account are implemented locally but held pending verified configuration and activation approval. Agency/admin dashboards, application role guards and live marketplace handlers remain unimplemented. `database.types.ts` now contains only a hand-reviewed migration-001 profile contract, with INSERT prohibited and only display_name in Update; other tables/RPCs remain unavailable. These types are not newly hosted-generated evidence. The [real Auth/API plan](supabase/IDENTITY_AUTH_API_TEST_PLAN.md) still requires controlled accounts, cleanup preparation and separate write approvals.

## Module responsibilities

| Location                                                 | Responsibility and state                                                                                                          |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/(public)`                                       | Public shell, homepage, package search/comparison and guarded agency-scoped details; live reads disabled                          |
| `src/app/(auth)`                                         | Local login, gated signup/recovery and private account shell; live account activation held                                         |
| `src/app/auth/confirm`, `src/components/auth`            | Local email confirmation screen and explicit POST verifier; fixed outcomes, no token in query/HTML/logs                           |
| `src/proxy.ts`, `src/features/auth`                      | Wired Next16 session refresh, confirmation origin/payload/redirect/cookie policies; no role-authorization guard                   |
| `src/app/dashboard`                                      | Marker; future traveler-owned trips/favorites                                                                                     |
| `src/app/agency`                                         | Planned agency workspace; active membership and tenant checks on every operation                                                  |
| `src/app/admin`                                          | Marker; future server-verified Ghumne Admin workspace                                                                             |
| `src/app/api`                                            | Marker; introduce handlers only for concrete endpoint/callback needs                                                              |
| `src/components/ui`, `layout`                            | Implemented accessible primitives, feedback, navigation and footer                                                                |
| `src/components/home`, `src/features/home`               | Implemented Stitch presentation, typed editorial data and pure local search/planning logic                                        |
| `src/components/destination`, `trip`, `partner`          | Existing markers; future typed presentation. Reuse partner folder rather than cosmetic renaming                                   |
| `src/components/dev`, `src/app/(development)/ui-preview` | Isolated component and marketplace verification; fixtures return 404 outside development                                          |
| `src/features/destinations`                              | Marker; future editorial content, source/freshness and destination queries                                                        |
| `src/features/recommendations`                           | Marker; future pure destination scoring/explanations and self-plan suggestions                                                    |
| `src/features/trips`, `agencies`                         | Markers; future owned trip operations, tenant onboarding and secure lead workflow                                                 |
| `src/features/packages`                                  | Typed public/candidate/RPC contracts, explicit safe projection and server-only blocked repository; moderation remains planned     |
| `src/features/pricing`, `availability`                   | Pure V1 group-quote reference arithmetic and effective-policy date/capacity checks; hosted enforcement unverified                 |
| `src/features/subscriptions`                             | Planned versioned entitlements, admin assignments, publishing limits and time validity                                            |
| `src/features/search`                                    | Implemented URL validation, normalized relationship matching, provisional organic ranking, pagination and comparison revalidation |
| `src/features/promotions`, `analytics`                   | Planned labeled placements and first-party events/entitled aggregates                                                             |
| `src/lib/supabase`                                       | Scoped Auth clients, account authorization/profile-only types, local logout and session helper                                     |
| `src/lib/env`                                            | Implemented explicit public configuration validation                                                                              |
| `src/lib/auth`, `validation`, `src/types`                | Markers; introduce shared identity/permission/schema/contracts only with consumers                                                |
| `src/lib/utils`                                          | Existing small class-name helper; keep utilities focused                                                                          |
| `src/tests/unit`, `scripts`                              | unit/static-contract/target/planning and marketplace tests, read-only preflight contracts, offline checks and browser launchers   |
| `src/tests/e2e`, `playwright.config.ts`                  | Feedback, production, homepage interaction/reflow/accessibility and isolated reference screenshot verification                    |
| `supabase/migrations`, `supabase/tests`                  | Nine ordered migrations: 001 applied/recorded, 002–009 held; guarded, unexecuted pgTAP scenarios                                  |
| `src/tests/integration`, `supabase/seed`                 | Future application integration/seed-import tooling; not created by this task                                                      |

Remove a `.gitkeep` when adding its first implementation. Planned directories do not require empty placeholder routes. Link only to completed routes. Implemented guarded package route: `/agencies/[agencySlug]/packages/[packageSlug]`, matching per-agency slug uniqueness.

## Dependency direction

The marketplace frontend is detailed in [MARKETPLACE_IMPLEMENTATION_REVIEW.md](MARKETPLACE_IMPLEMENTATION_REVIEW.md). `src/components/packages` contains shared results, card, filter, comparison and detail presentation. `src/features/inquiries/contract.ts` is validation only, with no collecting endpoint. Moderation, authenticated dashboards and actual agency operations remain future work. The public package repository is server-only and always unavailable; fixture imports occur only after a development-environment guard. Complete pagination, effective policy/alias resolution, generated types and canonical RPC quote reconciliation remain prerequisites for a live adapter.

Routes compose feature services and typed presentation. Presentation uses shared UI/domain contracts and never receives a Supabase client, privileged configuration or raw session. Feature services use their own validation/data-access adapters and shared libraries. Shared libraries do not import routes/presentation. Avoid barrels mixing server and browser code.

Use Server Components by default and client components for interaction. Mark database access/privileged helpers `server-only`. Actions/handlers verify identity, role, tenant and field permissions, validate input, call a domain service, then return a safe result. Request-scoped session clients remain centralized; no general service-role client is added by this plan.

Keep pricing, budget units, eligibility, matching and explanations testable without UI/network. Centralize shared package eligibility in a database-safe predicate/projection plus a domain contract; do not duplicate divergent checks across pages. A general package lifecycle service coordinates moderation, subscriptions and agency state without circular feature dependencies.

## Public query flow

1. Normalize destination/Finder/plan inputs into total group budget, travelers, origin, duration, interests and dates.
2. Read published destination content and candidate offers through public-safe RLS/projections.
3. Require approved active agency, current publishing subscription, approved published revision and compliant quota; compute group quote and applicable date/capacity status.
4. Separate exact offers from explained alternatives and unchecked dates. Return independent destination recommendations/self-planning options even with zero packages.
5. Rank organic candidates deterministically. Insert eligible placements only in labeled Sponsored surfaces; plans cannot alter organic scores.
6. Revalidate eligibility/quotes before inquiry or reopening historical comparisons. Search/inquiries never reserve seats.

No manual featured assignment is required for organic matching. Multiple agencies may match the same destination, and revisions can associate with several destinations.

## Write boundaries and lifecycle

Agency member -> verified tenant service -> owned draft/revision. Admin review approves an immutable revision; an eligible agency then publishes through an atomic transition that locks the agency and checks quota. Public pointers never expose a draft. Material price/content edits create a new reviewable revision. Availability refresh is separately owned, timestamped and audited.

Admin -> plan version/subscription assignment -> effective entitlements. Manual activation is the initial model, subject to commercial approval. UTC periods are checked at read/write time. Expiry/suspension removes eligibility under the proposed policy; it does not delete records. Quota reductions require resolving which listings remain published before reactivation. Membership and subscription state are never writable through public company-profile forms.

Traveler/guest -> validated inquiry service -> package-derived agency FK + quote snapshot -> protected agency inbox. Consent, durable rate limiting and deduplication precede the database write. Use a narrow database operation; no anonymous arbitrary table insert. No email/WhatsApp message is sent by this flow. WhatsApp/external booking buttons are user-initiated links.

## Data design summary

The master specification owns field-level logical design. Identity uses `profiles`, trusted `user_roles`, `agencies` and `agency_memberships`. Agency membership supplies tenant access; traveler/agency capabilities may coexist. Destination knowledge uses normalized locations, destinations/media, interests/seasons, attractions/activities, unit-based costs and transport.

Plans have immutable entitlement versions and agency subscription periods. Packages have immutable approved revisions and revision-scoped destinations/origins/interests, itinerary, pricing and availability. Use integer minor units and person/group/unit quantities rather than a single `price_from`. Traveler trips/days/items, revocable shares, favorites and comparison snapshots remain owner-scoped. Inquiries, featured placements, minimal events and audit logs complete marketplace operations.

Same-tenant composite FKs, legal state transitions, nonoverlapping subscription/price scopes and transactional quotas prevent orphaned or foreign agency references. RLS/grants apply to every application table, including lookup data, with explicit public reads. Narrow views/functions preserve eligibility and safe columns. Public media and private verification storage have separate policies.

## Authentication, caching and privacy

Turn 4H-A fixes the fenced account visibility dead-end while retaining private-state hiding and stale-response guards. Login now derives held/mock/reviewed registration and recovery copy from server configuration, links to the existing screens, and distinguishes mail readiness from reset-policy readiness. Confirmation guidance reflects the session established by successful verification. A neutral Account link in shared public navigation uses no identity inference and does not prefetch; all account access remains independently server-authorized. Login/confirmation return allowlists remain `/` and `/packages`, with no automatic account redirect. Confirmation reuses login's extracted server-only trusted-session consistency validator before applying cookies, plus UUID/date/bearer checks; transports and existing login behavior remain unchanged. The recovery email is an uninstalled local proposal. [Exact local integration changes, validation and limits](AUTH_INTEGRATION_FIXES_REVIEW.md). Full connected-flow testing, hosted operations and release preparation remain separate tasks.

Turn 4D-B adds a minimal local `/account`: its dynamic private/no-store/noindex document contains no personal data. GET `/auth/account` and POST `/auth/account/profile` independently use a server-only request-scoped DAL: pinned `auth.getUser()` must succeed before any owner-constrained profile query. All roles, including admins, receive only their own account projection. POST revalidates identity and permits display_name only, with a 100-Unicode-code-point limit and an owner/version-bound revision plus an atomic updated_at PATCH predicate. Conflicts and uncertain writes require explicit reload; missing profiles are not created. No client-supplied identity, service role or RLS bypass is used.

POST `/auth/logout` accepts only an exact-Origin bounded empty JSON object, uses explicit local sign-out scope once and clears only the Ghumne session cookie/chunks. A confirmed provider 204, local-only cleanup and uncertain browser acknowledgement are distinct. A host-only HttpOnly nonsecret sign-out fence blocks stale-cookie account reads and public proxy refresh until a subsequent successful explicit login/confirmation clears an incoming fence. Cross-tab token-free events hide private UI; foreground/history/BFCache and session-change checks reverify rather than trusting cached identity. Client generations discard late responses; an already-accepted server write can still complete. Local logout does not revoke every already-issued access JWT or other devices.

Server-only `GHUMNE_ACCOUNT_CONFIGURATION` is a strict project-pinned operator gate: missing/invalid/mock status cannot make hosted account/profile/logout-provider calls. Mock identity data exists in tests only. Cookie-only cleanup is available while held. The manual account link in login does not expand the existing `/` and `/packages` return allowlist. [Exact files, configuration, race behavior and local test evidence](AUTH_ACCOUNT_IMPLEMENTATION_REVIEW.md). No real account/profile/logout API operation was executed; hosted RLS/API permissions and session behavior remain pending separate approval. No new migration is required for the minimal account.

Password recovery is implemented locally at `/forgot-password` and `/reset-password`, with dedicated POST handlers under `/auth/recovery`. Default/unknown configuration holds recovery; mock configuration labels both screens and cannot make provider calls. A server-only reviewed mail gate can enable a future recovery request; a verified password policy is additionally required before any reset-token consumption. The reset page captures/scrubs a recovery-only TokenHash fragment and submits once explicitly with the new password. Its separate native Supabase Auth adapter verifies type recovery, checks the returned session for consistency, then updates only that session's password. Normal login cookies/Authorization, client user IDs and role metadata cannot confer recovery authority. No recovery/browser session cookie is issued, and existing confirmation/login/signup transports remain unchanged. Verify/update are separate provider operations: a consumed link, session record or changed password may persist after uncertain acknowledgement, so there is no automatic retry or cleanup. [Turn 4C exact files, configuration, safety decisions and local evidence](AUTH_RECOVERY_IMPLEMENTATION_REVIEW.md) records held live/deployment gates. No real recovery/email/password update was tested or authorized.

Traveler registration now has local `/signup` and a separate POST-only `/auth/signup`. It reuses Ghumne's existing fields, buttons and typography, but is held by default because the hosted password policy is Unknown. Strict server-only `GHUMNE_SIGNUP_CONFIGURATION` supplies reviewed policy/confirmation readiness; mock status labels the form and cannot authorize an Auth call. Signup uses a request-scoped nonpersistent Supabase client and a one-attempt signup-only transport pinned to the exact project and canonical confirmation redirect. It accepts no role/metadata/return URL, never consumes old cookies or emits a session cookie, and reports conditional email guidance rather than delivery/verification. Existing explicit TokenHash confirmation and password-login transports are unchanged. [Turn 4B implementation, 19 paths and offline evidence](AUTH_SIGNUP_IMPLEMENTATION_REVIEW.md) records activation/cleanup/deployment gates. Runtime must never import test mock policy or planning harnesses. Historical signup-as-missing statements above are superseded for local code only; live registration remains unavailable.

Traveler login uses `/login` and POST-only `/auth/login`, with a separate request-scoped password transport/client. It permits only the pinned Ghumne password-grant POST, uses the public key, bounds/redacts responses and stages cookie writes until a current confirmed session passes consistency checks. It does not widen confirmation/refresh transport restrictions, initialize prior sessions on login GET, infer application roles or introduce a dashboard. Exact `/` and `/packages` destinations are allowed, default `/`; unsafe login query fields are scrubbed before rendering. Generic credentials/confirmation errors, terminal uncertain outcomes and full navigation on success keep the UI explicit. [Turn 4A report](AUTH_LOGIN_IMPLEMENTATION_REVIEW.md) records local mocks, the credential-free production build, outbound HTTP blocking and remaining live-test/deployment gates. The frozen Auth-only release is unchanged and still has its original `/`-only return policy.

`src/proxy.ts` now wires `updateSupabaseSession`: only exact/chunked Ghumne session cookies cause claims verification/refresh; anonymous discovery and confirmation paths skip it. Refreshed cookies retain host-only, SameSite=Lax and HTTPS Secure boundaries, and session-bearing responses remain private/no-store even on configuration/helper failure. This is session infrastructure, not route or role authorization. Verify trusted current identity/role/membership on future sensitive operations; do not trust editable metadata or folder names.

Email confirmation uses `/auth/confirm#token_hash=...&type=email`, clears the fragment after hydration, then waits for an explicit user action before one same-origin JSON POST to `/auth/confirm/verify`. The bounded server-only adapter pins the Supabase origin/publishable key, verifies the hash, stages SDK cookies and releases them only for a confirmed matching user/session. Prior browser session values are not initialized/refreshed during confirmation; names allow stale-chunk cleanup on success. Fixed status text contains no token or raw SDK error. Exact `/` and `/packages` destination allowlists prevent open redirects. The screen/POST are dynamic/no-store/no-referrer/noindex. GET/HEAD do not consume links; no code-only PKCE callback was added. There is no HttpOnly-only session redesign: the browser/SSR SDK retains its cookie access requirements.

Owner-confirmed canonical origin is https://ghumnenp.vercel.app. Exact http://localhost:3000 is accepted only in non-production development; preview/custom origins need a separate review. [URL/template prerequisites](supabase/auth-api/URL_AND_PROTECTION_REVIEW.md) and prepared fixed-origin templates are proposals, not hosted changes. Current dashboard Site URL remains localhost and has no additional redirects; the new build is not deployed by this task. Local mocked HTTP/browser tests do not establish real Auth confirmation or deployed SSR behavior.

`src/lib/supabase/auth-fetch.ts` is the server-only network adapter for confirmation and proxy claims/session work. It permits only verify, refresh-token, user and JWKS requests on the configured origin, enforces verified HTTPS transport in the canonical flow, no-store/no redirects/a10s timeout, bounds/parses JSON and strips upstream failure text before auth-js can log it asynchronously. Fixed messages and selected known error codes preserve safe state handling; debug is off and console is not patched. This does not replace browser/server factories generally or modify the separately staged native test harness. [Final local security/deployment review and rollback plan](supabase/auth-api/CONFIRMATION_DEPLOYMENT_REVIEW.md) distinguishes source readiness from unverified Vercel configuration, immutable release/rollback artifacts and later Auth activation. No deployment/settings change is implied.

Private pages/responses are never shared-cached. Public listing caches are bounded by subscription, price, availability and placement expiry and invalidated on approvals, suspension, publication, entitlement and price/availability changes. Direct package routes cannot leak now-ineligible listings. Correctness cannot depend on a background expiry job alone.

Events contain no inquiry bodies or contacts. Agency analytics only aggregate its own data under current plan permissions. Shared-trip tokens are hashed, revocable and reveal a safe read-only projection without private notes or contacts. Retention/consent policy is pending owner approval.

## Verification and migration boundaries

Current checks are local: formatting, lint, strict types, unit/static-contract/target/planning and marketplace tests, PostgreSQL SQL/PL/pgSQL/probe/preflight syntax parsing and build. Browser suites verify feedback and homepage interactions, reflow, keyboard use and automated accessibility; actual results are recorded in `PROGRESS.md`. They establish local UI/contracts, not live database/auth/RLS correctness. The homepage and marketplace frontend are implemented locally; Supabase and database activation boundaries remain intact. No live search-completion claim follows from fixtures.

`supabase/migrations/202610200001` through `009` retain the ordered schema/workflow bundle. **001 is applied and recorded;002–009 remain held.** Identity001permits 2,000-character audit reasons;002/004 apply that limit to full stored review reasons. Complete subscription reasons retain their narrower 1,000-character limit in002. Existing006/007repairs are preserved. The original81assertions and129boundary assertions remain **210 prepared, unexecuted pgTAP assertions**; both suites need all nine migrations and an approved disposable target. The separate fixture-only001suite completed once under explicit approval with I01–I14 notice groups PASS, acknowledged rollbacks and unchanged independent snapshots; configuration mutation was excluded. No repeat or real Auth/API write is currently authorized. Later marketplace constraints/RLS, concurrency and service/application security remain pending. No migration/test runner opens a hosted write connection as part of the local quality gate.

`supabase/config.toml` is CLI configuration, not hosted Auth settings. Development is **Supabase Cloud only, with no Docker/WSL/Linux**. The app/allowlist and previously verified native connection match `enyfguwoqhcprqeuhain`; earlier hosted read-only catalogs verify001and its exact history row. Public Auth settings confirm email signup enabled and confirmation required; Auth Hooks are owner-confirmed None; CAPTCHA/leaked-password protection are confirmed disabled. Hosted Site URL remains localhost with no additional redirects. Canonical website origin is owner-confirmed https://ghumnenp.vercel.app, but deployment of the new confirmation code and URL/template approval are pending, as are SMTP/recipients/inbox. The separate staged Auth/API harness is prepared/offline-tested and never imported by application runtime. CLI2.121.0is only in ignored tooling and its token-based connection may mint a temporary role; it is excluded from this testing path. Existing-role native psql uses pinned verify-full TLS and private password prompts. No CLI push/repair/link, hosted setting or billing change is authorized. [The cloud plan](supabase/CLOUD_TEST_PLAN.md), [Auth/API protocol](supabase/IDENTITY_AUTH_API_TEST_PLAN.md) and [dashboard plan](AGENCY_DASHBOARD_IMPLEMENTATION_PLAN.md) separate completed evidence from future approvals. No local database stack is required or authorized.

Review the schema/RLS/grant/index bundle, confirm the separate named development target, apply only after authorization, then generate actual types and run integration checks. Production application/deployment require separate authorization; Mount Kailash is outside scope. No paid maps, search, AI, analytics, billing or messaging was provisioned. Prior targeted framework security patches are preserved; the earlier database preparation changed no runtime package or UI. The later owner-authorized V2 task adds safe frontend/domain functionality without activating Supabase.

## Ghumne V3 local frontend batch - 19-20 December 2026

The new application is isolated at `test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site`, based on `fc646c20bb8c64cad17ecde28f97b340c280e091`; runtime files were not copied over this checkout's unrelated unfinished work. Read `GHUMNE_V3_UI_UX_REVIEW.md`, `GHUMNE_V3_QA_REPORT.md`, `GHUMNE_V3_FRONTEND_PLAN.md` and `GHUMNE_V3_BACKEND_INTEGRATION_REQUIREMENTS.md` for the complete ledger. The exact new/modified/retired paths are in `GHUMNE_V3_CHANGE_MANIFEST.json`.

| Check | Actual result | Evidence |
| --- | --- | --- |
| ESLint | PASS; zero-warning threshold | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/lint-04b9f45b-e3b4-4ff8-806f-d2ffde69cfe2` |
| Strict TypeScript | PASS; next typegen + tsc --noEmit | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/typecheck-8ebf7973-cf55-47ce-b994-b84a1c159098` |
| Full units | 810 passed / 33 files; exit 0 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/unit-b7ccf4c8-9e60-489f-bcd2-0fe39a0d17b5` |
| Clean Production build | PASS; fresh generated build state, Next 16.3.8 Turbopack; exit 0 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/build-e423fa0c-7b45-417e-a0bc-af65124b991a` |
| Full local Production browser suite | 238 passed, zero retries/failures; exit 0 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/production-94869445-9478-4adb-96df-a1182c252a8c` |
| Connected Auth handlers with stateful provider mocks | 55 passed; exit 0; no hosted integration claim | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/connected-320bef38-7c79-43e3-beaf-035c859fa5cd` |
| Development marketplace/detail/agency suite | 12 passed; eight widths and 200% text; exit 0 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/development-32d48b43-5a63-4de2-b8b3-32be0a0e369b` |
| Additional gallery/mobile screenshot accessibility capture | 1 passed; same screenshot case extended; exit 0 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/development-c84a30ac-8f7c-4fcd-92fb-42b20acf49a0` |
| Original touch-focus repetitions | 10/10; URL, menu, focus and highlight assertions retained | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/touch-88a55842-92f7-4ef6-b52c-128fb6604132` |
| Unmount / browser Back lifecycle repetitions | 10/10; detached-listener and remount checks retained | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/history-34c427b3-e1e1-42df-832f-dfeca8beb9d7` |
| Original four-width history restoration repeated three times | 12/12; Back/Forward content, state, focus and motion | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/production-a12cbfe9-7feb-4072-b4cf-749391211c16` |
| Scoped source formatting | PASS; final document formatting recorded separately | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/format-check-400202d1-1f8f-40f5-8adc-6824f9f13309` |
| Exact-case local import closure | 223 source files / 643 local imports; zero errors | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/source-import-case-audit.json` |
| Protected / frozen / sealed preservation | 47 protected paths unchanged; frozen clean; both packets/archive intact | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/final-preservation.json` |
| Local resource / paint / layout observations | No external requests; observed public CLS 0 and login about 0.002; not field CWV | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/performance-delivery-sample.json` |

Discovery guides/collections, a compact canonical search, guided affordable planner, comparison/sharing, mobile navigation, device-local planning, agency/inquiry presentation and common EN/NP controls are implemented locally. Licensed media replacements include per-image attribution records and a local OFL Devanagari font. Long Nepali articles, embedded routing and optional dark mode remain as documented; real inventory, email, Auth/RLS validation, inquiry delivery and sync are blocked, not simulated as live.

All 47 protected Auth/transport/proxy/schema/pricing/availability/repository files match baseline hashes. The original planner enhancement module, package lockfile and official logo are unchanged. Frozen worktree remains clean at ad0eaced8b15e5edeb2ab175b98b283f93252da5; both sealed packets and archive match pinned hashes. The original root Git index is unchanged. Original historical root/frozen/sealed evidence was preserved. Some early V3 scratch screenshots were overwritten by legacy fixed paths; this loss is documented, not claimed recovered. Current 74 legacy images were checkpointed and future captures use fresh per-test paths.

No staging, commit, push, deployment, hosted request, SQL/Auth write or setting change occurred in this V3 batch. GO for separate local source review/commit preparation with documented limitations; no staging/commit is authorized by this result; **deployment remains NO-GO**. This dated record supersedes older foundation-only statements below/above without rewriting their historical evidence.

## V5 layer (22 December 2026)

Pure domain logic lives in `src/features/v5/` (`surprise`, `journal`,
`split`, `notifications`, `recap`) with no DOM or storage access, so all
matching, money math, derivation and statistics are unit-testable.
Client components in `src/components/v5/` own localStorage sidecars keyed
`ghumne.trip-split.v1:<groupId>`, `ghumne.journal-extras.v1` and
`ghumne.notifications.v1`; the Passport, Challenge and Together records
remain the sources of truth for memories, GP and group drafts. Routes:
`/discover/surprise-me`, `/passport/journal`, `/passport/wrapped`,
`/account/notifications`; Trip Split renders inside the existing Together
workspace. Backend integration targets are documented in
`GHUMNE_V5_BACKEND_INTEGRATION_REQUIREMENTS.md`.
