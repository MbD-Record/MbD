# MbD conformance and ontology audit — 2026-12-02

**Status:** read-only audit of implementation and content; no migration or feature changes authorized or performed by this audit. Subject: `c173390acf47096b3e5b128d97e5de0e482b8778` on main. This report is a checkpoint, not a new governing specification. Existing owner rulings remain authoritative.

## Evidence

- CONTENT-STRUCTURE.md, CONTENT-UPDATES.md, GOTCHAS.md, DESTINATION-CHECKLIST.md, MIGRATION-PLAN.md, TO-DO-REMOVALS.md, original plaintext records and both corrections files.
- All eleven current content files, validator, layout/row and navigation transforms, configuration, CI definition, artwork cache.
- CI run [46790858355](https://github.com/MbD-Record/MbD/actions/runs/46790858355) completed successfully for subject commit.
- Two disposable VPS clones of the subject; baseline content validator passed, mutations executed independently and reverted/deleted. No production mutation.
- October and November 2026 owner uploads supplied in the December 2 conversation; these are not yet preserved verbatim as repo source records. December recommendation conversation is also a source requiring custody.

## Current inventory

Counts are Markdown lines matching the linked-entry form, not measured rendered rows. 2017 21; 2018 13; 2019 65; 2020 77; 2021 61; 2022 93; 2023 53; 2024 99; 2025 45; 2026 79; To-Do 331. Total 937, versus 878 before the latest update (59 additional linked lines and three unlinked entries). 2026: January 11, October 14, November 34, December 20 linked lines. 19 of 79 have exact artwork-cache keys; 18 have nonempty cached artwork, four are direct YouTube video links. These categories can overlap.

## Ontology

Music entity, owner's recorded occurrence, listening state, date/date precision, section/group, URL, display label and artwork are distinct concepts. An artist entry is not automatically the same occurrence as an album by that artist. An entry can be heard, pending, or deliberately retained with a listening annotation. A URL is evidence/link target, not identity; equal URLs are not always duplicate events, different URLs are not proof of different entities. Editorial resources and labels are not albums; their role as listening/discovery resources can still place them in a pending queue. The distinction between listened pre-archive material (Older) and undated pending material (Oldest) must survive. Source date must not be inferred from release date, a link slug, or position in a migrated file.

The existing Markdown presentation encodes many of these through headings and labels. A new database or framework is not required; first model the distinctions explicitly in the specification and preservation checks, and use Markdown as the presentation format. Owner-authored groupings must not be replaced by automated classifications. Unknown dates, names, and URLs must stay unknown.

Open questions:
- CONTENT-STRUCTURE permits bare year dates on To Do, while Older is specified as month headings only, yet the dated corrections include undated Older and 2021 blocks. Specify a non-invented placement for year-only/undated heard records.
- Current-year To Do and newly requested To Listen are both pending, not evidence of hearing. Decide whether To Listen is simply an allowed display label or an independently meaningful queue. Do not infer a global rename.
- December Obscure Trip Hop is a requested group, not a new top-level genre taxonomy. Bold standalone label currently preserves rendering; spec and validator must agree about structure and scope.
- The rule treating any entry in a year page as heard conflicts with current-year pending sections. A future reconciliation must check listening status and annotations rather than file membership.
- To Do chronological policy conflicts with the example order in CONTENT-STRUCTURE and MIGRATION-PLAN (e.g. August, September, October, December 2023; 2017 above 2019). Resolve before enforcing sorting.

## Existing migration defects (not repaired)

- DESTINATION-CHECKLIST records 48 moves (11 to Jan 2024, 20 to 2023, six to 2022, three to 2021, eight to Older). These are not a new independent per-occurrence audit count: the checklist's page-level and distinct-entry denominators differ; reconcile before execution.
- To-Do.md still includes Catching Up, Older, obsolete year headings and eight month H3s. Validator explicitly reports ten pending legacy headings, not failures.
- No older.md. Navigation comparator anticipates it but there is no page.
- Six historical To Do blocks/43 entries in MIGRATION-PLAN remain pending (plan explicitly awaiting approval).
- Five missing entries listed in CONTENT-STRUCTURE §10 remain to reconcile: The Hated, Goldfrapp, Any Information, Karate, Crypta. Do not equate source URL mismatch with lost entry.
- Exact normalized URL comparison (case-folded, scheme/www/trailing slash removed) found 2 of 67 distinct dated-correction URLs and 11 of 237 distinct To-Do-correction URLs without exact site matches. Original snapshots have 16/561 (MbD), 17/510 (Jan 2024), 21/512 (through 2023) unmatched. These are candidates, not proven omissions: aliases, changed links, ledger removals and overlapping sources require source/label reconciliation. E.g. pulses.bandcamp.com, musicmp3.ru/artist_chevelle.html, anopendoor.bandcamp.com/music, corscorpii.bandcamp.com, creature3.bandcamp.com/album/contes-fun-bres.
- Five exact duplicated linked targets still exist across current content: Kowloon Walled City, Abstract Void, Unfound, Down I Go and Regarder Les Hommes Tomber. Prior checklist records owner rulings. Knife and UK Jazz Guide previously corrected; do not repeat.
- Prior migration plan says 855 rendered rows; GOTCHAS and CI reference 878. Re-measure rendered output and baseline for each change.

## December update conformance

Original October entries retained. Both monthly source documents mapped into 2026, but not preserved as immutable raw inputs. The latest commit includes speculative release labels and some new destination URLs in December; direct Bandcamp metadata attempts returned a client challenge and no independently verified title batch is available. Treat these labels and new URLs as unverified, including artist attribution for label-hosted releases. Do not treat a plausible label or a successful build as corroboration. Verify these individually against release pages or reliable metadata; retain the owner's original URLs. Bare-text records have no supplied links and must be retained. November duplicate handling collapsed the repeated February's Album URL and Hush URL across sections; review the latter as a type/placement issue rather than automatic identity. Shackleton and Ewan Moore artist-root and album links remain separately recorded; reconcile against owner intent without assuming they are redundant. December added a scoped H3 exception and bold group label, not a full ontology revision.

## Negative qualification of existing validator

Baseline and GitHub CI green. Disposable checkout: validator ACCEPTED deletion of an existing linked entry, deletion of bare-text Fake Names entry, corrupted display label, source URL replacement, invented valid-link entry, duplicate existing entry, duplicate/out-of-order/missing month headings, duplicate section, wrong section ordering/type, forbidden H4 and an empty artwork cache. It REJECTED an unknown H3 and To Listen on a historical page. These tests exercise the content validator, not every CI stage. CI's total rendered-row floor is 850 and per-page floor is five; neither proves content identity or row conservation. The code checks shape, not completeness or semantic placement.

Additional static findings: Markdown row parsing splits every label at the first ' - ', even editorial titles; artwork lookups depend on exact URL. Artwork validator only checks JSON object shape. Astro config prefixes CF_PAGES_URL/CF_PAGES_BRANCH_URL with https://, so a value already containing a scheme would construct a malformed site URL; test with actual deployment environment before release. BaseHead still declares Brutal Theme in title metadata, README is a starter theme guide. These are implementation/documentation issues, lower priority than record integrity.

## Proposed gate order

1. Preserve sources (including latest uploads), source precedence and owner rulings, identify entry occurrences with provenance and explicit uncertainty. Read-only inventory of raw labels, URL occurrences, annotations, date precision, states and group membership; record matched, ambiguous, authorized removal, missing, extra and misplaced separately.
2. Reconcile ontology/spec conflicts above without inventing dates or categories. Freeze a baseline of source occurrences and current rendered rows; create a destination/correction manifest with explicit allowed changes.
3. Qualify checks using negative tests: no unexplained added/lost/moved/renamed occurrences, state changes, duplicate distinctions, grouping/order, headings, unknown dates, no-link records, artwork provenance and rendered row correspondence. Add tests with independent verification; fail on unexplained discrepancies, not valid historical repetition.
4. Repair the latest upload labels/provenance and execute already ruled historical corrections destination-first with ledger updates; separately obtain approval for the six-block migration as required by the plan. Verify exact allowed deltas and render counts. Independent reviewer did not perform migration.
5. Reconcile pending migration and deployment readiness only after integrity gate. No redesign, new framework, deployment or speculative content enrichment until this passes.

This audit has not completed a line-by-line semantic reconciliation of all original records, independent reviewer qualification, live visual/browser inspection, or release metadata verification. Those are explicit remaining work, not claimed results.
