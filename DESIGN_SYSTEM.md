# Ghumne design system

<!-- GHUMNE_V41_CURRENT -->

## V4.1 Passport and Challenge - 22 December 2026

The original app adds scoped Passport cover/page treatments, generic SVG district stamps, native-dialog claim/perfect-score sheets, restrained gift/trophy line art and eight-width collection/quiz layouts. Existing typography, UI tokens, buttons, feedback and form controls are reused. No UI framework or new photograph was introduced.

Stamp identity NP-1.0.0 pins a sourced ecological collection and permanent ink color for every district: 16 mountain, 40 oval/Hill and 21 rectangular/Terai. Registry ink colors are collectible identities, not new global UI tokens. The original logo PNG is embedded proportionally with a monochrome SVG mask; it was not redrawn. Transparent vector frames/text and curved oval labels are reusable. Print-resolution logo export still needs approved vector artwork.

Local references, self-recorded visits, agency demonstrations and verified counts are explicitly separated. Perfect-score motion is brief, silent and disabled for reduced motion. Native dialogs provide modal semantics, labelled close actions and constrained safe-area scrolling. Common EN/NP labels reuse existing localization; native editorial review remains pending. Evidence and limits: GHUMNE_PASSPORT_IMPLEMENTATION_REVIEW.md, GHUMNE_CHALLENGE_IMPLEMENTATION_REVIEW.md and GHUMNE_V41_QA_REPORT.md.

<!-- END_GHUMNE_V41_CURRENT -->

<!-- GHUMNE_V4_INTEGRATED -->

## Active original application - V4 integration, 21 December 2026

The active frontend is now the original `C:/Users/Acer/Desktop/CODE/GhumneAd` application on `http://localhost:3000`. Discover, Passport, Challenge and Together are integrated routes of that project. The V3/V4 isolated snapshots remain historical evidence and are no longer the application users need to run. This section supersedes older snapshot-only status statements below.

The approved frontend dependencies, official logo/design system and existing marketplace/planner behavior have been retained. The account hydration mismatch was reproduced with a pathname change before layout hydration and corrected by a stable initial mobile-dock render. Auth authority, Supabase/database/migrations and SMTP were not changed. Backend features remain gated.

See [GHUMNE_V4_INTEGRATION_REVIEW.md](GHUMNE_V4_INTEGRATION_REVIEW.md) for root-project validation, localhost verification, preservation evidence and remaining hosted limitations. Exact integration paths/hashes are in `GHUMNE_V4_INTEGRATION_MANIFEST.json`. Deployment remains **NO-GO**; no commit or push is part of this integration.

<!-- END_GHUMNE_V4_INTEGRATED -->

<!-- GHUMNE_V4_CURRENT -->

## V4 four-experience extension - 21 December 2026

Implemented only in the isolated V4 source documented in GHUMNE_V4_UI_UX_REVIEW.md. The existing Forest Green, Sand, Terracotta, Warm Ivory and Deep Charcoal tokens, official logo and Jakarta/Playfair/Nepali fonts are retained without another UI framework or dependency.

- Primary desktop navigation: Discover, Passport, Challenge, Together; supporting Saved trips, Account, For agencies and Discover shortcuts. The mobile dock uses the four experiences plus Account. Existing menu-commit planner focus/history is preserved.
- Experience headings, tabs, compact stats, feature-local notices, confirmed scoped resets, loading/error feedback and photographic fallbacks are reusable. New typography and controls use existing tokens.
- New form grids use zero-minimum base columns and native fieldsets permit shrinking. Phone gutters/panel padding are bounded without shrinking 200% text. The dock stays hidden while a marked local form has focus, including actions/selects, and while the navigation menu is expanded.
- Native progress elements use the Forest Green token. Daily quiz timers have no decorative motion; untimed practice provides the accessible alternative. Result/question focus follows committed targets, skips unrelated intentional navigation focus and avoids retry loops.
- Photographs reuse the reviewed V3 sources and visible author/licence/changes credits. No unlicensed map, new external image or replacement logo is introduced. Memory photo selection is a temporary local preview only.
- Common new EN/NP controls are translated. Editorial/question prose and native-language review remain explicitly incomplete. Local records/GP/requests never imply verification, synchronization or live rewards.

