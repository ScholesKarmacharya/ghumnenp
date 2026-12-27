# Vercel build dependency repair

19 December 2026. **Build repair committed, pushed and successfully deployed according to Vercel GitHub status.** Real hosted Auth/RLS/email behavior remains unverified. This local delivery report adds publication outcomes to the committed pre-publication report; it is not a further code commit.

## Cause and scope

`c7fba74bd44f713c1feea56fadba329aca63d18f` committed application routes and components without 32 imported runtime files. Four tracked dependencies still contained older source. The complete import graph resolves on the dirty original checkout but was absent from the Git tree. All 36 restored runtime dependencies match the previously reviewed sealed application source hashes. No Auth algorithm, role boundary, redirect allowlist, transport restriction or marketplace readiness gate was changed.

The fix is prepared from c7fba74 in a separate detached Git worktree. The original dirty checkout is not staged or overwritten. Existing logo, font and image assets, package-lock.json and Next.js configuration were already committed; they are retained unchanged. No runtime import-case errors or case-colliding Git paths were found.

## Exact missing runtime modules

- `src/features/auth/account-events.ts`
- `src/features/auth/account-policy.ts`
- `src/features/auth/confirmation-policy.ts`
- `src/features/auth/login-policy.ts`
- `src/features/auth/recovery-policy.ts`
- `src/features/auth/signup-policy.ts`
- `src/features/availability/check.ts`
- `src/features/packages/contracts.ts`
- `src/features/packages/paths.ts`
- `src/features/packages/repository.server.ts`
- `src/features/pricing/group-quote.ts`
- `src/features/search/applied-filters.ts`
- `src/features/search/comparison.ts`
- `src/features/search/filter-form.ts`
- `src/features/search/query.ts`
- `src/features/search/service.ts`
- `src/lib/supabase/account-client.ts`
- `src/lib/supabase/account-configuration.ts`
- `src/lib/supabase/account.ts`
- `src/lib/supabase/auth-fetch.ts`
- `src/lib/supabase/confirmation.ts`
- `src/lib/supabase/logout.ts`
- `src/lib/supabase/password-fetch.ts`
- `src/lib/supabase/password.ts`
- `src/lib/supabase/recovery-configuration.ts`
- `src/lib/supabase/recovery-http.ts`
- `src/lib/supabase/recovery.ts`
- `src/lib/supabase/session-response.ts`
- `src/lib/supabase/signup-configuration.ts`
- `src/lib/supabase/signup-fetch.ts`
- `src/lib/supabase/signup.ts`
- `src/proxy.ts`

## Supporting changes

- Restore reviewed homepage content/planning contracts, database types and restricted SSR refresh transport. Database type updates describe existing contracts and do not execute SQL.
- Exclude generated build/test trees from TypeScript traversal.
- Add root-anchored Vercel upload exclusions for private files/evidence, keeping every application import. In particular `/supabase/` must not exclude `src/lib/supabase/`.
- Add relevant unit/browser sources, three local email-template references and scoped offline regression tooling. Templates are source proposals only; nothing is installed on Supabase.
- Two pure validation contracts and one synthetic fixture module support unit regression only; live inventory remains hard-disabled.
- Repair the existing test:auth command and add test:deployment. The new runner uses owned loopback services, blocks hosted HTTP, strips private environment inheritance, uses explicitly labeled mock gates and preserves nonzero failures. No runtime import depends on test scripts.

## Validation

| Check                                   | Result                                                                                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clean dependency installation           | 417 packages installed with npm ci from the unchanged committed lockfile; no existing node_modules junction or dirty-checkout dependency fallback |
| Production build                        | Default npm run build /Next 16.3.8 Turbopack PASS, including route generation and proxy; no missing-module errors                                 |
| TypeScript                              | Exact npm run typecheck /next typegen + tsc --noEmit PASS                                                                                         |
| ESLint                                  | npm run lint, zero-warning threshold, PASS                                                                                                        |
| Complete committed unit suite           | 743 passed /26 files, native hosted-network access blocked                                                                                        |
| Production browser regression           | 195 passed, zero failures/skips/flaky results/retries; includes 110 mocked Auth UI and 85 public/branding/marketplace cases                       |
| Original touch-focus repetition         | 10/10 passed, actual focus and URL asserted                                                                                                       |
| Original history-restoration repetition | 10/10 passed                                                                                                                                      |
| Dependency/case/upload audit            | All 148 application dependency inputs present; zero case collisions; zero runtime inputs excluded by .vercelignore                                |

Validation ran in an isolated Git checkout based on c7fba74, not the dirty original checkout. Only explicitly selected source, tests and configuration were copied and staged. Existing assets and the lockfile came from Git. No private environment file was copied. The test build uses explicitly inert public configuration; real Vercel values were not read or displayed. New test infrastructure and this report are scoped-format checked. Exact commands, hashes, failures and receipts are under `build/vercel-build-fix-73043e0f-6ee6-4291-9898-13c8e1ab72dd/` in the original local workspace.

