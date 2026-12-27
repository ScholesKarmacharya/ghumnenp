# Immutable traveler Auth candidate — local GO

4 November 2026. **Candidate construction and local validation PASS. Deployment and real hosted Auth/API testing remain NO-GO.** No application runtime changes were needed in this task. The previously approved logo changes are now explicitly pinned. No Git commit/tag/push, hosted request, real account/email/password operation, database migration, settings change or deployment occurred.

## Selected candidate

**ID:** `ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101`.

Directory: `build/auth-immutable-candidates/ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101/`.

[Application archive](build/auth-immutable-candidates/ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101.zip), [exact source manifest](build/auth-immutable-candidates/ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101/AUTH_RELEASE_CANDIDATE_MANIFEST.json), [SHA256SUMS](build/auth-immutable-candidates/ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101/SHA256SUMS), [construction provenance](build/auth-immutable-candidates/ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101/provenance.json) and [reproduction instructions](build/auth-immutable-candidates/ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101/REPRODUCE.md).

| Anchor                            | SHA-256                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| Application archive               | `13cf267baeb0e8da0a5a36af066f9f92a50c9bb1d99f4956d645a2510e217803` |
| Candidate seal.json               | `f574d82dac428f629fbdf960a472654111d629578c80e439d7e6456866b359da` |
| Application manifest, 138 inputs  | `fc55ec666e631a478ae4fad4c0a66be8828c58ce9edeac805f5ff9ee960e80d0` |
| Verification manifest, 139 inputs | `b6363335908c809814dceec88e2fb0b0451ec3574347cfd6ee46759df9c8337c` |
| Separate verification packet seal | `c022ef72a60f6763dd14844c1412d22932e2fc6c72793a2292c3c06d1cd4f1f0` |
| Official logo, original bytes     | `33e659342dec20b11e82cf9adbcf864c22560c9ab989ad7a197f1b91a87d1d92` |

The separate read-only verification packet is under `build/auth-immutable-verification/<same-candidate-ID>/`. It contains 139 inputs: 109 offline verification/tool/configuration inputs, three synthetic fixture files and 27 SQL text references. It is **not an application upload directory**. The application archive has 144 file entries: 138 under `source/`, one reviewed `delivery/.vercelignore`, and five provenance/manifest/checksum/reproduction/seal metadata files. No test fixture, test credential, SQL, private environment/link file, backup, certificate, node_modules, generated build or broad worktree overlay is in the application source/archive.

The current source manifest retains older audit inventories/status fields as historical provenance. Its `buildInputs` and updated upload allowlist own the exact current source pins; actual candidate status is this selected ID's construction provenance and validation receipts. Disposable test copies correctly remain marked officialCandidate=false; they are not the sealed candidate.

## Review since the previous successful simulation

All original 137 application and 136 verification paths were rehashed. Exactly two existing application sources differed: approved `brand-link.tsx` and `site-header.tsx`. The existing official PNG was absent from the prior manifest. It is the sole new application input. No other application source drift or unreviewed runtime dependency was admitted.

The new brand option affects only the shared header. The image remains 474×158, transparent and unedited, displayed at 125px mobile /160px desktop with automatic height, a reserved 3:1 frame and object-contain. Its link is `/`, named **Ghumne, home**. Footer/Auth wordmarks, neutral Account navigation, mobile menu, history/focus logic, Auth redirects and security boundaries are unchanged from their approved implementations. Fresh candidate browser checks verified logo proportions, exact pre/post-load geometry, keyboard focus and links/menu behavior at 320/375/768/1440px.

Required public `/packages`, comparison/detail boundaries, homepage/planner, Auth/account routes, navigation, fonts/media, types and configuration are retained. The pure pricing/eligibility presentation dependencies remain the previously reviewed public foundation. Unfinished richer marketplace/agency/backend work remains excluded. Source import edges and public image references were checked before construction; the isolated production build and output traces demonstrated closure. The live repository remains unavailable and inquiries remain disabled. Migrations 002–009 are not required or executed for traveler Auth.

Local tooling changes are limited to new `scripts/build-auth-immutable-candidate.mjs` and `scripts/Seal-GhumneAuthCandidate.ps1`; updated `scripts/prepare-auth-offline-simulation.mjs`, `scripts/run-auth-offline-simulation.mjs`, `scripts/lib/offline-verification-input.mjs` and its `.d.mts`; the branding entry in `playwright.auth-offline.config.ts`; seven guard cases in `src/tests/unit/auth-release-input.test.ts`; the two input manifests; this review and PROGRESS.md. Stage now requires the sealed candidate rather than a working-tree source fallback. Existing runtime/security code and all migrations remain unchanged.

## Immutability and reproducibility

Both application and verification packets were constructed in fresh directories, hashed and sealed **before validation**. Every ordinary file is read-only; NTFS ACLs deny Everyone Write/Delete and retain ReadAndExecute. Explicit write-open and new-file-create probes were denied in both packet roots. The application ZIP and checksum sidecar are protected too. No build/cache/dependency directory is created inside either sealed packet.