Historical design-system material below is preserved; the active V4 token/CSS paths live under the isolated source, not the older root application.

<!-- END_GHUMNE_V4_CURRENT -->

<!-- GHUMNE_V3_CURRENT -->

> Current local frontend status (20 December 2026): see the dated Ghumne V3 record at the end of this document and GHUMNE_V3_UI_UX_REVIEW.md. Older foundation-only status statements are historical. Runtime work is isolated in test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site; it has not been merged, committed or deployed. Hosted backend/Auth work remains paused.

Authority: master specification section 4. Implementation tokens live in `src/app/tokens.css` and are available as Tailwind utilities and CSS variables. This document records practical defaults where the specification intentionally leaves values open.

## Color roles

Use warm neutral backgrounds, forest-green primary actions, and a restrained clay accent. Keep travel images as the visual focus when destination content is implemented. Use semantic tokens instead of introducing a new palette in each feature.

The approved V1 palette is Forest Green `#173D38`, Sand `#D5C6AD`, Terracotta `#C26A43`, Warm Ivory `#F6F2E9`, and Deep Charcoal `#26342F`. Named brand tokens feed the existing semantic roles: forest primary/focus, one consistent ivory page background everywhere (full-width bands never switch hue), charcoal foreground, sand decorative borders, and terracotta accents. Inset/muted light surfaces are tints of the same ivory (`home-inset`/`surface-muted`), so light sections never patchwork. Scarlet/burgundy are reserved for the reference-style accents (primary CTAs in homepage bands, auth header band, dark magazine/footer sections). White control/card surfaces and the existing semantic status colors remain available. Primary hover uses a darker forest shade.

Forest text on ivory has 10.67:1 contrast; charcoal on ivory 11.64:1; charcoal on sand 7.75:1; supporting text on ivory 5.84:1. Terracotta on ivory/white has only 3.46:1/3.86:1 contrast: use it for decorative accents or sufficiently large text, not ordinary text or white-text standard-size buttons. The existing brand dot is decorative. Keep strong control borders and explicit focus indicators; sand borders are decorative only.

| Role                   | Utility examples                                           | Usage                                                      |
| ---------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- |
| Page / card / inset    | `bg-background`, `bg-surface`, `bg-surface-muted`          | Page canvas, content surfaces, secondary regions           |
| Main / supporting text | `text-foreground`, `text-muted`                            | Main content and descriptions; muted text remains readable |
| Primary action         | `bg-primary text-on-primary`, `hover:bg-primary-hover`     | Main action in a section                                   |
| Secondary accent       | `text-accent`                                              | Small editorial accents; not a second primary action       |
| Borders                | `border-border`, `border-border-strong`                    | Decorative separation versus input/control boundaries      |
| Focus                  | `outline-focus`                                            | Visible keyboard focus; offset it from the component       |
| Status                 | `text-success`, `text-warning`, `text-danger`, `text-info` | Pair with the matching `bg-*-surface` and a text label     |

Never use color alone to convey error, selection, or verification. Use strong borders for controls; the softer border is only decorative. Status foreground/surface pairs and normal text must meet 4.5:1 contrast. Control boundaries and focus indicators must meet 3:1 against adjacent surfaces.

## Spacing and shape