The browser suite uses mocks/intercepted local application responses for Auth success cases; it is not real Supabase integration. Unit assertions exercise actual handlers with provider mocks. Production tests confirm unavailable package/search/comparison states and 404 development fixtures; no mock inventory is represented as a real offer. No existing assertion was weakened to pass.

## Exact committed changed paths

- `.vercelignore`
- `package.json`
- `playwright.deployment.config.ts`
- `scripts/lib/block-auth-test-network.mjs`
- `scripts/lib/connected-auth-network.mjs`
- `scripts/lib/local-test-server.ts`
- `scripts/lib/loopback-proxy-policy.ts`
- `scripts/lib/offline-server-network.mjs`
- `scripts/lib/offline-verification-network.mjs`
- `scripts/lib/playwright-output.ts`
- `scripts/lib/recovery-mock-configuration.d.mts`
- `scripts/lib/recovery-mock-configuration.mjs`
- `scripts/lib/signup-mock-configuration.d.mts`
- `scripts/lib/signup-mock-configuration.mjs`
- `scripts/serve-deployment-test.mjs`
- `scripts/setup-deployment-test.mjs`
- `scripts/test-deployment.mjs`
- `src/features/auth/account-events.ts`
- `src/features/auth/account-policy.ts`
- `src/features/auth/confirmation-policy.ts`
- `src/features/auth/login-policy.ts`
- `src/features/auth/recovery-policy.ts`
- `src/features/auth/signup-policy.ts`
- `src/features/availability/check.ts`
- `src/features/home/content.ts`
- `src/features/home/planning.ts`
- `src/features/inquiries/contract.ts`
- `src/features/packages/contracts.ts`
- `src/features/packages/paths.ts`
- `src/features/packages/repository.server.ts`
- `src/features/packages/supabase-contracts.ts`
- `src/features/pricing/group-quote.ts`
- `src/features/search/applied-filters.ts`
- `src/features/search/comparison.ts`
- `src/features/search/filter-form.ts`
- `src/features/search/query.ts`
- `src/features/search/service.ts`
- `src/lib/supabase/account-client.ts`
- `src/lib/supabase/account-configuration.ts`
- `src/lib/supabase/account.ts`
- `src/lib/supabase/auth-fetch.ts`
- `src/lib/supabase/confirmation.ts`
- `src/lib/supabase/database.types.ts`
- `src/lib/supabase/logout.ts`
- `src/lib/supabase/password-fetch.ts`
- `src/lib/supabase/password.ts`
- `src/lib/supabase/proxy.ts`
- `src/lib/supabase/recovery-configuration.ts`
- `src/lib/supabase/recovery-http.ts`
- `src/lib/supabase/recovery.ts`
- `src/lib/supabase/session-response.ts`
- `src/lib/supabase/signup-configuration.ts`
- `src/lib/supabase/signup-fetch.ts`
- `src/lib/supabase/signup.ts`
- `src/proxy.ts`
- `src/tests/e2e/auth-account.spec.ts`
- `src/tests/e2e/auth-confirmation.spec.ts`
- `src/tests/e2e/auth-integration-fixes.spec.ts`
- `src/tests/e2e/auth-login.spec.ts`
- `src/tests/e2e/auth-recovery.spec.ts`
- `src/tests/e2e/auth-signup.spec.ts`
- `src/tests/e2e/branding.spec.ts`
- `src/tests/e2e/helpers/reduced-motion.ts`
- `src/tests/e2e/homepage-focus.spec.ts`
- `src/tests/e2e/homepage.spec.ts`
- `src/tests/e2e/marketplace-comparison-production.spec.ts`
- `src/tests/e2e/marketplace-detail-production.spec.ts`
- `src/tests/e2e/marketplace-production.spec.ts`
- `src/tests/e2e/public-foundation.spec.ts`
- `src/tests/fixtures/detail-scenarios.ts`
- `src/tests/unit/auth-account.test.ts`
- `src/tests/unit/auth-confirmation.test.ts`
- `src/tests/unit/auth-integration-links.test.ts`
- `src/tests/unit/auth-login.test.ts`
- `src/tests/unit/auth-proxy.test.ts`
- `src/tests/unit/auth-recovery.test.ts`
- `src/tests/unit/auth-signup.test.ts`
- `src/tests/unit/detail-navigation.test.ts`
- `src/tests/unit/home-planning.test.ts`
- `src/tests/unit/homepage-focus.test.ts`
- `src/tests/unit/marketplace-comparison.test.ts`
- `src/tests/unit/marketplace-filters.test.ts`
- `src/tests/unit/marketplace-presentation.test.ts`
- `src/tests/unit/marketplace-readiness.test.ts`
- `src/tests/unit/marketplace.test.ts`
- `src/tests/unit/package-detail.test.ts`
- `src/tests/unit/public-foundation.test.ts`
- `src/tests/unit/recently-viewed.test.ts`
- `src/tests/unit/saved-trips.test.ts`
- `supabase/auth-api/templates/confirm-signup-local.html`
- `supabase/auth-api/templates/confirm-signup.html`
- `supabase/auth-api/templates/reset-password.html`
- `tsconfig.json`
- `VERCEL_BUILD_FIX_REVIEW.md` (this report)

