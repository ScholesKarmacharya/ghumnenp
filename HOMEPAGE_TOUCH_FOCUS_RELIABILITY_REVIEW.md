# Turn 4H-B.2 — Homepage touch-focus reliability

Local implementation and evidence, 3 November 2026. Deployment remains **NO-GO**. This work does not authorize release preparation or any hosted operation.

## Cause and evidence

The old homepage installed its document click-capture listener in a passive effect and cached the planner heading/panel at effect installation. Header activation therefore had two independent owners: native capture could focus the planner before React closed the mobile menu, while React/Next Link could process navigation before the passive homepage listener existed. Updating the fragment alone did not establish that focus had reached a live planner heading.

The unchanged original touch test reproduced **28 passes / 2 failures in 30 repetitions**, retries disabled. The failures retained the correct fragment but reported an inactive focus target and two streamed heading matches. A new instrumented ordering assertion also failed deterministically on the old source: `focus()` was called while the mobile menu was still open. Instrumented diagnostic traces passed 24 and then 48 observations; they changed scheduling and do not disprove the original failures. The exact native event interleaving in each intermittent failure was not captured; the competing lifecycle ownership and premature focus are confirmed, while attributing every failed run to one browser event ordering would be an inference.

## Runtime change — exactly two files

- `src/components/layout/site-navigation.tsx`: handles a plain, same-document planner activation in React, prevents the competing Next Link transition, closes the menu, then requests focus once in the layout effect after that commit. Repeated activations are coalesced per intent. Escape, outside interaction, menu toggle, breakpoint change and unmount cancel or discard pending intent. If focus moved elsewhere, the request does not steal it. Different routes/queries and modified clicks keep their original behavior.
- `src/components/home/home-enhancements.tsx`: registers/removes the planner listener with the layout lifecycle, resolves the current visible, connected target from this homepage's main element at activation time, and acknowledges successful handling. The initial fragment/hydration path makes one attempt when ready and preserves focus in a field someone already started editing. Header links are excluded from the older capture handler; hero/itinerary preference handling remains in place.

There is no added focus delay, animation frame, retry loop or autofocus polling. The pre-existing 1,200ms highlight and 250ms highlight-release timers are unchanged. Scroll offset, motion preference, content, styling and form/query contracts are preserved. Initial native fragment handling remains available if the homepage boundary is not hydrated yet. Browser Back is not treated as a new explicit planner activation that should take focus from another control.

Final SHA-256:

| File                    | SHA-256                                                            |
| ----------------------- | ------------------------------------------------------------------ |
| `home-enhancements.tsx` | `3bfb30b855608fe69bdcda3f33b8a53aa1d09a6430ed797f5e20c6f70decfe9f` |
| `site-navigation.tsx`   | `3a8ee41f803564bb0565ecc2a0598aa6bb32318b974651b73b0a2701f044cab4` |

## Regression tests

New files:

- `src/tests/unit/homepage-focus.test.ts`: 19 strict URL/query and unmodified-activation cases.
- `src/tests/e2e/homepage-focus.spec.ts`: 11 browser cases covering live target/menu ordering; 320/375/768px touch and draft preservation; 1440px keyboard and repeated activation; rapid activation; reduced motion; delayed hydration; avoiding focus theft from an already-edited field; unmount, listener disposal and remount. Tests reject runtime/hydration diagnostics.

The original `homepage.spec.ts` and its strict URL plus `toBeFocused()` assertion are **unchanged in this task**. No success-response interception replaces real homepage interaction. Focus instrumentation observes new regression cases only; the repeated original case is uninstrumented.

The first expanded test attempt reported 7 passes / 4 failures: three new tests used the nonexistent label “Wildlife” instead of “Wildlife & jungles”; the fourth incorrectly expected automatic focus immediately on browser Back. Those tests now use the actual label and test listener restoration followed by a fresh explicit activation, retaining strict focus assertions. One earlier isolated build failed on a new observation's boolean/string DOM type before any browser tests; this was corrected to a boolean. All these attempts remain recorded.

## Isolated runner and artifact protection

New `scripts/test-home-focus.mjs` and `playwright.home-focus.config.ts` create a UUID directory for each run. Every Playwright invocation has an explicit guarded `browser` or `connected` output leaf. The runner uses a fresh isolated source copy without `.env`, Git metadata or migrations, inert configuration and outbound network blocking. Connected Auth uses the existing stateful loopback model, including its ephemeral local TLS certificate; it does not contact the real canonical domain or Supabase.

Necessary test-only compatibility changes:

- `scripts/serve-auth-test.mjs`: allow the fresh isolated site's guarded path.
- `scripts/serve-connected-auth.mjs`: accept matching isolated site/TLS directories, retaining the original runner defaults.
- `scripts/setup-auth-test-server.mjs`: validate the explicit workspace, resolve scripts/preloads from it and pass isolated TLS paths.
- `scripts/lib/local-test-server.ts`: optional child working directory.
- `scripts/lib/run-local-node.ts`: optional child working directory.

Playwright runs with the new site's working directory, so existing screenshot calls also write inside the new site rather than overwriting historical screenshots. No recursive delete or move was used. Durable logs and JSON results live separately under `build/test-home-focus-4hb2/`.

**Previous incident:** Turn 4H-B.1 accidentally let Playwright clean the broad `test-results` directory, deleting ignored historical artifacts and the frozen checkout directory. Its 169 tracked files were reconstructed from retained Git/index data. Lost ignored manifests, receipts, screenshots and caches were **not recovered**. The checks here protect what existed at this turn's start; they cannot recreate or attest the missing historical evidence.

## Validation

