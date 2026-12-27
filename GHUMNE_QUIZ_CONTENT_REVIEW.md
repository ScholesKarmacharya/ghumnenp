# Ghumne V4.1 question content review

21 December 2026. **90 source-reviewed English learning-demonstration questions; 1,010 remaining against the 1,100 target.** This is an engineering/source cross-check, not government endorsement, a native-language editorial approval or a secure live competition bank.

## Reviewed factual subset

| Category                                 |    Target | Included | Remaining |
| ---------------------------------------- | --------: | -------: | --------: |
| Famous destinations                      |       200 |        0 |       200 |
| Districts and provinces                  |       150 |       78 |        72 |
| Mountains and trekking regions           |       150 |        1 |       149 |
| Lakes, rivers and waterfalls             |       150 |        1 |       149 |
| Temples and heritage sites               |       150 |       10 |       140 |
| National parks and wildlife destinations |       100 |        0 |       100 |
| Lesser-known travel destinations         |       100 |        0 |       100 |
| Towns and villages                       |       100 |        0 |       100 |
| **Total**                                | **1,100** |   **90** | **1,010** |

The 77 district/province facts are cross-checked against [Nepal Rastra Bank's 2024 technical note, Annex 2(A), printed pages 12–13](https://www.nrb.org.np/contents/uploads/2024/10/Technical_Note_CPI-_Nepal.pdf). Standardized existing app spellings retain the same canonical district identities, including Nawalpur/Parasi and Rukum East/West. A separate question records the seven-province total. No alternate spelling is used as a misleading answer choice.

The ten distinct pilgrimage-place/district associations are checked against [Nepal Tourism Board's pilgrimage list](https://ntb.gov.np/en/pilgrimage-sites): Janaki Mandir, Muktinath, Manakamana Temple, Gosainkunda, Pathivara, Taal Barahi, Shaileshwari, Bageshwari, Swargadwari and Chandannath. Ridi was deliberately excluded because broad place/boundary interpretations can be ambiguous. Questions and explanations are original concise wording, not copied articles.

[NTB's Pokhara description](https://ntb.gov.np/pokhara) supports Phewa's city association. [NTB's Everest description](https://ntb.gov.np/everest) supports the Sagarmatha National Park association. These are stable geography facts; no prices, routes, opening hours, current access or weather claims were added. Previously licensed local Phewa photography and its existing credit are reused for the optional monthly photo/clue format. The text alternative describes the scene without naming the city answer. Accurate licensed district boundary assets are still unavailable, so no invented map-identification question is supplied.

## Content format and review evidence

`src/features/experiences/quiz-bank.ts` records stable question/factual IDs, four distinct choices, correct index, explanation, category, difficulty, English language, source URL/locator, source-reviewed status, review date and `NP-learning-1` content version. The question source was read during this task. PDF text tables were accessible; the web tool's screenshot endpoint failed for the NRB PDF, so no visual PDF screenshot verification is claimed.

`validateQuestionBank` rejects duplicate IDs, normalized prompts and factual keys (including superficial rewrites of the same fact), invalid choices/answer indices, missing provenance and overlong daily prompts. The V4.1 unit suite exercises every included question, deduplication and complete daily/monthly cycles. These checks validate structure and selection; they cannot replace an independent human factual/language review.

Daily questions form a versioned, deterministic cycle of 30 three-question batches with no repeat before the 90-question pool cycles. Monthly selection advances ten positions per calendar month and covers all 90 in nine months before repeating. Daily and monthly cycles are independent, so overlap between the two modes is possible and disclosed. The small subset is weighted toward district geography; category balance remains incomplete.

## Production boundary and editorial backlog

The included answers are intentionally public **learning demonstration content**. They authorize no real GP or prizes. No real Production answer bank or authoritative scoring endpoint exists. Before live competition, publish question-only DTOs from a server-selected, versioned bank; keep correct answers and eligibility/deadlines on the server, and release explanations only after the allowed answer window.

Next editorial work: source and independently review the remaining 1,010 distinct facts by category, review difficulty/readability under five seconds, normalize place names, add native-reviewed Nepali versions and licensed image/map alternatives, and publish a new pinned bank version. Unreviewed drafts must not enter active selection. Nothing here claims 1,100 approved questions are complete.
