# Ghumne Git, Production and rollback evidence — read only

Updated **23 October 2026** with the owner's latest deployment metadata. **Deployment NO-GO.** No push, PR, deployment, promotion, rollback, configuration change, real Auth/API test or SQL is authorized.

Use the [concise final safety checklist](FINAL_DEPLOYMENT_SAFETY_CHECKLIST.md) and [exact staged deployment/recovery procedure](AUTH_ONLY_DEPLOYMENT_PLAN.md). The Auth-only local commit is complete; do not request staging/commit approval again or reuse the declined 135-entry proposal.

## Current evidence

| Item                      | Finding / evidence boundary                                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Target                    | ghumnenp / `prj_ohYkviH1cB5sUqED2rCu6jmzxTFx` / beastkarma2060-4797s-projects / Hobby; owner-confirmed                                                                   |
| Canonical / Git           | https://ghumnenp.vercel.app; ScholesKarmacharya/ghumnenp; Production branch main                                                                                         |
| Local release             | **ad0eaced8b15e5edeb2ab175b98b283f93252da5**; clean review/ghumne-auth-20261023 worktree; all 18 committed hashes rechecked                                              |
| Exact local base          | **668304208b077589d931d9109b26d511db26b85e**                                                                                                                             |
| Current A                 | **Ht9b2fDnY**, Ready/Current, Production/main; full ID **Unknown**                                                                                                       |
| Current immutable URL     | **https://ghumnenp-dojrfx5yi-beastkarma2060-4797s-projects.vercel.app**                                                                                                  |
| Previous P                | **EDAKWuTDF**, Ready/Stale, Production/main; full ID **Unknown**; created October 20, 2026, exact time/timezone Unknown                                                  |
| Previous immutable URL    | **https://ghumnenp-4y1hiclqg-beastkarma2060-4797s-projects.vercel.app**                                                                                                  |
| Full deployed source SHAs | **Unknown for both**; only 6683042 is visible                                                                                                                            |
| Source comparison verdict | Prefix agrees with local base; **full equality NOT verified**. Do not substitute local Git expansion for hosted source evidence                                          |
| Rollback eligibility      | **Unknown**; both visible/Ready does not establish it; no rollback/action workflow attempted                                                                             |
| Older deployment          | Ready Production ddb39d7 visible previously; no qualified fallback identity/eligibility                                                                                  |
| Variables                 | Exact required names, Project scope, Production only confirmed by owner; masked values/project provenance/effective build inputs remain unverified                       |
| Protection/logging        | Owner confirms Standard Vercel Authentication, Password Protection disabled, no project Drains; actual coverage/redaction/integrations/routing remain pending            |
| Direct access             | Last project-scoped Vercel GET returned 403 before env values; browser runtime previously unavailable. No repeat/refresh/login or Ghumne endpoint request in this review |

The URLs and metadata above come from the owner's dashboard evidence. They were not fetched here. No full deployment ID, source SHA, retained availability or rollback permission is inferred from the URL/short prefix. A request ID is not a deployment ID.

## Locally completed

The release has the approved parent/tree/content, no SQL/package/lockfile/marketplace delta, no staged changes and no upstream branch. Local remote-tracking origin/main remains the base, but that cached ref does not prove today's hosted source or remote main. No remote Git command ran.

No committed `.github/workflows` or `vercel.json` exists in this release. Inspected build is `next build`; there is no install/prepare/build hook invoking SQL/deployment. Local hooks were checked before commit; no active non-sample hooks/custom transform was used. None of this excludes externally configured CI, webhooks, deployment hooks or integrations.

The prior completed worktree checks remain **188 unit tests / 9 browser checks / strict TypeScript / lint / default build**. This pass rechecks immutable source and reviews code/docs; no application tests or production build was rerun.

## Remaining hosted/Git evidence

Return only unknown fields, without values, raw logs, hook endpoints or token-bearing links:

```text
Current A full deployment ID / full source SHA / exact created time:
Previous P full deployment ID / full source SHA / exact created time:
Canonical assignment to A; retained A/P eligibility/restriction; auto-assignment state:
Actual build/install/output and override metadata for A:
Saved URL matches Ghumne; saved existing Publishable key is from Ghumne: Yes/No/Unknown
Current Shared/integration/branch/deployment overrides:
Internal org/team ID; authorized CLI/project access available:
Auto Production/Preview deployments; ignored-build rule; deploy hooks present:
GitHub Actions/webhooks/external CI/integration deployment triggers (names/types only):
Standard scope's Production-domain coverage; routing/firewall/cache/header overrides:
Auth query/body/sensitive-header capture/redaction; integrations, retention and access:
```

Read existing metadata only. Do not enter an action workflow to discover a field, change protection, issue test traffic, push a branch, create a PR or repair credentials. The owner-confirmed project/repo/branch/framework/Node/root/name/scope findings do not need repetition except for drift.

## Decision and next authorization

**NO-GO for remote changes.** Preserve current A as the proposed recovery artifact after future B promotion. P is a separate earlier artifact; do not replace A with P or older ddb39d7 by assumption.

After the remaining evidence is reviewed, the next proposed remote change is **one staged Production build of the exact release with domain assignment suppressed**, followed only by approved token-free routing checks, then stop with B unpromoted. No Git publication is necessary. The [full candidate-only approval text](AUTH_ONLY_DEPLOYMENT_PLAN.md#exact-next-remote-change-authorization--after-pending-gates-close) names the actual release/project and preserves A.

Promotion/rollback must be covered by a later specific approval naming actual B, A and any domain-auto-assignment effects. Supabase settings/templates, signup/email, Auth/API/RLS testing, cleanup scope versus deletion and migration 002+ retain separate holds. No application/database security certification follows from this preparation.
