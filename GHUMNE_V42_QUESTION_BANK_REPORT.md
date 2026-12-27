# V4.2 question bank report

**149 source-reviewed questions, not 1,100.** 90 existing V4.1 facts are retained and 59 independent facts added. There are **951 questions still needed**. No unverified question is approved. The bank is suitable for a public learning demonstration, not an authoritative competition.

| Difficulty | Actual | Target | Remaining |
| ---------- | -----: | -----: | --------: |
| Easy       |     23 |    250 |       227 |
| Medium     |     81 |    350 |       269 |
| Hard       |     21 |    200 |       179 |
| Expert     |     24 |    300 |       276 |
| Total      |    149 |  1,100 |       951 |

Difficulty is an editorial assessment. Remote pass associations, historical inscriptions, drainage geography and specialist wetland classifications form the expert pool. Familiar district/province questions remain easy; less familiar ones are medium. These labels need traveler trials and independent editorial review before competition use.

| Category                                 | Actual | Target | Remaining |
| ---------------------------------------- | -----: | -----: | --------: |
| Famous destinations                      |      5 |    200 |       195 |
| Districts and provinces                  |     78 |    150 |        72 |
| Mountains and trekking regions           |     10 |    150 |       140 |
| Lakes, rivers and waterfalls             |     13 |    150 |       137 |
| Temples and heritage sites               |     25 |    150 |       125 |
| National parks and wildlife destinations |     13 |    100 |        87 |
| Lesser-known travel destinations         |      2 |    100 |        98 |
| Towns and villages                       |      3 |    100 |        97 |

The existing category identifiers are preserved; they correspond to the requested category groups. Each question includes a stable ID, semantic fact key, prompt, four distinct stored options, correct answer, explanation, difficulty, category, language, source URL, source locator, review date/status and bank version. Related discovery identifiers are supplied where supported. Monthly true/false projections reuse the same fact IDs with **two options**, explicitly approved by the user; they are not extra bank entries.

## Source review

New facts were checked against these primary pages on 22 December 2026:

- [Kathmandu Valley, UNESCO](https://whc.unesco.org/en/list/121/): monument zones, architecture and inscription context.
- [Lumbini, UNESCO](https://whc.unesco.org/en/list/666/): archaeological structures, pillar and reference coordinate.
- [Chitwan, UNESCO](https://whc.unesco.org/en/list/284/): establishment, river boundaries, religious places and reference coordinate.
- [Sagarmatha, UNESCO](https://whc.unesco.org/en/list/120/): gazettement, catchment, boundary context and reference coordinate.
- [NTB trekking table](https://ntb.gov.np/plan-your-trip/before-you-come/tims-card): route/region associations only. No permit advice was extracted.
- [Jagadishpur](https://ntb.gov.np/en/jagadishpur-reservoir), [Ghodaghodi](https://ntb.gov.np/en/ghodaghodi-lake-area), [Maipokhari](https://ntb.gov.np/en/maipokharai), [Gokyo](https://ntb.gov.np/en/gokyo-wetland-series), [Shey-Phoksundo](https://ntb.gov.np/en/shey-phoksundo-national-park), [Rara](https://ntb.gov.np/en/rara) and [Pokhara lakes](https://ntb.gov.np/en/phewa-&-cluster-of-9-lakes): the individually cited geographical/cultural statements.

The earlier 90 retain their recorded NRB/NTB source provenance. They were not all independently re-researched in this phase. Review does not imply the publishers endorsed the quiz or that professional fact-checking is complete. A changing source should trigger editorial re-review and a new bank version, not silent rewriting of historical answers.

Excluded disputed/unstable material: Everest heights on older pages, the NTB Gokyo mountain-ranking typo, inconsistent Ramsar accession/listing dates, current species counts, entry fees, permit rules, travel durations and current commercial information. Unavailable source pages were not treated as evidence.

## Media and repetition

- The existing Phewa WebP is reused with Iamavinashk credit and CC BY-SA 4.0 attribution from `public/images/discovery/photography.json`. No new third-party photographs were downloaded.
- Three original SVG coordinate diagrams plot UNESCO reference points. DMS values are converted to decimal degrees. They show **no borders**, are not district maps, and are explicitly not navigation aids. These are three distinct coordinate facts, not reversed copies of existing questions.
- Each quarter reserves **30 unique monthly facts**: 3 easy, 6 medium, 9 hard, 12 expert. The three monthly sets are disjoint. Every daily set excludes the entire reserved union.
- Daily pool sizes: 20 easy, 75 medium, 12 hard, 12 expert. Daily difficulty slots rotate through their pools; questions repeat after exhaustion (the hard/expert pools repeat after 12 days). Full-season daily uniqueness is not claimed.
- Correct answer positions are balanced for four-choice questions; true/false choice order also rotates deterministically. A period always receives the same ordered set and options for all cooperating clients.
- Stored facts and their metadata are data-driven and have no 149/1,100 hard-coded runtime ceiling. Expansion to 2,000+ is supported, but historical versions must remain resolvable.

## Duplicate and validation evidence

The generated `build/ghumne-v42-3358ecc0-55d6-484d-9683-48f31c4102e2/bank-report.json` inventories every ID, fact key, prompt, category, difficulty, source, locator and review date. Validation found zero duplicate IDs, fact keys or normalized prompts and zero invalid review/source/option records. Manual inspection found no deliberately reversed-fact padding. Semantic duplicate detection still requires editorial review beyond string comparison.

The remaining 951 facts, target category balance, wider licensed photography and independent difficulty calibration are unfinished content work. They must not be advertised as complete.