- Base spacing unit: 4px. Prefer 8, 12, 16, 24, 32, 48, and 64px for layout rhythm.
- `min-h-control` / `min-w-control`: 44px minimum target for interactive controls.
- `px-gutter`: 24px horizontal content padding; keep content within `max-w-page` (1200px).
- The approved homepage uses `max-w-home` (1360px), 48px desktop/20px mobile gutters, 16px destination-grid gaps, and smaller reference-shaped cards. Keep the existing shared primitive defaults for other surfaces.
- `max-w-reading`: 65 characters for sustained text.
- `rounded-control`: 12px for controls; `rounded-card`: 20px for content cards; `rounded-pill`: tags only.
- `shadow-card`: subtle elevation. Prefer spacing and borders to stacked shadows.
- Default transition: 150ms for simple color/state feedback. Global reduced-motion rules shorten animation and transitions.

## Typography

Use the reference's locally hosted Plus Jakarta Sans for body/control text and Playfair Display for editorial headings, set roman (no single-word italic/colour accent treatments in headlines). `next/font/local` supplies variable font faces with swap and system fallbacks; OFL licenses are alongside the WOFF2 files in `src/app/fonts`. Rendering/builds do not fetch Google Fonts. Body text is 16px with a 1.65 line height; supporting copy is 14px. Labels and kickers use sentence case at normal tracking — no tracked all-caps eyebrow chrome. Numbered markers appear only where content is a real sequence (the trip-finder steps). Homepage headings scale from 36 to 56px for the hero and 28 to 40px for sections. Preserve browser text scaling and never give text containers a fixed height.

Motion is spent in one place: the hero entrance. Cards do not lift or fade-up on scroll; hover feedback is limited to photographic zoom and control state changes. Journey previews use a horizontal snap rail instead of a uniform card grid; the "How Ghumne works" steps are a ruled numbered list (a real sequence), not cards.

V5 surfaces (Surprise Me, Travel Journal, Trip Split, Travel Alerts, Ghumne Wrapped) reuse the same tokens: ivory page background, white cards, forest primary actions, scarlet reserved for hero/showcase CTAs and alert badges, burgundy reserved for auth header band, dark magazine/footer sections and Wrapped story backgrounds. Wrapped slides export at 1080×1920 using the same forest-to-burgundy gradient and Playfair/Jakarta pairing.

| Utility           | Size at the default root font   | Use                            |
| ----------------- | ------------------------------- | ------------------------------ |
| `text-display`    | Fluid 40–60px, 1.1 line height  | One primary hero heading       |
| `text-title`      | Fluid 32–48px, 1.15 line height | Page title                     |
| `text-heading`    | 24px, 1.3 line height           | Section heading                |
| `text-subheading` | 18px, 1.4 line height           | Card/subsection title          |
| `text-lead`       | 18px, 1.65 line height          | Short introductory copy        |
| `text-body`       | 16px, 1.65 line height          | Body copy and form fields      |
| `text-caption`    | 14px, 1.5 line height           | Supporting labels and metadata |

Use one `h1` per page and a meaningful heading order. Choose the semantic element for the document structure; utilities can adjust its visual size. Keep sustained prose within `max-w-reading` (65ch), use sentence case, and let long text wrap. Dates, prices, and other estimates still need their uncertainty labels.

## Scope

### Buttons and links

`Button` uses native button semantics, defaults to `type="button"`, and supports primary, secondary, ghost, and danger variants. Use `type="submit"` explicitly in forms. `isLoading` disables activation and supplies a visible `loadingLabel` plus `aria-busy`. Keep the label specific to the operation. Native `disabled` prevents activation; it is not a substitute for server-side authorization.

Use `ButtonLink` for navigation styled as an action and `TextLink` for inline navigation. Links stay links, without a pretend disabled state. New-tab links retain supplied `rel` values and add `noopener noreferrer`; include the new-tab behavior in their label/context. Standalone actions have a 44px minimum target; inline text links retain normal text flow.

Run `npm run dev` and open `/ui-preview` to inspect controls. This route returns 404 outside development, includes no live data, and is excluded from indexing. Product pages will compose these primitives in Phase 4.

### Form controls

