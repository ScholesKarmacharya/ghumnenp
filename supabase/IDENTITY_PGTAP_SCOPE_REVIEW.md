# Existing pgTAP scope review after identity 001

Reviewed 2026-10-22, offline only. **210 assertions inventoried:81 marketplace +129 pricing/boundary. None executed. No whole suite or existing assertion is approved to run now.** Migration 001 and its history are complete; 002?009 remain unapplied.

Both files create marketplace fixtures before their first assertion: Auth users, application roles, agencies/memberships/verifications002, locations/destinations003, packages/revisions/pricing004, and later workflow/catalog/integrity dependencies. They create pgTAP if absent, set fixture opt-in, change session claims/roles and roll back. Their full execution requires all nine migrations, supported pgTAP and an explicitly approved disposable environment. Rollback does not justify running broad fixtures against important records. The first suite populates several child tables by selecting **all** public.package_revisions, not just its fixture IDs. Neither suite is safe on the current001-only project.

## Identity ideas versus actual dependencies

Only three existing ideas are straightforward001 candidates when independently re-authored: marketplace#11 (self-admin denial), marketplace#24 and boundaries#63 (spoofed signup metadata). Do not execute extracted fragments: their original setup requires later migrations. The separate [held identity suite](validation/identity-001-rollback.sql) implements independent coverage without pgTAP. It is not part of the210 and has not run.

Five apparently identity-only queries are false candidates: boundaries#43,#44,#46,#48 and#72 read audit_logs but depend on earlier agency/package review RPCs from 007 and their fixtures. Role administration#64/#99 requires admin_set_role introduced 009. Generic RLS catalog checks assume the full table inventory; passing them on five tables would not certify46 tables. Pure group-price probes require006 even without agency fixtures; subscription overlap/schema cases require002; package moderation requires004/007; public projections require006/008 and later integrity guards009.

## Static inventory interpretation

The appendix gives each outer assertion's source line, label and latest migration introducing **explicitly referenced application objects**. It is a navigation aid, **not a safe minimum execution version**. Setup, previous assertions, dynamic helpers and later altered behavior can raise that requirement. A dash means no directly resolved reference, not no dependency. Every row remains held with its whole suite.

| Latest explicit introduction   |                                                    Assertion count |
| ------------------------------ | -----------------------------------------------------------------: |
| 001                            | 8 (only 3 independent identity ideas; 5 audit workflow dependents) |
| 002                            |                                                                 13 |
| 004                            |                                                                 19 |
| 005                            |                                                                  7 |
| 006                            |                                                                 67 |
| 007                            |                                                                 43 |
| 008                            |                                                                 23 |
| 009                            |                                                                  3 |
| No directly resolved reference |                                                                 27 |
| Total                          |                                                                210 |

Source hashes, unchanged:

- 0001_marketplace.test.sql: `90d178d90e90a2404239864f6f555adaa08027eaecee7304eb4c975ba516c09a`
- 0002_pricing_boundaries.test.sql: `d4ded2b95401f7db7f2ab7be7ac26b830a72829313f4b2d2a81e9a353f36901e`

The existing offline preparation tool produces81/129 planned cloud files with finish(true)/rollback handling; it never executes SQL. Do not run Supabase CLI test db/container tooling. With no spare Free project and no approved disposable database, all 210remain blocked from execution. After future approval use the [cloud test workflow](CLOUD_TEST_PLAN.md), full source/generated hashes, approved disposable target and before/after footprint, and report actual TAP failures without claiming security from syntax checks.

## All 210assertions

M =0001_marketplace.test.sql; B =0002_pricing_boundaries.test.sql. Lines are one-based locations of parsed assertion statements.