## Retained failures and limitations

- Offline npm ci stopped on an uncached tarball. Public-registry npm ci then installed 417 packages successfully from the unchanged committed lockfile. npm reported the existing ESLint deprecation and two unapproved optional install scripts; no package upgrade or install-script approval was made.
- The first default Turbopack build failed because the generic offline verifier denied PostCSS worker loopback IPC. A task-only preload now permits only the generated `.next/build/` worker and its exact parent-supplied 127.0.0.1 port; external network remains denied. Failed output was moved into the unique task evidence directory without overwriting historical files. The successful build uses the unchanged default `next build`, not a bundler fallback.
- The first browser startup failed before assertions because Playwright FullConfig stores outputDir on its project. The new setup now uses that explicit project output, validates its presence and normalizes the exact source root. No application code or assertion was changed for this correction.
- The existing CLI identity cannot access the specified Vercel team. GitHub public commit-status metadata independently confirms the original failed Vercel deployment `dpl_FU7LvbKjbEH4VBAcvR3dJAWU1ZTv` and the successful new deployment recorded below.
- A successful local build does not verify hosted Supabase/Auth/RLS/email, image rights or Production environment-value provenance. Optional metadataBase remains unset in the test build and produces the existing social-image-origin warning.

## Safety and reproduction

Run from an independent checkout with Node 24 and npm 11.16.0: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test -- --maxWorkers=1`, `npm run build`. Browser UI regressions use `npm run test:deployment` (build first; installed Chromium/Edge required). For strict test containment use the existing offline verification preload with `GHUMNE_OFFLINE_VERIFICATION=1`, no external allowed ports and inert build-time public configuration. Task evidence records exact clean-environment commands. Do not supply real provider credentials or private Auth configuration to the mock runner.

The local validation used the explicitly inert publishable key convention, no private .env files and no hosted HTTP. Mock browser success responses are UI evidence, not real Supabase integration. Production retains hard-disabled inventory, inquiry submission and unreviewed signup/recovery/account operation gates.

## Actual publication and preservation

- Commit: [`fc646c20bb8c64cad17ecde28f97b340c280e091`](https://github.com/ScholesKarmacharya/ghumnenp/commit/fc646c20bb8c64cad17ecde28f97b340c280e091).
- Message: `fix: resolve Vercel build errors and missing runtime dependencies`.
- Normal non-force `HEAD:refs/heads/main` push succeeded; a separate ls-remote confirmed the exact SHA on GitHub main.
- Both the precommit and postcommit clean installs/builds passed. The second npm ci installed 417 packages from the committed lockfile using the populated offline cache, followed by a fresh default Turbopack production build with no old .next output.
- Vercel automatically triggered deployment `AUPPXycXySiM579aQfyZ68A1XgFP`. GitHub Vercel context reports **success /Deployment has completed**, checked at `2026-12-19T07:13:13.3038478Z`.
- [Vercel deployment](https://vercel.com/beastkarma2060-4797s-projects/ghumnenp/AUPPXycXySiM579aQfyZ68A1XgFP). Direct CLI/team access and private build logs were unavailable; success is independently verified through GitHub commit-status metadata. Canonical-domain alias assignment was not independently inspected.
- The exact 94 committed paths and bytes match the tested allowlist; the retained isolated checkout is Git-clean.
- Original dirty checkout source, status and index were unchanged before adding this local delivery report. The original frozen release remains clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`; both sealed packets, original manifests and archive hashes match their protected baseline.
- Worktree: `test-results/auth-turn4hb2-vercel-build-fix-73043e0f-6ee6-4291-9898-13c8e1ab72dd/site`. Local-only verification artifacts and receipts remain under the unique task roots; prior evidence was not deleted. Previously lost ignored artifacts from earlier tasks remain unrecovered.
- Only GitHub main was pushed. `frontend/design-preview` remains at `c7fba74`; its older failed deployment was not replaced. Original local branches were left untouched rather than switching the dirty checkout.

## Remaining limitations

No remaining module-resolution/build blocker was found for the repaired main source. The optional metadataBase warning, existing dependency-maintenance notices, image-rights work and real hosted Auth/API/RLS/email verification remain separate. The unchanged preview branch would need this fix before a new Preview build can use it. No Supabase request, real account/email/password operation, SQL migration, SMTP setting, Vercel setting, manual deployment, promotion, rollback or force push was performed. Mock-only evidence is not hosted security validation.
