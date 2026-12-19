# Vercel build dependency repair

19 December 2026. **Local source/build verification PASS.** This is the pre-publication source report; final commit/push/deployment metadata is recorded in the separate local publication receipt and delivery report. Real hosted Auth/RLS/email behavior remains unverified.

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

## Exact proposed changed paths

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
- The existing CLI identity cannot access the specified Vercel team. GitHub public commit-status metadata independently confirms the original failed Vercel deployment `dpl_FU7LvbKjbEH4VBAcvR3dJAWU1ZTv`. New deployment status will be checked using GitHub after the authorized push.
- A successful local build does not verify hosted Supabase/Auth/RLS/email, image rights or Production environment-value provenance. Optional metadataBase remains unset in the test build and produces the existing social-image-origin warning.

## Safety and reproduction

Run from an independent checkout with Node 24 and npm 11.16.0: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test -- --maxWorkers=1`, `npm run build`. Browser UI regressions use `npm run test:deployment` (build first; installed Chromium/Edge required). For strict test containment use the existing offline verification preload with `GHUMNE_OFFLINE_VERIFICATION=1`, no external allowed ports and inert build-time public configuration. Task evidence records exact clean-environment commands. Do not supply real provider credentials or private Auth configuration to the mock runner.

The local validation used the explicitly inert publishable key convention, no private .env files and no hosted HTTP. Mock browser success responses are UI evidence, not real Supabase integration. Production retains hard-disabled inventory, inquiry submission and unreviewed signup/recovery/account operation gates.

## Publication gate

The approved commit message is `fix: resolve Vercel build errors and missing runtime dependencies`. Verify the final staged tree and protected release hashes, commit in the isolated checkout, confirm it is clean, then repeat clean-install/build verification from the committed source before the normal non-force `HEAD:refs/heads/main` push. Recheck the remote base first; never overwrite an advanced main branch. No remote preview-branch update, settings change, CLI deployment, promotion or rollback is part of this procedure.

Final Git SHA and GitHub/Vercel status cannot be embedded prospectively in their own immutable commit. They belong in the separately retained publication receipt and final delivery report. No successful deployment is inferred merely from a successful push. The existing frozen commit and both sealed packets/archive must remain unchanged. Nothing in this build repair authorizes Supabase, database, SMTP or real Auth operations.