This is a content-addressed source candidate with local filesystem protections, not hardware WORM storage. An owner/administrator can deliberately change ACLs. Any content/entry/attribute drift invalidates the pinned seal; retain the published hashes as the identity anchors. Stage and runner guards check the sealed input packets, reject writable/extra/linked/traversing/drifted inputs and fail closed. Validation runs only in fresh disposable copies, never the sealed source. No source files are linked to the broad worktree or the original frozen release.

The application archive reproduced **byte-for-byte** in a separate local file with the same SHA-256. All **144 ZIP entries** were decompressed/read and matched their expected content hashes. ZIP entries are sorted, have fixed UTC timestamps/modes and use the pinned installed writer. Rebuilding is not asserted byte-identical across different toolchains; a fresh construction intentionally receives a new UUID/time. Stored source/metadata bytes are the reproducibility anchors.

Build provenance: Node **24.18.0**, Windows x64, Next **16.3.8**, TypeScript **6.0.3**, Playwright **1.63.0**; exact package/lockfile inputs and 22,905 installed dependency-file hashes are recorded. Lockfile SHA-256: `39bd0a55b554fd1f4f52d984314d1be451d8afefa809e026372c3f614fa2661a`. Stage copies locally installed dependencies only if every file matches the sealed catalog; no package download/install or generated dependency cache fallback is permitted. Default Vercel/Turbopack build parity remains unverified; the local production recipe is explicit webpack.

## Actual candidate validation

Primary disposable copy: `test-results/auth-turn4hc35-2d60d6cd-e9f9-466d-bd33-8e7268d881d1/`; receipts: `build/auth-immutable-validation/simulation-2d60d6cd-e9f9-466d-bd33-8e7268d881d1/`.

Independent network copy: `test-results/auth-turn4hc35-daf02c25-d220-46f9-aa74-5fc796929308/`; receipts in the corresponding `build/auth-immutable-validation/simulation-daf02c25-d220-46f9-aa74-5fc796929308/`. This separate build owns fresh ephemeral TLS; existing connected-test certificates are not overwritten.

| Check                                        | Actual result                                                                                               | Exit   |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------ |
| Clean isolated production build              | PASS, webpack                                                                                               | 0      |
| Strict application + verification TypeScript | Both PASS                                                                                                   | 0 each |
| Lint / scoped formatting                     | 11 + 11 batches PASS                                                                                        | 0 each |
| Complete unit suite                          | **881 passed**, all 31 files, no failed/pending cases                                                       | 0      |
| Connected actual-handler/stateful Auth mocks | **55 passed**, no failed/skipped/flaky cases                                                                | 0      |
| Complete release browser suite               | **182 passed**, no failed/skipped/flaky cases                                                               | 0      |
| Original touch-focus repetitions             | **30/30 consecutive**, retries 0                                                                            | 0      |
| Original history-restoration repetitions     | **30/30 consecutive**, retries 0                                                                            | 0      |
| Network diagnostics                          | **60 checks PASS**, zero unauthorized listener hits                                                         | 0      |
| Production fixture/output exclusion          | PASS; 23 traces /3,391 entries; zero boundary, fixture/private-credential/SQL-reference/environment markers | 0      |
| Archive integrity and reproduction           | 144 entries matched; identical regenerated ZIP                                                              | 0      |
| Prior-artifact preservation                  | 464,511 entries; full file hashes/size/type/link targets matched                                            | 0      |

The 182 release browser checks comprise 126 Auth/public cases (including 15 marketplace Production cases), 25 homepage, 16 focus/history, nine logo and six infrastructure checks. Development-only fixture routes are excluded from the application candidate and are not part of this Production browser matrix. Unit verification retains their separately isolated pure fixtures. Existing assertions were not weakened. Seven new packet-guard cases raise the full unit total from 874 to 881; the focused 39-case guard suite also passed before construction.

Connected tests execute actual Next handlers and the installed Supabase SDK against a loopback stateful provider model. UI interception cases are separate browser evidence. Neither proves real Supabase integration, JWT signatures, RLS, mail delivery or session behavior. Finite Node socket/DNS guards, owned exact-target HTTP/CONNECT proxies and sanitized environments remain enforced; canonical-looking HTTPS test requests reach only loopback. No real user/email/password change occurred. No pgTAP suite or hosted SQL was executed.

The actual runner operations were **build, static, unit, connected, browser, touch, history-repeat, verify**, stopping on any failure. The separate network copy ran build then diagnostic. Full child commands, CWD, environment names, exit codes and logs are in each operation's commands.json. No hidden retries or forced successful exits were used.

## Retained construction failure and preservation

