# Navigation and document-state reuse

2026-12-08. Follow-up to [parsing and style reuse](../2026-12-08-css-palette/computation-reuse/README.md). Test actual built MbD native palette from d16b5f8410b1f1f0b46c076738d3142b992afa2b. No production changes.

## Experimental contract

Archive-to-archive transitions from 2026 to 2024 (99 release rows) or To Do (331 rows). Identical shared header, footer and year-navigation markup, variable main content. Four arms: native full document (remove Astro view transition meta), current Astro, experimental selective router receiving full document HTML (DOMParser), same router receiving JSON fragment (main and changed metadata, omitting known shared shell). Retain actual matching nodes, not just equivalent markup. Custom router is deliberately narrow research prototype; its extra script is included in full HTML variant. No production integration. All direct rendered destination parts, titles, canonical/social metadata, row counts matched native references, seven distinct palette roles, no exceptions; palette persists on forward soft navigation, refreshed on native. Native and Astro replace all existing body descendants, experimental router retains 78 (77 shared shell elements plus its script). Astro adds route announcer. No assumption of exact color equivalence across full document navigation.

Chromium headless 156.0.8078.129, Node 24.23.0, Debian shared VPS, loopback HTTP, gzip, fresh HTML/no-store, warmed shared assets, external HTTPS blocked, reduced-motion emulation. Actual link click, not arbitrary direct URL for measured transition. Six rounds per target per arm, rotating order (48 measured, separate 8 pilot). Trace blink/devtools.timeline/v8 from before click until after target completion plus two frames and 100 ms settling. Per-event inclusive durations, possibly nested and across threads; do not sum into CPU time. ParseHTML does not necessarily capture every DOMParser operation. Wall completion time is click to browser load, Astro page-load, or custom completion event; endpoints differ by arm, so not equivalent visual readiness or INP. No screenshots/filmstrip, no constrained-network or cross-engine tests. Trace durations affected by router/transition/invalidation/instrumentation, not isolated node-reuse causal effects. Post-GC heap and DOM counters sampled before and after, not allocation rate, native memory or isolated per-page retained memory.

## Primary measured medians

| Target | Mode | Completion ms | Gzip response B | Retained body elements | ParseHTML ms | Style recalc ms | UpdateLayoutTree ms | Layout ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
|2024|Native|184|7366|0|9.862|18.837|24.539|27.833|
|2024|Astro|93|7402|0|3.431|48.678|58.419|38.457|
|2024|Selective|48|8618|78|6.335|14.770|21.655|18.503|
|2024|Fragment|46.5|6030|78|2.359|11.752|15.928|20.197|
|To Do|Native|442.5|19133|0|25.789|56.550|70.572|69.004|
|To Do|Astro|140|19166|0|9.037|101.455|125.539|99.519|
|To Do|Selective|99.5|20407|78|13.035|46.434|69.049|70.512|
|To Do|Fragment|93|17832|78|5.704|48.907|60.469|52.523|

One destination request per measured transition. Fragment reduces response bodies 18.5% and 7.0% relative to Astro; selective increases body size because of added experimental router. Selective style duration decreases 69.7% and 54.2%; fragment 75.9% and 51.8%. All six selective and fragment completion samples per route lower than paired Astro, but nonidentical endpoints limit interpretation. Paired style differences selective -32.333/-63.723 ms, fragment -35.763/-44.330 ms. Native has lower style and layout totals than Astro despite later load event. Do not conflate latency, CPU, parsing or reuse.

Post-GC JS heap medians 2024 native 543008 B, Astro 597876, selective 582766, fragment 582148; To Do 565678,631962,604792,605632. DOM counters include other retained documents (6–7 in renderer), not a reliable total memory comparison. No allocation profiling or proof of memory saving. See summary.json for full descriptive metrics/ranges and results.jsonl for every paired sample.

## Built-in persistence control