`Input`, `Select`, `Textarea`, `Checkbox`, and `Radio` require a unique `id` and visible `label`. They connect optional `hint` and `error` text through `aria-describedby` while preserving additional caller descriptions. Errors set `aria-invalid` and render an alert with text. Native types, required/min/max/pattern attributes, disabled state, names, events, and React 19 refs pass through.

Use actual input types (`email`, `number`, `date`, etc.) and `autoComplete` where appropriate. Group related radios/checkboxes in a `fieldset` with a `legend`; radios in one group share a name. Checkbox/radio labels provide the 44px target. Native selects retain platform keyboard behavior. Textareas resize vertically. Client/browser validation helps users but never replaces server-side Zod validation.

### Cards and badges

`Card` defaults to an article and can render a section or div to match its content. Use an actual heading and `aria-labelledby` for meaningful cards. `CardHeader`, `CardContent`, and `CardFooter` provide consistent spacing; actions remain explicit links/buttons so cards do not introduce nested interactive targets. Domain card content and responsive images belong to their feature tasks.

`Badge` provides neutral, primary, success, warning, danger, and info tones. Every badge requires a text label. Badges are noninteractive; use a real button for selectable tags. Status wording must reflect actual data, not imply unverified quality or guaranteed availability.

### Header and navigation

The public layout includes `SiteHeader`, a skip-to-content link, and a compact brand link. Each public page must provide `<main id="main-content" tabIndex={-1}>`. Navigation uses existing routes from `components/layout/navigation.ts`; add links with their completed features.

Below 1024px, a disclosure button controls the mobile navigation. It supports Tab, Escape with focus restoration, outside clicks, link selection, and resets when the route or desktop breakpoint changes. It is ordinary site navigation, not an ARIA menu or modal. Desktop and mobile navigation are never simultaneously visible/focusable. Current-page links expose `aria-current="page"`; homepage section links use their real anchors.

### Footer

`SiteFooter` is a Server Component with the shared brand, product positioning, copyright, and a separately named navigation landmark. It wraps into one column on small screens and sits after content using the public layout's minimum viewport height. Add policy/contact links only when their real content and routes are available; never invent addresses or legal claims.

### Loading and feedback

Use `LoadingState` for a named loading status and decorative skeletons; skeletons are hidden from assistive technology and stop pulsing for reduced-motion users. Use `EmptyState` for a clear explanation and a relevant next action. Use `ErrorState` for a safe error message and a real recovery action; never pass database errors, stack traces, or tokens into user-facing copy. `SuccessMessage` announces a completed action politely.

Choose `headingAs` to preserve the page's heading order. Public loading/error conventions provide a main landmark; the 404 page offers a working home link, and the global error boundary provides its own document shell. Error boundaries call Next.js's reset function and do not render the supplied error object. Actual feature data loading/mutation flows must adopt these primitives when those features are implemented.

## Ghumne V3 local frontend batch - 19-20 December 2026

The new application is isolated at `test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site`, based on `fc646c20bb8c64cad17ecde28f97b340c280e091`; runtime files were not copied over this checkout's unrelated unfinished work. Read `GHUMNE_V3_UI_UX_REVIEW.md`, `GHUMNE_V3_QA_REPORT.md`, `GHUMNE_V3_FRONTEND_PLAN.md` and `GHUMNE_V3_BACKEND_INTEGRATION_REQUIREMENTS.md` for the complete ledger. The exact new/modified/retired paths are in `GHUMNE_V3_CHANGE_MANIFEST.json`.

