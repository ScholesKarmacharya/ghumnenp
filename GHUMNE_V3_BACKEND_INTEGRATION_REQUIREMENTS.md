# Ghumne V3 backend integration requirements

19-20 December 2026. Local V3 frontend continuation. No commit, push, deployment, hosted Auth/Data API/SQL, email, SMTP, inquiry delivery or billing operation was performed.

Editable application: `test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site`. Base: `fc646c20bb8c64cad17ecde28f97b340c280e091`. The original dirty checkout was not used as a runtime fallback and was not overwritten. This is a new frontend working copy, **not a modification or revalidation of the sealed Auth candidate**.

## Preserved integration architecture

No alternate schema, activated adapter, migration or role/grant change was introduced. The public repository remains hard-disabled; effective package eligibility/subscription/publication and NPR integer-minor-unit pricing behavior are retained. The only search enum extension is price-desc; a future adapter must sort the full eligible catalog before pagination and put unknown complete totals last, independent of subscription price.

| Surface                | Current local interface                                                              | Required trusted integration                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search                 | Destination/attraction aliases, canonical filters, category handoffs                 | Authoritative package/agency-name index and supported query contract, real counts and complete pagination                                            |
| Catalog/detail/compare | Existing public DTO and development projections                                      | Published eligible revisions, tenant/RLS enforcement, subscription checks, current media rights, reconciled quotes and availability                  |
| Agency profiles        | PublicAgencyProfile optional logo/cover, contacts, scoped evidence and review status | Approved profile/publication contract, reviewed contacts/media, evidence provenance; never a client boolean badge                                    |
| Inquiry                | prepareInquiryDraft, memory review/download/clear only                               | Privacy/consent and retention policy, trusted agency derivation, server validation, abuse controls, idempotency and genuine delivery acknowledgement |
| Account/Auth           | Existing operation-specific clients, getUser/own-profile handlers and security gates | Verified hosted password policy, templates, redirects, provider restrictions, controlled inbox/SMTP, real cookie/session/JWT/RLS tests               |
| Device-local planning  | Versioned favorites and up to ten bounded plans, explicit save                       | Ownership/sync/conflict/delete/retention contracts before any account-sync claim                                                                     |
| Reviews                | Factual published review projection and no-data state                                | Genuine provenance/moderation, documented booking evidence and authorized traveler photo feed; no fabricated social proof                            |
| Maps                   | Attributed OSM place links and source-reviewed coordinate slots                      | Reliable geographic/routing service/data before drawing route distances or journey times                                                             |
| Localization           | Typed common EN/NP strings and English fallback                                      | Complete native editorial copy, future content/search localization, no change to auth or canonical identifiers                                       |

## Separate approval gates

1. Review this new mutable V3 source/diff; it is outside the previous immutable Auth payload. A new separately approved source/release manifest is needed before staging/committing.
2. Confirm real nonsecret Supabase password/signup/recovery/email/SMTP/inbox/redirect prerequisites. Unknown settings remain Unknown; no environment flag may be used as a production bypass.
3. Separately approve any dashboard/template/environment changes and a controlled real Auth/API test plan, synthetic account identifiers, persistent effects and cleanup/deletion scope.
4. Separately review each pending migration 002-009, cloud target/hash/recovery evidence and its exact write plan. Historical migration 001/ledger and rollback SQL identity evidence do not prove the remaining schema or signed-JWT security.
5. Approve a complete catalog adapter only after RLS/tenant/role/pricing/moderation/subscription/runtime tests pass. Do not expose development fixtures or claim availability before that.
6. Review privacy and anti-abuse policy before inquiry submission, synchronized records, real contacts or notifications.
7. Deployment/promotion/Git publication requires its own explicit authorization, verified immutable source and recovery target. This batch performs none.

## Frontend work remaining without backend activation

Complete native Nepali editorial translations and dynamic-copy coverage; physical-device/assistive-technology review; optional dark theme only after brand contrast and assets are validated. Embedded maps, customer photos and account notification/history/settings interfaces should be added when factual contracts and user value exist, rather than rendering misleading empty dashboard features now. Full agency/admin dashboards remain separate future batches.

- Live package inventory, current availability, agency/profile publishing, reviews, inquiry delivery and account synchronization remain unavailable. Production never presents the synthetic development offers as real.
- Package/agency-name search needs an authoritative live index. Current autocomplete resolves sourced destination/attraction aliases; it does not pretend to search unavailable offers.
- Common EN/NP UI is implemented, with explicit readable English fallback. Long editorial destination articles and some explanatory/dynamic copy still require complete Nepali translation and native editorial review.
- The map-ready interface opens attributed external place searches. Embedded route previews require reliable geographic/routing data; no distances, times or coordinates were invented.
- Dark mode is intentionally deferred to avoid a partial theme and unverified brand/photo contrast.
- Missing structured accommodation/transport/meals/guide, cancellation and cost data are identified explicitly. No fabricated budget estimates, fees, licensed-agency claims, ratings or guarantees.
- Without JavaScript, streaming public content may remain in its loading fallback; an explicit notice is shown and private draft controls stay disabled. Auth no-JavaScript security boundaries remain.
- Physical devices, actual screen-reader user testing, field Core Web Vitals and real hosted Auth/JWT/RLS/email/session behavior remain unverified.
- A native itinerary handoff can preserve supported canonical preferences; optional brief-only custom notes are not encoded in shareable URLs. Device-local plans require explicit saving and are not account records.