| Suite / assertion | Line | Assertion                                                                     | Latest explicit object introduction |
| ----------------- | ---: | ----------------------------------------------------------------------------- | ----------------------------------- |
| M / 1             |   78 | per-person base plus one group fee                                            | 006                                 |
| M / 2             |   81 | group total is not multiplied by travelers                                    | 006                                 |
| M / 3             |   82 | person-night quantities use travelers and nights                              | 006                                 |
| M / 4             |   84 | included and optional fees are not double-counted                             | 006                                 |
| M / 5             |   86 | unknown mandatory fees are not zero                                           | 006                                 |
| M / 6             |   88 | overflow is rejected                                                          | 006                                 |
| M / 7             |   89 | zero travelers are rejected                                                   | 006                                 |
| M / 8             |   90 | invalid days are rejected                                                     | 006                                 |
| M / 9             |   94 | agency A reads only its tenant                                                | 002                                 |
| M / 10            |   95 | agency A cannot read agency B drafts                                          | 004                                 |
| M / 11            |   96 | agency cannot grant itself admin                                              | 001                                 |
| M / 12            |   97 | agency cannot self-approve                                                    | 002                                 |
| M / 13            |   98 | agency cannot bypass publication RPC                                          | 004                                 |
| M / 14            |   99 | agency cannot activate subscription                                           | 002                                 |
| M / 15            |  100 | server-side admin check rejects agency                                        | 007                                 |
| M / 16            |  101 | agency A cannot mutate agency B                                               | 007                                 |
| M / 17            |  102 | same-tenant composite foreign key rejects foreign price rule                  | 004                                 |
| M / 18            |  105 | overlapping price tiers are rejected                                          | 004                                 |
| M / 19            |  108 | same request returns same package                                             | 007                                 |
| M / 20            |  110 | idempotency key cannot be reused for another payload                          | 007                                 |
| M / 21            |  112 | unapproved agency cannot publish                                              | 007                                 |
| M / 22            |  114 | agency A submits a complete draft for review                                  | 007                                 |
| M / 23            |  115 | second A draft submitted                                                      | 007                                 |
| M / 24            |  117 | raw signup metadata did not grant admin                                       | 001                                 |
| M / 25            |  118 | agency B submits its own revision                                             | 007                                 |
| M / 26            |  123 | admin approves A manually                                                     | 007                                 |
| M / 27            |  124 | admin approves B manually                                                     | 007                                 |
| M / 28            |  128 | admin assigns B pilot entitlement                                             | 007                                 |
| M / 29            |  132 | monthly plan rejects a one-day term                                           | 007                                 |
| M / 30            |  134 | monthly plan accepts one Nepal calendar month                                 | 007                                 |
| M / 31            |  137 | annual plan rejects a one-day term                                            | 007                                 |
| M / 32            |  139 | annual plan accepts one Nepal calendar year                                   | 007                                 |
| M / 33            |  142 | assigned plan terms cannot be mutated directly                                | 002                                 |
| M / 34            |  143 | overlapping active subscriptions are rejected                                 | 007                                 |
| M / 35            |  145 | admin approves A revision                                                     | 007                                 |
| M / 36            |  146 | admin approves B revision                                                     | 007                                 |
| M / 37            |  147 | second A revision can be approved without publishing                          | 007                                 |
| M / 38            |  152 | approved subscribed agency can publish                                        | 007                                 |
| M / 39            |  153 | listing quota rejects a second publication                                    | 007                                 |
| M / 40            |  155 | agency cannot alter approved revision child content                           | 004                                 |
| M / 41            |  158 | owner confirms capacity and dates separately                                  | 008                                 |
| M / 42            |  162 | second agency can publish same destination                                    | 007                                 |
| M / 43            |  167 | both agencies automatically enter destination catalog                         | 008                                 |
| M / 44            |  168 | anonymous cannot query raw package revisions                                  | 004                                 |
| M / 45            |  169 | anonymous cannot read contacts                                                | 005                                 |
| M / 46            |  170 | public quote calculates entire group total                                    | 006                                 |
| M / 47            |  171 | undated quote does not imply availability                                     | 006                                 |
| M / 48            |  172 | matching dates/capacity confirmed                                             | 006                                 |
| M / 49            |  174 | other dates are not invented                                                  | 006                                 |
| M / 50            |  176 | out-of-tier groups are not quoted                                             | 006                                 |
| M / 51            |  177 | guest cannot directly invoke backend-only inquiry RPC                         | 008                                 |
| M / 52            |  183 | admin creates entitled placement                                              | 008                                 |
| M / 53            |  188 | every returned placement has a Sponsored label                                | 008                                 |
| M / 54            |  189 | sponsorship does not remove organic eligibility                               | 008                                 |
| M / 55            |  199 | traveler saves recalculated comparison                                        | 008                                 |
| M / 56            |  202 | traveler B cannot read A trip                                                 | 005                                 |
| M / 57            |  203 | traveler B cannot read A comparison                                           | 005                                 |
| M / 58            |  204 | traveler B cannot share A trip                                                | 008                                 |
| M / 59            |  209 | bearer share exposes intended safe projection                                 | 008                                 |
| M / 60            |  210 | share excludes private notes                                                  | 008                                 |
| M / 61            |  211 | share excludes traveler identity                                              | 008                                 |
| M / 62            |  215 | traveler revokes own share                                                    | 008                                 |
| M / 63            |  219 | revocation immediately removes bearer access                                  | 008                                 |
| M / 64            |  230 | retry returns same inquiry without consuming rate allowance                   | 008                                 |
| M / 65            |  233 | durable rate limit rejects another inquiry                                    | 008                                 |
| M / 66            |  239 | owning agency sees inquiry                                                    | 005                                 |
| M / 67            |  240 | inquiry tenant derives from package                                           | 005                                 |
| M / 68            |  242 | another agency cannot see inquiry                                             | 005                                 |
| M / 69            |  243 | another agency cannot mutate inquiry                                          | 008                                 |
| M / 70            |  250 | 31-day-old reconfirmation hides package                                       | 008                                 |
| M / 71            |  254 | owner can reconfirm without material edits                                    | 007                                 |
| M / 72            |  258 | reconfirmation restores eligible package                                      | 008                                 |
| M / 73            |  266 | elapsed subscription period hides offer even with active status               | 008                                 |
| M / 74            |  272 | valid period restores unchanged eligible data                                 | 008                                 |
| M / 75            |  276 | admin records expiry without deletion                                         | 007                                 |
| M / 76            |  280 | expired subscription removes direct public visibility                         | 008                                 |
| M / 77            |  281 | expired subscription also removes sponsored placement                         | 008                                 |
| M / 78            |  282 | other subscribed agency remains visible                                       | 008                                 |
| M / 79            |  286 | expired agency retains its package data                                       | 004                                 |
| M / 80            |  287 | expired agency retains own inquiries                                          | 005                                 |
| M / 81            |  289 | RLS is enabled on all security-critical tables                                | ?                                   |
| B / 1             |   85 | one traveler receives an exact integer total                                  | 006                                 |
| B / 2             |   88 | maximum traveler/day/night bounds are accepted                                | 006                                 |
| B / 3             |   89 | maximum group size does not multiply a group base                             | 006                                 |
| B / 4             |   90 | zero-night trip charges zero night units                                      | 006                                 |
| B / 5             |   91 | maximum person-day quantity remains exact                                     | 006                                 |
| B / 6             |   92 | exact money ceiling is accepted                                               | 006                                 |
| B / 7             |   93 | multiplication reaches the exact ceiling without rounding                     | 006                                 |
| B / 8             |   94 | multiplication exceeding the ceiling is rejected                              | 006                                 |
| B / 9             |   95 | explicit zero base is quotable without inventing a coupon                     | 006                                 |
| B / 10            |   96 | discounted base leaves person-trip, group-day and group-night fees intact     | 006                                 |
| B / 11            |   97 | discounted base leaves person-day and person-night fees intact                | 006                                 |
| B / 12            |   98 | discounted base does not hide an unknown required fee                         | 006                                 |
| B / 13            |   99 | included and optional charges are not added to discounted required total      | 006                                 |
| B / 14            |  100 | one minor unit above money ceiling is rejected                                | 006                                 |
| B / 15            |  101 | one above maximum traveler count is rejected                                  | 006                                 |
| B / 16            |  102 | unknown traveler count is rejected                                            | 006                                 |
| B / 17            |  103 | one above maximum duration is rejected                                        | 006                                 |
| B / 18            |  104 | nights cannot equal trip days                                                 | 006                                 |
| B / 19            |  105 | negative nights are rejected                                                  | 006                                 |
| B / 20            |  106 | negative base cannot encode a discount                                        | 006                                 |
| B / 21            |  107 | negative mandatory fee cannot encode a discount                               | 006                                 |
| B / 22            |  108 | fractional minor units cannot introduce rounding errors                       | 006                                 |
| B / 23            |  109 | unsupported fixed discount classification fails explicitly                    | 006                                 |
| B / 24            |  110 | unsupported percentage discount fails explicitly                              | 006                                 |
| B / 25            |  111 | a 100 percent coupon is still unsupported                                     | 006                                 |
| B / 26            |  112 | stacked discount components cannot silently reduce totals                     | 006                                 |
| B / 27            |  113 | unknown base is never inferred to be free                                     | 006                                 |
| B / 28            |  114 | missing component collection is rejected                                      | 006                                 |
| B / 29            |  115 | missing component classification is rejected                                  | 006                                 |
| B / 30            |  116 | non-object component is rejected                                              | 006                                 |
| B / 31            |  117 | components must be an array                                                   | 006                                 |
| B / 32            |  118 | unsupported occupancy fee unit is rejected                                    | 006                                 |
| B / 33            |  119 | unsupported fee frequency is rejected                                         | 006                                 |
| B / 34            |  120 | database rejects stored negative fee                                          | 004                                 |
| B / 35            |  121 | database rejects stored discount components                                   | 004                                 |
| B / 36            |  122 | database rejects stored negative base                                         | 004                                 |
| B / 37            |  123 | a discount tier cannot overlap at traveler boundaries                         | 004                                 |
| B / 38            |  128 | agency review rejects 2001 characters atomically                              | 007                                 |
| B / 39            |  129 | failed long review leaves verification pending                                | 002                                 |
| B / 40            |  130 | failed long review leaves no approval record                                  | 002                                 |
| B / 41            |  131 | blank agency review reason is rejected                                        | 007                                 |
| B / 42            |  132 | agency review accepts exactly 2000 Unicode characters                         | 007                                 |
| B / 43            |  134 | agency audit retains complete 2000-character reason                           | 001                                 |
| B / 44            |  135 | agency audit target identifies the reviewed verification                      | 001                                 |
| B / 45            |  136 | agency review accepts formerly failing 1001-character reason                  | 007                                 |
| B / 46            |  137 | audit does not truncate 1001-character reason                                 | 001                                 |
| B / 47            |  138 | agency state accepts 2000 stored characters including spaces                  | 007                                 |
| B / 48            |  139 | audit preserves leading and trailing spaces without truncation                | 001                                 |
| B / 49            |  140 | agency state rejects 2001 stored characters even with 1999 trimmed characters | 007                                 |
| B / 50            |  141 | failed oversized state reason leaves agency state unchanged                   | 002                                 |
| B / 51            |  146 | subscription accepts exactly 1000 stored characters including spaces          | 007                                 |
| B / 52            |  148 | subscription audit preserves the complete padded reason                       | 002                                 |
| B / 53            |  149 | subscription rejects 1001 stored characters even with 999 trimmed characters  | 007                                 |
| B / 54            |  150 | oversized subscription reason leaves no assignment                            | 002                                 |
| B / 55            |  155 | agency A cannot read B revisions                                              | 004                                 |
| B / 56            |  156 | agency A cannot update agency B draft                                         | ?                                   |
| B / 57            |  158 | agency cannot read private idempotency records                                | 007                                 |
| B / 58            |  159 | owner submits tier discount for moderation                                    | 007                                 |
| B / 59            |  160 | pending tier prices cannot be changed                                         | 004                                 |
| B / 60            |  161 | pending revision cannot be edited directly                                    | ?                                   |
| B / 61            |  163 | pending revision cannot be published                                          | 007                                 |
| B / 62            |  167 | agency B cannot read A revisions                                              | 004                                 |
| B / 63            |  168 | signup metadata cannot grant admin                                            | 001                                 |
| B / 64            |  169 | agency B cannot elevate role through admin RPC                                | 009                                 |
| B / 65            |  170 | agency B cannot create A package                                              | 007                                 |
| B / 66            |  176 | package review rejects 2001 characters atomically                             | 007                                 |
| B / 67            |  177 | failed package review preserves pending state                                 | 004                                 |
| B / 68            |  178 | failed package review has no review record                                    | 004                                 |
| B / 69            |  179 | package review counts stored spaces in the 2000-character limit               | 007                                 |
| B / 70            |  180 | blank package review reason is rejected                                       | 007                                 |
| B / 71            |  181 | package review accepts exactly 2000 characters                                | 007                                 |
| B / 72            |  182 | package audit retains full reason                                             | 001                                 |
| B / 73            |  183 | package review accepts 1001-character reason                                  | 007                                 |
| B / 74            |  189 | rejected revision cannot be published                                         | 007                                 |
| B / 75            |  190 | owner can reopen rejected revision                                            | 009                                 |
| B / 76            |  191 | reopened revision is draft                                                    | 004                                 |
| B / 77            |  192 | reopened draft can be edited                                                  | ?                                   |
| B / 78            |  207 | minimum traveler uses regular rate plus one group fee                         | 006                                 |
| B / 79            |  208 | last traveler count in regular tier uses regular rate                         | 006                                 |
| B / 80            |  209 | first discounted group count uses lower rate and mandatory fee                | 006                                 |
| B / 81            |  210 | maximum tier count uses discounted rate without compounding                   | 006                                 |
| B / 82            |  211 | discounted boundary selects exactly the approved tier                         | 006                                 |
| B / 83            |  212 | last regular per-group tier charges base once plus four person fees           | 006                                 |
| B / 84            |  213 | first discounted per-group tier charges base once plus five full person fees  | 006                                 |
| B / 85            |  214 | maximum discounted group charges base once plus ten full person fees          | 006                                 |
| B / 86            |  215 | per-group discount selects its own approved rule                              | 006                                 |
| B / 87            |  216 | tier discount preserves the explicit NPR currency                             | 006                                 |
| B / 88            |  217 | above maximum group is explicitly unquotable                                  | 006                                 |
| B / 89            |  218 | public quote rejects zero travelers                                           | 006                                 |
| B / 90            |  219 | public quote rejects more than platform maximum                               | 006                                 |
| B / 91            |  220 | past Nepal travel date is rejected                                            | 006                                 |
| B / 92            |  221 | infinite travel date is rejected                                              | 006                                 |
| B / 93            |  222 | trip fits exact inclusive first and last travel dates                         | 006                                 |
| B / 94            |  223 | trip starting before travel window is unquotable                              | 006                                 |
| B / 95            |  224 | trip ending after travel window is unquotable                                 | 006                                 |
| B / 96            |  225 | dated-only price is not invented for undated request                          | 006                                 |
| B / 97            |  226 | anonymous cannot bypass quote projection for raw prices                       | 004                                 |
| B / 98            |  227 | anonymous cannot read verification evidence                                   | 002                                 |
| B / 99            |  228 | anonymous cannot execute role administration                                  | 009                                 |
| B / 100           |  244 | capacity equal to traveler count is sufficient                                | ?                                   |
| B / 101           |  245 | one seat short cannot claim availability                                      | ?                                   |
| B / 102           |  246 | unknown remaining capacity is not confirmation                                | ?                                   |
| B / 103           |  247 | sold-out date cannot claim availability                                       | ?                                   |
| B / 104           |  248 | closed date cannot claim availability                                         | ?                                   |
| B / 105           |  249 | on-request date cannot claim availability                                     | ?                                   |
| B / 106           |  250 | confirmation expires at exactly 30 days                                       | ?                                   |
| B / 107           |  251 | confirmation remains valid just before expiry                                 | ?                                   |
| B / 108           |  252 | future confirmation cannot claim availability                                 | ?                                   |
| B / 109           |  260 | package reconfirmation expires at exactly 30 days                             | ?                                   |
| B / 110           |  261 | package remains eligible just before reconfirmation expiry                    | ?                                   |
| B / 111           |  262 | future package reconfirmation is ineligible                                   | ?                                   |
| B / 112           |  263 | current package reconfirmation is eligible                                    | ?                                   |
| B / 113           |  272 | subscription is effective at exact start                                      | ?                                   |
| B / 114           |  273 | subscription is ineligible just before start                                  | ?                                   |
| B / 115           |  274 | subscription is ineligible at exact exclusive end                             | ?                                   |
| B / 116           |  275 | subscription is eligible just before exclusive end                            | ?                                   |
| B / 117           |  276 | restore synthetic subscription for remaining tests                            | ?                                   |
| B / 118           |  296 | sales start is inclusive at exact instant                                     | ?                                   |
| B / 119           |  297 | one microsecond before sales start is unquotable                              | ?                                   |
| B / 120           |  298 | sales end is exclusive at exact instant                                       | ?                                   |
| B / 121           |  299 | one microsecond before sales end is quotable                                  | ?                                   |
| B / 122           |  301 | every application table has RLS enabled                                       | ?                                   |
| B / 123           |  304 | anonymous has no membership read grant                                        | 002                                 |
| B / 124           |  305 | authenticated has no membership mutation grant                                | 002                                 |
| B / 125           |  306 | anonymous cannot invoke private calculator                                    | 006                                 |
| B / 126           |  307 | tenant cannot invoke private entitlement function                             | 006                                 |
| B / 127           |  313 | revoked owner cannot read its former agency                                   | 002                                 |
| B / 128           |  314 | revoked owner cannot read former agency revisions                             | 004                                 |
| B / 129           |  315 | revoked owner cannot use tenant RPC despite retaining agency role             | 007                                 |
