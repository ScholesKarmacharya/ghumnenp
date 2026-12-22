# Homepage history restoration — overnight Phase 1

4 November 2026 Nepal time. **Phase 1 PASS.** Local application changes are limited to the two explicitly authorized files. No hosted operation, Git write or official candidate was performed.

## Proven cause

The original `unmount removes the handoff listener and cannot focus a detached planner` assertion was reproduced unchanged against the old 137-input application. Its diagnostic exit code was **1**. Transparent test instrumentation recorded:

1. Next had installed a non-null home history entry with its router marker and opaque tree.
2. The mobile navigation hydrated before the homepage enhancement listener; the explicit planner activation saw zero listeners.
3. Navigation's fallback assigned `location.hash`. Chromium created a fragment entry with **null state**.
4. Navigation to `/packages` committed normally and removed the homepage listener.
5. Back selected `/#trip-finder` with null popstate state. The installed Next 16.3.8 App Router explicitly returns without restoring a route for a null-state popstate. Marketplace content remained rendered and the listener stayed absent.

This is an application history-integration defect during partial hydration, not a proxy failure, a listener-counter-only problem or an assertion that merely ran too early. The installed Next linking guide documents native history integration; its `app-router.js` history/popstate implementation establishes the null-state behavior. No dependency was patched.

Before evidence: `build/auth-overnight-4hc34/simulation-38387574-a14b-455a-9430-2ccfa1b97361/history-8db075cd-b49c-414e-b92a-d87eceae65ca/`. Safe extracted metadata is in `build/auth-overnight-4hc34/task-7d1c8abb-a887-456d-a733-1d99431bf363/history-root-cause-before.json`. The older C3.3 failed trace is also retained.

## Correction and retained failed intermediate revision

- `src/components/layout/site-navigation.tsx`: the early fallback retains native fragment focus/scroll behavior, then immediately replaces that new entry's null state with the previously saved opaque current history state. It does not reconstruct Next internals, add a route, poll focus or delay navigation.
- `src/components/home/home-enhancements.tsx`: ordinary same-document planner activation also supplies the current opaque history state to `pushState`, including before Next's passive history patch is installed.

The first revision used only `pushState` in the early fallback. The original history case passed, but **15/16 navigation cases passed and the rapid same-task focus case failed**, exit 1. Synthetic early activation retained focus on the menu trigger because plain history mutation omitted native fragment focus. That revision and failure are preserved under `simulation-35f2889d-9200-4075-8e2b-c25d10da058a/navigation-4843828d-2a2c-4113-bb16-25cc06f8cccc/`; it was diagnosed before revising the fallback. The final implementation restores native behavior while repairing the persisted state. No assertion was removed or relaxed and no blind retry was used.

## Tests and tooling

`src/tests/e2e/homepage-focus.spec.ts` adds safe history metadata (booleans, public path/hash, public heading, active element and listener count), final focus diagnostics, four responsive Back/Forward tests with three cycles each, and immediate traversal reversal. Original lifecycle, focus, hydration and reduced-motion assertions remain intact. Tests assert actual matching page content as well as URL and listener lifecycle. No router state is injected by tests.

Test-only changes: `playwright.auth-offline.config.ts`, `scripts/{prepare-auth-offline-simulation,run-auth-offline-simulation}.mjs`, and `scripts/lib/offline-verification-input.mjs`. They add explicit history/navigation modes, 30-repeat selection, fresh C3.4 namespaces and a required explicitly reviewed application-manifest hash. Missing hashes fail closed. Existing finite loopback roles, exact-target proxies, strict source roots, output guards, zero retries and true cleanup/exit statuses remain enforced.

## Final Phase 1 results

Application manifest: **137 inputs**, SHA-256 `5f59bad2fbf3d6834379d199e084da3ccd34a94b5c872e8cfec3ebbdfb06a6e2`.

Verification manifest: **136 inputs**, SHA-256 `253809736757a8765139455b4b86f294b7c3bbfc4267fc81e621a0ec5a67bd43` (106 verification inputs, three isolated fixture files, 27 SQL text references). Application scope did not expand. Previous manifest bytes were preserved before modification.

Authoritative fixed-source tree: `test-results/auth-turn4hc34-c52954d7-d484-4e5a-b1f6-e6016ecb9608/`. Receipts: `build/auth-overnight-4hc34/simulation-c52954d7-d484-4e5a-b1f6-e6016ecb9608/`.

| Check                                            | Actual result           | Exit   |
| ------------------------------------------------ | ----------------------- | ------ |
| Clean isolated production build                  | PASS                    | 0      |
| Original focused history test                    | 1 passed                | 0      |
| Complete focused navigation file                 | 16 passed               | 0      |
| Original history test, repeat-each 30            | 30 passed consecutively | 0      |
| Original homepage touch test, repeat-each 30     | 30 passed consecutively | 0      |
| Connected actual-handler/stateful Supabase mocks | 55 passed               | 0      |
| Strict application + verification TypeScript     | Both PASS               | 0 each |
| Lint / scoped formatting                         | 11 + 11 batches PASS    | 0 each |

All browser runs used one worker, no retries, zero failed/skipped/flaky cases in the final revision. Commands are recorded in each receipt's `commands.json`; `browser-results.json` contains individual runs and safe attachments. Before/after metadata confirms the restored home entry retains the home router tree and the next explicit planner activation focuses the live unique heading.

## Limits and next gate

These are local Chromium/Edge emulation and mocked-provider results, not physical-device or hosted Supabase evidence. No visual redesign, Auth boundary, marketplace state implementation or migration changed. Free-plan backup restore remains untested. Deployment remains **NO-GO**.

Phase 2 may now start using a freshly staged independent copy of these exact manifests. A successful Phase 1 does not substitute for the complete fresh simulation, later security review, hosted validation or separate candidate/deployment authorization.
