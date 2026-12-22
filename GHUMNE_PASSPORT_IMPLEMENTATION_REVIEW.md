# Ghumne V4.1 Passport implementation

Local frontend enhancement of the original GhumneAd application at `http://localhost:3000`. This is a recreational, device-local collectible. No identity document, hosted account, booking or verified travel credential is issued.

## Implemented journey

`/passport` introduces the collection and preserves existing memories. `/passport/create` requires only a full name; optional DOB, home, interests, personality and photo stay on the device. Photos are decoded, resized to at most 256 pixels and stored as bounded WebP data, without an upload. Editing at `/passport/edit` preserves the profile UUID, explicitly local reference and creation date. Corrupt records are preserved with an explicit targeted reset, rather than silently overwritten.

The book includes the original Ghumne logo, name/photo fallback, personality, `LOCAL-NP-…` reference, Nepal creation date, district/province totals, stamps, memories and earned achievements. Sharing requires an explicit action and displays the exact count-based summary before copying. Name, DOB, photo, home, reference, dates and notes are excluded. This is a text-summary share flow, not an exported passport image.

`/passport/collection` renders all 77 stable stamps with district search, province/geographical/status filters, wishlist and latest dated stamps. `/passport/collection/[district]` contains history, dates, status, memories and an existing destination-guide link where supported. Repeat dated visits increase history without increasing unique district counts. “Dated district visits” counts actual dated memories and district occurrences in demonstration claims; an undated visited toggle cannot invent a visit date.

`/passport/collect` separates self-recorded memories, unavailable location checks and development-only manual demonstration claims. In Production the manual-code form is absent even after creating a local passport; an explicit unavailable state replaces it. Self-recording reuses the existing memory form, optional photo and validation. Location collection requests no permission and makes no GPS or verification claim.

## Fixed district identities and sources

`GHUMNE_PASSPORT_DESIGN_REGISTRY.json` pins 77 canonical IDs, province, belt, shape, color, design version and source references: **16 mountain, 40 hill/oval, 21 Terai/rectangle**. The collection policy follows district-level ecological belts in [Nepal Rastra Bank's 2024 CPI note, Annex 2(A)](https://www.nrb.org.np/contents/uploads/2024/10/Technical_Note_CPI-_Nepal.pdf), cross-checked with [NDRI's WHO-supported report, Table 2](https://ndri.org.np/storage/publication/223-2024-08-22-3868683.pdf). A district may physically span multiple belts; this single collection assignment does not deny that diversity. Kaski and both Rukum districts are Hill; Nawalpur and Parasi are Terai.

The country/brand configuration, registry, shape templates and SVG renderer are separate. The renderer does not hardcode Nepal labels. Only Nepal data is supplied. Stamps use transparent SVG templates, double borders, geometric detailing and fixed ink. The actual existing 474×158 PNG logo is embedded proportionally with an SVG monochrome mask; original artwork is unchanged. Oval labels follow curved paths. No prohibited “Explorer” label or photograph replaces the wordmark.

The SVG frame/text scales; its embedded official PNG is still raster artwork. Unlimited print-resolution branding needs an approved vector logo. Native-language stamp labels, print/export tooling and richer ink texture remain future design work.

## Controlled agency demonstration

Development-only `/ui-preview/passport-trip` provides an illustrative booking/completion scenario for Kaski/Pokhara and Tanahun/Bandipur. No real agency, offer or booking is created. Upcoming, in-progress, cancelled, pending and disputed scenarios cannot issue an eligible claim. Only selected actually completed districts are included. A traveler-bound, short-lived `DEMO-…` manual code demonstrates invalid, expired, wrong-traveler, ineligible, already-collected and successful states. Local duplicate claims are rejected. Multiple district stamps can be revealed and added to the current local traveler's collection.

The QR is **explicitly non-scannable illustration**; camera scanning, cryptographic issuance and server validation are absent. Manual code entry is the accessible test path. Browser storage is editable and is not a security boundary. All “verified stamps” values remain **0**, including after a demonstration claim. Booking alone awards nothing. Future automatic issuance, multi-account entitlements, disputes and cancellation corrections require backend authorization and transactions.

## Preservation and limitations

Original Passport memories and local keys remain. Memory photographs remain explicitly temporary previews; the new optional profile photograph is the bounded device-local image that persists. Profile, claim and Challenge V4.1 stores have separate bounded schemas and explicit resets. These records are not account-synced: another user of the browser can read them; clearing storage loses them. Optional DOB is omitted from UI sharing but is not encrypted local storage. Leave it blank where device privacy is unsuitable.

English/Nepali infrastructure is reused with translated core labels; complete native-language editorial review is pending. No real verification, agency dashboard, booking engine, upload service or location service was activated. Consult `GHUMNE_V41_QA_REPORT.md` for actual test outcomes and evidence, and `GHUMNE_V41_BACKEND_REQUIREMENTS.md` before any activation.