Astro 4.14.5 supports data-astro-transition-persist on stable subtrees; added stable IDs to archive shell in a separate served variant, retained its original router and transition semantics. 24 additional measured transitions (6 per arm and destination), 4 pilot. Same instrumentation, reduced motion and cached assets. Normalize only experimental persistence attributes when asserting equality. All content/metadata checks pass, 77 shared body descendants retained.

|Target|Arm|Retained|Completion ms|Style recalc ms|Layout ms|
|---|---|---:|---:|---:|---:|
|2024|Astro|0|89|46.080|33.798|
|2024|Astro persist|77|87|46.594|38.334|
|To Do|Astro|0|138|78.315|108.934|
|To Do|Astro persist|77|131|98.934|76.290|

Paired persistence differences: completion -8/-5.5ms, style -1.565/+29.297ms. Persistence retains identities but does not reproduce large style savings of selective replacement. Different runs have different baselines; compare within-run pairs. Evidence that node identity retention alone is not sufficient; need to isolate invalidation, root/head changes and whole body replacement from transition and framework costs. Source swapBodyElement replaces old body then moves persistent descendants back into new body; does not leave shell attached in place throughout.

## Semantic and accessibility qualification

Separate history test (one sequence per primary arm): 2026 -> 2024 -> back -> forward -> Home -> To Do. Titles, metadata, exact body parts, row counts match. Destination 2024 selected accessibility-tree roles/names/heading levels match native (167 selected nodes). This is not a full accessibility audit or screen reader test. All forward navigation focus ended at BODY; prototype removes temporary tabindex and loses focus. Astro has assertive live route announcement; experimental routers lack it. Native restored source scroll 300px, Astro 299px; experimental routers returned to 0 and regenerated palette on back/forward. Inspect installed Astro router.js: onPopState calls location.reload() when transitions disabled and event state present. Removing meta alone does not detach existing runtime listener. Thus experimental routers conflict with existing history handling; not functionally equivalent for full navigation lifecycle. Fragment assumes initial archive shell as default; direct Home entry, arbitrary routes, hash navigation, cancellation, errors, stale fragment/cache versioning and full interaction parity unqualified. These are deployment blockers, not reasons to discard forward-operation measurements. No BFCache qualification; native back/forward in sampled history sequence generated new palettes.

## General principles and next experiment

1. Transfer reuse, parsed instruction reuse, computed-value reuse, node identity and continuous attachment are separate mechanisms.
2. Preserve unchanged subtrees in place and avoid needless invalidation; moving retained nodes through whole-body replacement may still incur style/layout costs.
3. Fetch changed data only when a versioned shell/fragment contract supports robust independent entry and recovery.
4. Compare equivalent functionality before recommending a replacement. The next controlled test should use Astro's own customizable swap hook (installed events.js BeforeSwapEvent exposes writable swap and invokes event.swap()) to keep original history, route announcements, scrolling and transition lifecycle while replacing only changed body regions and head metadata. Compare default, built-in persist, and custom swap, then optional fragments and native BFCache separately. Use common visible-readiness endpoint, trace invalidation scope, CPU/paint and memory allocation, test normal motion, history/focus/keyboard/assistive technology, direct entry, abort/error and route parity. Do not deploy experimental router.

## Evidence

[evidence.tar.gz](evidence.tar.gz), SHA-256 1d15b1ab779c61622da50697f7f0e1e341db62e1db4378afa2519d0d3b5b7446. Includes primary and persistence servers, routing code, benchmark/harness, pilot and qualified samples, summary, history probe and server logs. Trace event aggregates are stored per trial; full raw traces not retained. Primary server logs include history test appended; per-trial requestLog isolates measured requests. Extract each arm directory, copy the pinned build output to its dist directory; run bash run.sh <directory> 6, with free ports (primary 19441–19445, persistence 19541–19545); Node 24, Chromium executable as in run.sh. Run history.mjs with primary server and browser separately. Browser/server cleanup and heavy lock availability verified. No site changes or publication.