| Check                                           | Actual result                                                                       |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| Full unit suite                                 | 842/842, exit 0                                                                     |
| New lifecycle browser suite                     | 11/11, exit 0                                                                       |
| Original touch test after fix                   | 50/50 consecutive repetitions, exit 0, retries 0                                    |
| Combined local Production browser run           | 168/168, exit 0: 126 Auth/public, 25 homepage, 11 new focus, 6 infrastructure       |
| Connected Auth actual-handler/stateful-mock run | 53/53, exit 0                                                                       |
| Strict TypeScript and type generation           | Exit 0                                                                              |
| Zero-warning lint                               | Exit 0                                                                              |
| Isolated Production builds                      | Passed for all final browser runs                                                   |
| Formatting                                      | Task-scoped check; whole-repository check flags five unchanged historical documents |

Formatting of all 13 task paths passed with exit 0. The whole-repository formatting check returned exit 1 for five existing warnings: `ARCHITECTURE.md`, `AUTH_LOGIN_IMPLEMENTATION_REVIEW.md`, `AUTH_RECOVERY_IMPLEMENTATION_REVIEW.md`, `AUTH_SIGNUP_IMPLEMENTATION_REVIEW.md` and `MARKETPLACE_IMPLEMENTATION_REVIEW.md`. Their bytes match this turn's baseline; this task does not reformat unrelated documentation.

Evidence IDs under `build/test-home-focus-4hb2/<id>/`:

| Run                           | ID                                     | Outcome                            |
| ----------------------------- | -------------------------------------- | ---------------------------------- |
| Pre-fix original touch ×30    | `1cfe7afa-a95d-4dfc-86f2-545a150a645d` | 28 pass / 2 fail, exit 1           |
| Pre-fix ordering assertion    | `aa409b1d-9873-4d4c-a44a-f94ee2f35f24` | 1 fail, exit 1                     |
| First post-fix paired ×5      | `cdf7c7c8-15b4-421d-a0f2-6b69dd21a9ed` | 10 pass, exit 0                    |
| First expanded suite          | `2563c5c7-f63d-489a-a7cd-7a216a9886a2` | 7 pass / 4 new-test errors, exit 1 |
| Corrected focused suite       | `0bfd8aff-e869-4ffb-924e-3564cab076aa` | 11 pass, exit 0                    |
| Final original touch ×50      | `df523fd0-32e1-46a4-be75-647ce923643a` | 50 pass, exit 0                    |
| Full Auth/public/homepage run | `14fead51-6cba-4e3d-b8c6-d34b1c4a07aa` | 168 pass, exit 0                   |
| Connected Auth                | `215d26b9-d32a-4e0a-a1d3-b64c05cce8f7` | 53 pass, exit 0                    |

Each browser run retains `run.json` (source hashes, arguments and exits), `browser-results.json` (every repetition's outcome), browser/build logs, and a server lifecycle receipt. Repeated executions are not new distinct tests.

The failed early build is `42dac67c-c01a-4183-b994-9800467db934` (exit 1, zero browser tests); initial build-only inspection is `3b225f74-9d0a-4a15-999f-73e4629420a0` (exit 0). Final lifecycle receipts acknowledge cleanup, natural process exit 0 and released ports. Connected negative tests emit existing SDK diagnostics for deliberately malformed cookies and unavailable mock sign-out; the runner's inert secret-marker scan passed. Do not interpret those expected injected failures as hosted observations.

Screenshots from the full run are isolated under `test-results/auth-turn4hb2-14fead51-6cba-4e3d-b8c6-d34b1c4a07aa/site/test-results/homepage-turn1/`, including `homepage-1440-full.png`, `homepage-768-full.png`, `homepage-375-full.png`, `homepage-320-full.png` and planner close-ups. These are new local captures, not recovered historical evidence.

## Exact authored paths and final preservation

There are **13 source/configuration/documentation paths** in this turn: the two runtime files, two new regression files, new runner/config, five existing test-only helper/server files listed above, this report and `PROGRESS.md`. No existing homepage test or Auth test was edited. Disposable copies, logs, screenshots, the preservation checker and result receipts are ignored test artifacts, separate from those authored paths.

The final preservation receipt is `build/test-home-focus-4hb2/preservation.json`. It checks the 351 source/config/document baseline and all 1,921 pre-existing artifact files/links. The frozen checkout remains Git-clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, with 169 tracked files and retained index SHA-256 `c31eb1d009bd3149f8b74b372b0b4988c37f5491db8f4985e89f2c4f338f29bb`. Its existing artifact bytes are checked individually, rather than relying only on a cached Git status. The 18 payload files and lost original manifest are not confused: this turn preserves the reconstructed checkout, while the earlier lost ignored manifest remains unavailable.

All migration/source baseline hashes outside the named scope are unchanged, including migration 001 SHA-256 `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`. Generated `next-env.d.ts` was restored to this turn's saved original bytes after route type generation. No historical output was removed or overwritten in this turn.

Windows sandbox logon error 1909 reappeared. Necessary local checks used separately approved execution outside that blocked identity, without changing Windows account settings or global Git configuration. Frozen Git checks use only a command-local safe-directory declaration and optional locks disabled. Remaining harmless build warnings concern the nested isolated lockfile/workspace root; no runtime configuration was changed to hide them.

## Limits and decision

The observed local failure is fixed under the recorded conditions; no intermittency occurred in the final 50-run original test. Finite Edge/Chromium touch emulation does not establish reliability on every physical mobile browser. iOS Safari/Android device testing remains outstanding. Real Auth/JWT/Data API authorization, email delivery, hosted password policy and recovery restoration remain unverified. Live marketplace inventory remains disabled. Nonzero assertion/build/cleanup exits are preserved; no failed result is converted into success.

Stop after local validation. No Auth release candidate, commit, push, hosted request, configuration change, migration or deployment was performed.