The first construction attempt, `ghumne-auth-20261104-fc55ec666e63-9d6d5866-f4d9-4703-9830-4246293674a1`, stopped with exit 1 at archive ACL setup. PowerShell grouped two unparenthesized path concatenations into one combined path. Its verification packet had sealed successfully; the application/archive protection was incomplete. That attempt is **failed/unapproved**, even where provisional metadata describes intended official construction. Do not use it.

The failure logs and all partially constructed artifacts remain intact. The local PS expression was corrected to two parenthesized paths, checked to produce exactly two results, re-pinned in the verification manifest and used only in a fresh construction. The selected candidate passed both sealing probes before any candidate test ran. No test failure was retried until green; this was a diagnosed local construction-tool failure, not an application/hosted failure. Windows sandbox launch error 1909 later affected several orchestration launches; the same bounded local checks ran through required tool escalation with their network guards intact.

Baseline and preservation receipts: `build/auth-immutable-task-e12c839c-98d2-4643-a533-c394a8f583e4/`. Successful construction, archive reproduction, ACL logs, screenshots and final attestation: `build/auth-immutable-task-661878c0-c8d7-484a-8256-552e22c576b5/`. Generated caches/builds/dependencies/TLS/browser outputs remain in fresh task/disposable roots. The preflight unit command may generate its normal local Vitest cache; it is excluded from the dependency catalog and candidate. Earlier lost ignored artifacts remain **unrecovered**.

