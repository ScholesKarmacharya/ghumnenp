# Official header logo — local branding change

4 November 2026. Replaced the header's text wordmark with the existing official PNG. This is a new, separately validated runtime change; it is not part of the previously reviewed Auth/public release manifest. No commit, push, deployment, hosted request, Auth operation, settings change or migration occurred.

## Asset and presentation

- Existing asset: `public/images/ghumnelogo.png`, **474 × 158**, transparent PNG, 40,255 bytes.
- Original SHA-256: `33e659342dec20b11e82cf9adbcf864c22560c9ab989ad7a197f1b91a87d1d92`. The original file is unchanged.
- Header renders Next.js `Image`, linked to `/`, with accessible link name **Ghumne, home** and image alt **Ghumne**. No second text label is added.
- Width: **125px below 1024px**, **160px at/above 1024px**. Height is automatic. Intrinsic dimensions and an explicit original **3:1** aspect ratio reserve the image frame; object-contain prevents cropping/distortion. The original padding, artwork, embedded tagline, colors and transparency are retained.
- The shared BrandLink has a header-only `logo` option. Footer and Auth-screen wordmarks retain their existing presentation. Navigation, Account link, planner handoff and mobile disclosure code were not edited.

## Exact authored files

| File                                                  | Change                                                                           |
| ----------------------------------------------------- | -------------------------------------------------------------------------------- |
| `src/components/layout/brand-link.tsx`                | Opt-in official image, responsive dimensions, accessible link name, stable ratio |
| `src/components/layout/site-header.tsx`               | Selects the image variant                                                        |
| `src/tests/e2e/branding.spec.ts`                      | Nine focused responsive, loading-geometry, link/menu and keyboard checks         |
| `src/tests/e2e/marketplace-detail-navigation.spec.ts` | Updates the exact header-link selector to the requested accessible name          |
| `PROGRESS.md`                                         | Records this separate local change and validation                                |
| `HEADER_LOGO_REVIEW.md`                               | This report                                                                      |

The logo file itself was **not edited, replaced or generated**. Task-only validation scripts, copied build inputs and screenshots are ignored artifacts under fresh UUID directories, not proposed release inputs.

## Actual validation

| Check                                        | Result                                                  | Exit |
| -------------------------------------------- | ------------------------------------------------------- | ---- |
| Strict TypeScript, no incremental write      | PASS                                                    | 0    |
| Repository ESLint, zero warnings             | PASS                                                    | 0    |
| Changed-source formatting                    | PASS                                                    | 0    |
| Clean isolated webpack production build      | PASS                                                    | 0    |
| Branding + homepage + focus/history browsers | **50 passed**, no failed/skipped/flaky cases, retries 0 | 0    |

The browser total is nine new branding checks, 25 existing homepage checks and 16 existing focus/history checks. It covers 320/375/768/1440px logo rendering; original proportions; same geometry before/after delayed image delivery; mobile menu/Account visibility; packages → logo → home; keyboard focus; planner touch/keyboard focus; Back/Forward restoration; reduced motion; enlarged-text reflow and existing automated accessibility. The development-only marketplace-detail suite was not rerun; its affected exact-name selector was updated, and the public packages-to-home logo behavior was exercised at all four widths. No full Auth or unit-suite revalidation is claimed for this branding task.

The first browser run passed **46/47** and caught a 0.203125px height change when Next's optimized raster dimensions rounded the intrinsic ratio. The corrected version explicitly reserves the original 3:1 frame and contains the image. The original exact geometry assertion was retained and expanded to all four widths; no tolerance or delay was added. The failed log/trace remains under `build/branding-b6ce9c25-4547-406a-a395-a2ad48ca9d0d/` and its dedicated test output.

Final command logs, JSON results, source inventory and validation script are under `build/branding-388a548e-1fdd-46c5-be12-077e789f608a/`. The script builds only the previously reviewed 137 application inputs with the two explicitly authorized branding overrides plus the existing logo asset: **138 task-local inputs**. It does not edit or repin the reviewed release manifests. It uses the existing installed dependencies, sanitized environment and outbound network blocker. Browser/server traffic is restricted to the owned loopback service/proxy; no hosted service is used. Every test output is a fresh guarded leaf; old evidence and the frozen checkout are not cleanup targets.

Visually reviewed [desktop](build/branding-388a548e-1fdd-46c5-be12-077e789f608a/screenshots/homepage-logo-1440.png) and [mobile menu](build/branding-388a548e-1fdd-46c5-be12-077e789f608a/screenshots/mobile-menu-logo.png). Additional screenshots cover [320px](build/branding-388a548e-1fdd-46c5-be12-077e789f608a/screenshots/homepage-logo-320.png), [375px](build/branding-388a548e-1fdd-46c5-be12-077e789f608a/screenshots/homepage-logo-375.png) and [768px](build/branding-388a548e-1fdd-46c5-be12-077e789f608a/screenshots/homepage-logo-768.png). Original transparency works on the existing warm-ivory header. Testing uses Windows Edge/Chromium emulation, not physical devices.

## Future release scope

**Yes: add `public/images/ghumnelogo.png` to a future reviewed release manifest** with the unchanged asset hash above. It is absent from the current 137-input manifest. Re-pin `brand-link.tsx` and `site-header.tsx` and review the relevant tests in the separate verification packet. If no other scope changes, application input count becomes 138. A future isolated release needs its own validation against those new pins; this local branding run does not approve a candidate, commit or deployment.

The previous release manifests remain byte-identical: application `5f59bad2fbf3d6834379d199e084da3ccd34a94b5c872e8cfec3ebbdfb06a6e2`, verification `253809736757a8765139455b4b86f294b7c3bbfc4267fc81e621a0ec5a67bd43`. Those pins describe their older source bytes, not the new working-tree branding. Do not bypass their expected input-drift guards or silently relabel old test evidence. The frozen Auth commit remains `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, unchanged. Deployment remains NO-GO.