| Check                                                        | Actual result                                                                    | Evidence                                                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| ESLint                                                       | PASS; zero-warning threshold                                                     | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/lint-04b9f45b-e3b4-4ff8-806f-d2ffde69cfe2`         |
| Strict TypeScript                                            | PASS; next typegen + tsc --noEmit                                                | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/typecheck-8ebf7973-cf55-47ce-b994-b84a1c159098`    |
| Full units                                                   | 810 passed / 33 files; exit 0                                                    | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/unit-b7ccf4c8-9e60-489f-bcd2-0fe39a0d17b5`         |
| Clean Production build                                       | PASS; fresh generated build state, Next 16.3.8 Turbopack; exit 0                 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/build-e423fa0c-7b45-417e-a0bc-af65124b991a`        |
| Full local Production browser suite                          | 238 passed, zero retries/failures; exit 0                                        | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/production-94869445-9478-4adb-96df-a1182c252a8c`   |
| Connected Auth handlers with stateful provider mocks         | 55 passed; exit 0; no hosted integration claim                                   | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/connected-320bef38-7c79-43e3-beaf-035c859fa5cd`    |
| Development marketplace/detail/agency suite                  | 12 passed; eight widths and 200% text; exit 0                                    | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/development-32d48b43-5a63-4de2-b8b3-32be0a0e369b`  |
| Additional gallery/mobile screenshot accessibility capture   | 1 passed; same screenshot case extended; exit 0                                  | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/development-c84a30ac-8f7c-4fcd-92fb-42b20acf49a0`  |
| Original touch-focus repetitions                             | 10/10; URL, menu, focus and highlight assertions retained                        | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/touch-88a55842-92f7-4ef6-b52c-128fb6604132`        |
| Unmount / browser Back lifecycle repetitions                 | 10/10; detached-listener and remount checks retained                             | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/history-34c427b3-e1e1-42df-832f-dfeca8beb9d7`      |
| Original four-width history restoration repeated three times | 12/12; Back/Forward content, state, focus and motion                             | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/production-a12cbfe9-7feb-4072-b4cf-749391211c16`   |
| Scoped source formatting                                     | PASS; final document formatting recorded separately                              | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/format-check-400202d1-1f8f-40f5-8adc-6824f9f13309` |
| Exact-case local import closure                              | 223 source files / 643 local imports; zero errors                                | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/source-import-case-audit.json`                     |
| Protected / frozen / sealed preservation                     | 47 protected paths unchanged; frozen clean; both packets/archive intact          | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/final-preservation.json`                           |
| Local resource / paint / layout observations                 | No external requests; observed public CLS 0 and login about 0.002; not field CWV | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/performance-delivery-sample.json`                  |

Discovery guides/collections, a compact canonical search, guided affordable planner, comparison/sharing, mobile navigation, device-local planning, agency/inquiry presentation and common EN/NP controls are implemented locally. Licensed media replacements include per-image attribution records and a local OFL Devanagari font. Long Nepali articles, embedded routing and optional dark mode remain as documented; real inventory, email, Auth/RLS validation, inquiry delivery and sync are blocked, not simulated as live.

All 47 protected Auth/transport/proxy/schema/pricing/availability/repository files match baseline hashes. The original planner enhancement module, package lockfile and official logo are unchanged. Frozen worktree remains clean at ad0eaced8b15e5edeb2ab175b98b283f93252da5; both sealed packets and archive match pinned hashes. The original root Git index is unchanged. Original historical root/frozen/sealed evidence was preserved. Some early V3 scratch screenshots were overwritten by legacy fixed paths; this loss is documented, not claimed recovered. Current 74 legacy images were checkpointed and future captures use fresh per-test paths.

No staging, commit, push, deployment, hosted request, SQL/Auth write or setting change occurred in this V3 batch. GO for separate local source review/commit preparation with documented limitations; no staging/commit is authorized by this result; **deployment remains NO-GO**. This dated record supersedes older foundation-only statements below/above without rewriting their historical evidence.

V3 keeps the exact approved five brand colors, Latin display/body fonts, existing container/control/radius/focus tokens and reduced motion. New primitives compose these tokens; the Nepali font uses a local OFL asset. Common buttons wrap safely at enlarged text, date grids have zero-minimum tracks, and mobile dock spacing includes safe areas. No UI library or new npm dependency was added.