Root HEAD/index remain `668304208b077589d931d9109b26d511db26b85e` / `f909e466a9ba61c5ec5577dd3c88a54a2280c5a053a9a3dd15d808793f3cb7be`. Frozen release remains Git-clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`; its index remains `c31eb1d009bd3149f8b74b372b0b4988c37f5491db8f4985e89f2c4f338f29bb`. SQL and application runtime were not edited. The nine migration hashes remain unchanged, including 001 `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`.

## Security findings and hosted blockers

No newly demonstrated local Critical application finding was introduced by candidate construction. The reviewed server getUser-before-profile boundary, self-only account DAL, conditional display-name edit, operation-specific transports, exact-Origin/JSON CSRF checks, recovery-only authorization, strict `/`/`/packages` return allowlists, success-only cookie staging, private/no-store/noindex responses and logout uncertainty/fencing remain intact. Preserve the limits: not every SSR cookie is HttpOnly; scope-local logout does not instantly invalidate every access JWT or recall an accepted write; SQL also permits owner avatar_url edits and admin profile reads even though this account UI/DAL is narrower.

**High blockers before hosted/public use:** real signed-JWT/Auth/Data API/RLS/trigger and cleanup behavior; password minimum/character policy; SMTP/recipient/inbox readiness; installed TokenHash templates and URL configuration; production environment-value provenance; current full deployment/source identity, permission/protection/trigger behavior; sensitive infrastructure capture and actual fallback eligibility. These remain unverified. Historical owner findings (email confirmation required, Hooks None, CAPTCHA/leaked-password protection disabled, localhost Site URL/no redirects) were not refreshed remotely.

**Residual risks:** physical devices/WebKit/Firefox not covered by the Windows Chromium matrix; Vercel default build parity; provider rate/session/refresh/OTP configuration; local versus global revocation and in-flight writes; Free-plan backup restore not tested. Five unchanged historical documentation-format failures remain outside scoped formatting; no repository-wide formatting pass is claimed. Consult `AUTH_PRODUCTION_READINESS_REVIEW.md`, `AUTH_HOSTED_VALIDATION_PLAN.md` and `AUTH_DEPLOYMENT_PLAN.md` for the retained boundaries.

## Reproduce locally without changing the candidate

From the existing workspace, use the **copied** verification tool, not a broad-worktree source reconstruction:

```powershell
$ghumneId='ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101'
$ghumneCandidateRoot=Join-Path (Get-Location) ('build/auth-immutable-candidates/'+$ghumneId)
$ghumneVerificationRoot=Join-Path (Get-Location) ('build/auth-immutable-verification/'+$ghumneId)
node (Join-Path $ghumneVerificationRoot 'inputs/scripts/build-auth-immutable-candidate.mjs') verify $ghumneCandidateRoot f574d82dac428f629fbdf960a472654111d629578c80e439d7e6456866b359da
$env:GHUMNE_SEALED_CANDIDATE_ROOT=$ghumneCandidateRoot
$env:GHUMNE_CANDIDATE_SEAL_SHA256='f574d82dac428f629fbdf960a472654111d629578c80e439d7e6456866b359da'
$env:GHUMNE_REVIEWED_APP_MANIFEST_SHA256='fc55ec666e631a478ae4fad4c0a66be8828c58ce9edeac805f5ff9ee960e80d0'
node (Join-Path $ghumneVerificationRoot 'inputs/scripts/prepare-auth-offline-simulation.mjs') stage
```

The final command creates a new disposable copy and returns its absolute simulation.json and staged runner. Run the matrix above using those exact returned paths, stopping on the first error. Original application/test worktree content is not an input fallback. Installed dependencies must match all sealed hashes; there is no fetch/install. Never run a build in candidate/source, unseal a packet, reuse old output leaves or copy the test environment into Production. These instructions describe future local reproduction; no extra reproduction beyond the recorded archive check is implied.

## Decision and exact next approval

**GO: retain this selected immutable source candidate for further reviewed testing. NO-GO: hosted writes, upload, deployment or promotion.** The source candidate is not a hosted deployment or sealed Vercel build artifact. Do not push main or call deployment hooks to publish it.

Next bounded approval: **fresh hosted read-only readiness prechecks for project enyfguwoqhcprqeuhain**, with explicit BEGIN READ ONLY, plus verified nonsecret dashboard findings. No users, emails, settings or tests that write data are included. A traveler-only execution/cleanup packet also needs separate local preparation/review: the older five-actor/privileged-role harness is not authorized by this release task. Cleanup scope approval must precede account creation and remain separate from actual deletion approval. Template/settings changes, real Auth/API/password/profile tests, cleanup, staged upload, canonical promotion and rollback each require their own exact approval.

## Exact application inputs and source hashes

These are the 138 files under candidate/source, not the unrelated dirty working tree. The manifest additionally records byte counts/import/source provenance. Delivery policy and the five metadata files are accounted for separately above. The separate verification manifest records all 139 non-runtime inputs and hashes.

| Application path                                                         | SHA-256                                                            |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `next.config.ts`                                                         | `813c2230772499ac94b25bfa76d595df965be96233d2925d3da8542ca178ba81` |
| `package-lock.json`                                                      | `39bd0a55b554fd1f4f52d984314d1be451d8afefa809e026372c3f614fa2661a` |
| `package.json`                                                           | `93766e8faa9b989769d1ff9dabe9a5857ea12b57060708c0d774432a8c4303f8` |
| `postcss.config.mjs`                                                     | `dfac7ac2d86d326a0e5adb024e7943c181393ed17a5fcb8f0315b24c7da6ddde` |
| `public/images/ghumnelogo.png`                                           | `33e659342dec20b11e82cf9adbcf864c22560c9ab989ad7a197f1b91a87d1d92` |
| `public/images/home/annapurna.webp`                                      | `4ac2f8bf2c219993bb75d7913a5e5e8a9019416065f617e37214be443c61d604` |
| `public/images/home/bandipur.webp`                                       | `3392b4797c2c834581857230a3d0b76760098d3bac99fbcd64860ac81c99a5dc` |
| `public/images/home/camping.webp`                                        | `515ccf3d6593ecc9ffd01a8d05b31b4f4379662c05cde4ff44271365b77b6ee5` |
| `public/images/home/canoe.webp`                                          | `1d29306b2169057b0b5b2f43e622d6888bd423ba884b72e4d77c2ec074fc1463` |
| `public/images/home/chitwan.webp`                                        | `ccaec9fefe94157468fa075b28bb137364cc0d160657015228fc06a79f84b7cf` |
| `public/images/home/dolpo-guide.webp`                                    | `f260ebab082c50de27088d530f1ad473f478c6ca9906e362a4ab3a9dbc6225fd` |
| `public/images/home/helicopter.webp`                                     | `90e6a42ae5ddf94cefe2c925fb782f3b93e5c6accd9cef5f8e2bc5207248409e` |
| `public/images/home/heritage.webp`                                       | `387dac8e5526c1768303f314ec2054104c8041146a6e993693a88a4ad8b59c78` |
| `public/images/home/langtang-sunset.webp`                                | `e7a168eba3dca199f765fc6111448f890cc743486f295464b89926a8c800c937` |
| `public/images/home/monsoon-guide.webp`                                  | `09b52093392aa52bf0cef344b8ced362933c5b465fe0913ea5aea6bd3e1310ce` |
| `public/images/home/mustang.webp`                                        | `980a59409a1b7381e92691060a9b166049f5d1b629a94941d1aca675ad48a970` |
| `public/images/home/overland.webp`                                       | `b34217f0ced803b3d7b881396479ccd3f75d27e1a71353de793856301ed4641a` |
| `public/images/home/permits-guide.webp`                                  | `8f2ad4b0c43156fc4fc3b331ba27d66d76fd7d122d741f5118a7ad99ed816a9f` |
| `public/images/home/photography.json`                                    | `91559cec83d6e6b7f34d0aceb338c664ba2688a57e933954af85cb7475f98d98` |
| `public/images/home/pokhara.webp`                                        | `59eafe26644d6bf2d7837c2c3eedc1c568bda3aefe9413348f90edac8f5b6e0d` |
| `public/images/home/rara.webp`                                           | `c8b844c43bd370711727c145b0ce3f2523877aedba9f1892a353368395b089d1` |
| `public/images/home/teahouse-guide.webp`                                 | `f7544608e49b641c99afc7d09b107768f785a6d0849fcd7743ac43bdc622ebb6` |
| `src/app/(auth)/account/page.tsx`                                        | `cbb666423342326fae25d78e8b125ed824061c18043f8f51666cc77c0c005fe1` |
| `src/app/(auth)/forgot-password/page.tsx`                                | `cc8a63bc8bdce2ccd0fe2b7b98c3b24b66d06cab7487e901349fb6eb8530866a` |
| `src/app/(auth)/login/page.tsx`                                          | `5f61a994d2c74aed389fee78bef8c7b10b2ce4fcb55a93f1dfc66a1312213ce0` |
| `src/app/(auth)/reset-password/page.tsx`                                 | `5bb339b6307905dedc1c26b3d0504c5b3b502bac49e28e6cc3033220035def28` |
| `src/app/(auth)/signup/page.tsx`                                         | `04c9b22fabcf9d1c7724668e21de0a99df85087ab35666ffa9b92a016864c04f` |
| `src/app/(public)/agencies/[agencySlug]/packages/[packageSlug]/page.tsx` | `4f5645730b600227dcd9a9df819a3340ef7f4ba2301b541c0f655dc00e7e2a62` |
| `src/app/(public)/error.tsx`                                             | `5e19ff9c9cf114a311482713bc3de18cb6880296b5708e8d6c74f140a25ec208` |
| `src/app/(public)/layout.tsx`                                            | `6328f30e3214533dbaf0b6fb8d16abc4fa6b08f9641044baf449e3ada98c6856` |
| `src/app/(public)/loading.tsx`                                           | `1257b410d55e679ad5438df309f0fd439c801c1bb56ac3d3514e2bbc536d3855` |
| `src/app/(public)/packages/compare/page.tsx`                             | `68916d60af4c216279194afe18af64b4c66700d1ce4f42be739d4d0076692b83` |
| `src/app/(public)/packages/loading.tsx`                                  | `4e5bd90d1523ae9bb9b89f999034fc8e0abd3345920130c7f142f81dfab32700` |
| `src/app/(public)/packages/page.tsx`                                     | `cb8bc1ca4cb4f1a6334b86ddef7591c29a48d8021c015ab7005c51a599562b09` |
| `src/app/(public)/page.tsx`                                              | `f949091a3d2f9e840a9325c6a8cbf11ccc523a666744b2b4fe23e99beb2be19e` |
| `src/app/auth/account/profile/route.ts`                                  | `1fe72aa07bf09e38c70b442e6fc9df2edd65233fa204cf723693ced5d0fe7bad` |
| `src/app/auth/account/route.ts`                                          | `ab48a30421d00c0b9b62b2fb2433a3a8df928c181541939f0f8ed69b89cd0eab` |
| `src/app/auth/confirm/page.tsx`                                          | `f08198efae82219f9ef0ccaa1e2178bef9b5c767f0f30abc011eb40db99adce9` |
| `src/app/auth/confirm/verify/route.ts`                                   | `64e00b008ed3a48d535120b4f582025bb46283b356cd2e10ad0ccf6f691cd8da` |
| `src/app/auth/login/route.ts`                                            | `d7738af92f7dbbe0acc339dc085f981f318f52e2e6fcafe217e721bc07f67e44` |
| `src/app/auth/logout/route.ts`                                           | `7c687f45720284939409ade58005969a9f0ec9e1e07494d48d40d7d947f46f42` |
| `src/app/auth/recovery/request/route.ts`                                 | `a417e157747253ebb17ad7c51e873f9268027d445ff9f259d1cb99b20855c654` |
| `src/app/auth/recovery/reset/route.ts`                                   | `ce547419db6cd6ec5b482e2477ac2820c6d69f5886c8bbe82cd3c9896c94e8e1` |
| `src/app/auth/signup/route.ts`                                           | `0c87635a37d2e5288e072a6ef87c90e249305c6dc17f36b1e984e8e1f5cdf0b3` |
| `src/app/fonts/playfair-display-italic.woff2`                            | `54af24bd0f911f0fd7399d5445ea2023ff501d6a69f2d728f1213072f977ab14` |
| `src/app/fonts/playfair-display.woff2`                                   | `e0c764a8e9e1cce92163c55bac4b2ad6cd4cf8c696ce2289ab5c41565e65b7e2` |
| `src/app/fonts/playfairdisplay-OFL.txt`                                  | `566be814f8e96e93dfa16101331557eb6b5467e9e03f627c0910fe93ca12300e` |
| `src/app/fonts/plus-jakarta-sans.woff2`                                  | `153fc85b70298beeb1d61a5f723331649e7f23bb77302a66e61cb3e2fbdb5e79` |
| `src/app/fonts/plusjakartasans-OFL.txt`                                  | `995c7199cab65954f545996326755daee7b63cc6b42b06c13da1f9502ab08a99` |
| `src/app/global-error.tsx`                                               | `8f95f59ebe910473dce14a7c354de5740f697d23e22111a7e10d9220f794f19a` |
| `src/app/globals.css`                                                    | `df65bc54dcb7eeafaf9fe002a4f3dd62ef1f642766de7f70b5ebd623c69016f3` |
| `src/app/layout.tsx`                                                     | `4d5ebb5b2df7b97505f99cef2b5b773d71c9ab9ec8b60f16e8e9a05d585db294` |
| `src/app/not-found.tsx`                                                  | `2970d1fb776b183fbfd4df2d57c3efc1373a34fe355e57369c902bf462cf34f2` |
| `src/app/tokens.css`                                                     | `27602e2326bb35bfb63a9e49043042a8ff5b0e935298c8c778cede638d857baa` |
| `src/components/auth/account-notice.tsx`                                 | `26c6e37b60dd013d362d74a18d5e3d691828246e3411b06a14638577f9d4e5de` |
| `src/components/auth/account-panel.tsx`                                  | `280509a5fdf8f0d747ebdde632c13a400d36d55d8e0012085a799140332159ac` |
| `src/components/auth/email-confirmation.tsx`                             | `efcb8273cfd2f57ad0c4bc26b4b690595c0cd8471603669f5322352598740907` |
| `src/components/auth/forgot-password-form.tsx`                           | `419ac6b8bd5ac2761b82c6c9327cb1b66c16caa113c7b64f9a84aac219393e81` |
| `src/components/auth/login-form.tsx`                                     | `13439183718d05016b379e1909b53345cb399ecb543e4d6c3ec37cef6b208c3a` |
| `src/components/auth/recovery-shell.tsx`                                 | `83ebeb5729936b002a7d0c18249ca7399da8e8d987821b4146c6fa687eda749d` |
| `src/components/auth/reset-password-form.tsx`                            | `28b96eb0e416bff745254d70ac0a516ce14509915c5f6e30754949da7f0cf55d` |
| `src/components/auth/signup-form.tsx`                                    | `5e5e130c03625574d9b7035a19616e87b712f2c98d7874ae328bd821813cc02f` |
| `src/components/home/agency-section.tsx`                                 | `f186938bb0fca100bf31191fd82a6fa062c024b30c5da5d99b6672f922054530` |
| `src/components/home/destination-grid.tsx`                               | `042245aafe8e7d2ffec064309cd2d9be4585c08e426dbeb1de0d2148ca8d8066` |
| `src/components/home/home-enhancements.tsx`                              | `e4e7cd142e11a8f0f97180e9254ace234e669e123f9da29d17495d273f7f722b` |
| `src/components/home/home-hero.tsx`                                      | `43ecdd011d0bbae8e21fc496ce68fd38a22ce82d920917ddcd65737210afb71c` |
| `src/components/home/icon.tsx`                                           | `405df35da472f9578c7cc0c63083797ed6693fe2590db91b787b188d238e65a1` |
| `src/components/home/package-showcase.tsx`                               | `3bb2cfe515f9c594cbf80834bb2ff82f98bccbd07e9f1565435a5c148ce529e4` |
| `src/components/home/section-heading.tsx`                                | `e6a542d2d11ca9d345cc3681d4e3f8c372f7af04304888117c6ff5ef150dcf78` |
| `src/components/home/travel-stories.tsx`                                 | `97005a66ab114bccc65ee830bf52a935743669ea8d52a7b2ff12ebdc66c26b37` |
| `src/components/home/trip-finder.tsx`                                    | `31fcbb1cf71c5dea386a06545d762d50645462df6c71fe68d811b1537764d07f` |
| `src/components/home/value-pillars.tsx`                                  | `c46c2c2a7ea5ac34c38289c611b3ecfaca3e7460c773f728c4f317e09e57e10e` |
| `src/components/layout/brand-link.tsx`                                   | `ba403efe04ffedcbebc97587b7677ab60cdf82ad4da9ceb9aa76365207696995` |
| `src/components/layout/navigation.ts`                                    | `a9f5c1bbdeb27d2d8e5ec733a50cecffdf6b92a2df98b2ea6136b301dc13fac4` |
| `src/components/layout/site-footer.tsx`                                  | `5498f22802b05846dc27f61cae492b17a6022c023e1ecd0910b75dab72367c2e` |
| `src/components/layout/site-header.tsx`                                  | `d9646a16f3c80fad2e29ba22fbf00fcca679c3622df402b4b8e3775f40c149dc` |
| `src/components/layout/site-navigation.tsx`                              | `5a036777ec9a83fb5df5c177b76664d9420a778e494d642f0a7556dcd5b6d7d6` |
| `src/components/packages/applied-filter-chips.tsx`                       | `328a66c66a9e769590ee565185fab168cc58ae5d734b4c8fe8317857c1b5861a` |
| `src/components/packages/comparison-controls.tsx`                        | `fe21f793714137db567f730ca0f3786f29888b46da959a943c85130c0a5fa3f7` |
| `src/components/packages/comparison-draft.ts`                            | `7e945989e9fbf14528b916df6baaa52111cf7f60f400a8f64284080a78574407` |
| `src/components/packages/comparison-matrix.tsx`                          | `8d48316f2767cc120bc79bda1b2568fa7e2d01fa848c4c84cab64312766c13d9` |
| `src/components/packages/comparison-page.tsx`                            | `fad786635682a07d4764d7f21bea4e4b237267b892358a143472ac5aea732a6c` |
| `src/components/packages/marketplace-navigation.tsx`                     | `3f687f9b933cf902a5fb56344e031f459caf0964e3ab8168deeeffb57713eeb4` |
| `src/components/packages/marketplace-paths.ts`                           | `ed5c6fa252f7bb6ed3e624ba1ab1f221ab0237dffda6a8cd872ace8c27c67980` |
| `src/components/packages/marketplace-view.ts`                            | `d366fe37d287451be5b7960ab70ba7d7c10e8e786f0f4dfc18ce3fb27b6190a8` |
| `src/components/packages/package-card.tsx`                               | `79d975be75c9e19246ac76ee9ab46f665a2437598c5418899c47ac800a798340` |
| `src/components/packages/package-photo.tsx`                              | `ea903174479a56df8261d0f9ec7845a4588ac92758a951eaf3950ffd9202949c` |
| `src/components/packages/search-controls.tsx`                            | `597a1a472632ea478ea24f4cec7a6e17af38608d312de4fd055d068a2f2e906b` |
| `src/components/packages/search-page.tsx`                                | `6fd7ff8059120908ee328f6cee32bb738b977829bc94f8c67164097528b7f9bf` |
| `src/components/packages/search-skeleton.tsx`                            | `b2920f960385afd66105599d3226bc23c62b3dadfd520734677a3a185854f4f6` |
| `src/components/ui/button-styles.ts`                                     | `c3e4e9aebaf0462180f2eaafd518534dc2cf6bd79154b9e20218964a4a72e47c` |
| `src/components/ui/button.tsx`                                           | `c9927c18d77dc710f571593b58e54f45110a97420e4be99496b763d295093e13` |
| `src/components/ui/feedback.tsx`                                         | `f37331f50b5b27f2ae4ac30d0b1cb523324d41363f5b82d74a68f4353e865be6` |
| `src/components/ui/field.tsx`                                            | `cd042ac69ea2098c101f7f6cbfcded251b374c5f095ce81b22bddbadbaeb7819` |
| `src/components/ui/input.tsx`                                            | `426181b3d00bbc7809c1cb5791047c817b666348a144d27627f3d0c6e72c6e01` |
| `src/components/ui/link.tsx`                                             | `151a18a28e4ce4d962ad05916607cf9cf250ebdf9fbc14c46ea8ba153f90617b` |
| `src/components/ui/loading-state.tsx`                                    | `3fb444ff82463aae6254089e416a3f47e820420e4f13615e9f72f287d71eebca` |
| `src/components/ui/select.tsx`                                           | `f1859828717b32802c00b423fe17463c44f9b425c9bdcff6986949d1114d85b7` |
| `src/features/auth/account-events.ts`                                    | `76d5d872cdc91a6a9a21ae81e8525b315d2d7bbd69e48237ec49dc9cbd119b97` |
| `src/features/auth/account-policy.ts`                                    | `fa2c3d037f05d6b2a48599dcded8e37f97d9f97d49ba3ad2863b7e1919ac5f1f` |
| `src/features/auth/confirmation-policy.ts`                               | `afa5eb5649035ffdd09b06ee34faaf58653ebcffc64f2c4b78b79f5c754d4ca8` |
| `src/features/auth/login-policy.ts`                                      | `6f15fe335d7965e4c94f2d295d3f7505558769db9b92cfa14e5a1b9981639172` |
| `src/features/auth/recovery-policy.ts`                                   | `3b2d5da07b83c0a1038f120a69821a703886da4162c6eb44a71eff9f609e7c50` |
| `src/features/auth/signup-policy.ts`                                     | `dc3f1366cbc675dee549833abd849be132e6a98d5788552e35e7a9754fa5e2ea` |
| `src/features/availability/check.ts`                                     | `3cbb047e86b3c2d69621c7fa73809cb87cbcf5819e047914779c497fd977694b` |
| `src/features/home/content.ts`                                           | `6c8e2fb17d61bea1231373a36ac66e12be1035f4838a77b780b91d008caeb175` |
| `src/features/home/planning.ts`                                          | `c554c6d57a75624b50e5404fcf7ac42599571c501ec31b52026774c8357153c6` |
| `src/features/packages/contracts.ts`                                     | `0ed87411c520f8d93735af2bb52bee51f40376845735f057d758bf1f0601e452` |
| `src/features/packages/paths.ts`                                         | `5b5c52189dddbcd1ccfb327d18617a75c539109d2610a280019823d06f1cbde9` |
| `src/features/packages/repository.server.ts`                             | `b801eb958e109872cbcd6a26cd9123ae78f15054207fa5ae25a6c003d27bcc08` |
| `src/features/pricing/group-quote.ts`                                    | `1b880fb127e9264ce4ab6e4e10bfe71c485f7f84adb4df65c9996d9abc957e8f` |
| `src/features/search/applied-filters.ts`                                 | `d92b6b90ade4f6862ea50ad3daaf3a26ae4dfa3fef89d477108d49c13bd6f32c` |
| `src/features/search/comparison.ts`                                      | `d7de76c7a1ae9393ea4112a5316dbd33decccfd9bf4d367f06f2250db7cc59bc` |
| `src/features/search/filter-form.ts`                                     | `7111325eb36c2619e97f5f3d107bcc83a5ade2f6306df588af1bc0de722556d3` |
| `src/features/search/query.ts`                                           | `5bd2e7035dd89992818508a8c410b8ce15e507ceb4640ab58b15fc90e5ab59db` |
| `src/features/search/service.ts`                                         | `be23f6fd489a4bd6facfd83b4efaf29b08ba89e36f13921aa45c75d47596bf10` |
| `src/lib/env/public.ts`                                                  | `e083c84486bcf29abbcf3e15737e8e5cb1e85c90e4fb270c79a91dd6898f5f60` |
| `src/lib/env/schema.ts`                                                  | `ea9cac285294ede568731d1430b626b1e6e59b967faf515f9ef89fa1616a7ea2` |
| `src/lib/supabase/account-client.ts`                                     | `0606b29e9bdfe431e236c9704bd0aabe3859401226f2009c8c59ef6100fb7f99` |
| `src/lib/supabase/account-configuration.ts`                              | `15ba7705b1e5b4d66ea55b84b4b86e54a44a3f166c22dac28622e68e25412595` |
| `src/lib/supabase/account.ts`                                            | `563508dbca2e0c065169fee6a6a7c5ca03f6d0b2e023a5fc038df36b1ae076d2` |
| `src/lib/supabase/auth-fetch.ts`                                         | `b8196a82c1f8892c693bd074e506a2fac61831a639f7536b37f6e410245a4d06` |
| `src/lib/supabase/confirmation.ts`                                       | `68a45ce3936fd6d0f8f70537fe96d4ecbe0aee2cf01640db1ad8c8a00a12f3ef` |
| `src/lib/supabase/database.types.ts`                                     | `36a1e7100bb3e317b07bb0eed7885ac277e94cac3d43c47cac12109889479e64` |
| `src/lib/supabase/logout.ts`                                             | `7eae1d9cb31876fd3e3f43bb6351d5754d0029680ff46975387474d42b532225` |
| `src/lib/supabase/password-fetch.ts`                                     | `2b934b47e91e992fb874d8d3c6bb0a03c441deb4549c64325d45375441062cec` |
| `src/lib/supabase/password.ts`                                           | `4385bb5f8477f907a2aa09990287dc7b0b74589762e0299b57c402dc3ffb18d6` |
| `src/lib/supabase/proxy.ts`                                              | `a9ab9789dea869dc45693c4ece5444f5d710f07696e93fd3309a78d5923e1346` |
| `src/lib/supabase/recovery-configuration.ts`                             | `ffb3cabb4412cd3079eb4ffda1a9c42f46e38875926b4810ebc312a40dc82aab` |
| `src/lib/supabase/recovery-http.ts`                                      | `b169cd5775b01482619d564f6904250352e050ae975fed7454e3504fa8cc89bd` |
| `src/lib/supabase/recovery.ts`                                           | `3e37035561bab5e86396417a6a95d7cd3fa6a29aba1374f32d86ed9d7ab5345e` |
| `src/lib/supabase/session-response.ts`                                   | `1962b1ad90addf31a85cd6b46d5594a802f91e83c3d029c7245c2b113a4d3ccb` |
| `src/lib/supabase/signup-configuration.ts`                               | `52dc9f241c5b49c48151bc4b7df371e23f1c54a7de578e2c828605c7a480d044` |
| `src/lib/supabase/signup-fetch.ts`                                       | `6e34283c808c47db627e894e1a89e6e5d8f723d44d262f0cdedd31f499ef1f15` |
| `src/lib/supabase/signup.ts`                                             | `8458977cae9fde8761d6a32d9b33c06db71ddc8184e77355029ab6f0954098d6` |
| `src/lib/utils/cn.ts`                                                    | `5424ae91da0283645b2deec8945963cc470b5b877a98b5feed205cf59e413c26` |
| `src/proxy.ts`                                                           | `26b04b2e9f6108eeb268ce70f85a3de0a3786bdf0ec295c6a082c3fee696f3fb` |
| `tsconfig.json`                                                          | `bf7dad6e919d7fd77e1273b0216f7b960a5efe22747fdcc09c37110e073cc1cd` |
