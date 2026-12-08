# Browser parsing and style computation reuse

2026-12-08. Follow-up to [native CSS adoption](../adoption/README.md). Actual built MbD native-palette revision d16b5f8410b1f1f0b46c076738d3142b992afa2b; production files unchanged. Adoption CI run 47976961288 succeeded.

## Engine evidence

Chromium [2025 copy-on-write change](https://chromium.googlesource.com/chromium/src/+/d1bb719932208bcf428e7965c19e2bb5a50495d1) explicitly describes sharing cached StyleSheetContents across references; mutating shared contents requires copying. [Blink style calculation](https://chromium.googlesource.com/chromium/src/+/HEAD/third_party/blink/renderer/core/css/style-calculation.md) distinguishes selector indexing, matching and computing final styles. [Firefox bug 1599160](https://bugzilla.mozilla.org/show_bug.cgi?id=1599160) implements cross-document parsed stylesheet reuse and reports initial benchmark improvements; these are not MbD performance results. [Blink style resolver](https://chromium.googlesource.com/chromium/src/+/fa9a4151f74ceb3a2e708c3b07de4307f9ba4bd5/third_party/blink/renderer/core/css/resolver/style_resolver.cc) describes reuse conditional on inherited styles. Parsed stylesheet sharing is not a guarantee of sharing computed styles or memoizing arbitrary CSS function calls.

## A. Parsing independent of HTTP transfer

Chromium headless 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390x844 viewport, loopback HTTP, remote HTTPS blocked. Serve actual built site; same origin and renderer throughout. No-store HTML, immutable assets. Prime both existing linked stylesheets; for each of 9 rounds prefetch byte-identical sheets at unique query-string aliases via fetch, without applying them. Trace full document load using shared URLs, first aliased URLs, repeated aliased URLs and inline copies. Rotate shared/inline order around paired alias conditions. Three routes, three rounds each. 36 traced loads; each returns seven distinct RGB role values. Trace event ParseAuthorStyleSheet is a direct indicator of external CSS parsing; CSSParserImpl::parseStyleSheet includes inline and other parsing. Timings are inclusive per named event, do not sum across nested event names. Trace instrumentation overhead and small samples limit timing claims. No external CSS transfers recorded in any linked arm; inline sheets are in HTML and thus not zero-transfer overall. All selected events in same renderer PID 171702.

| Condition | Loads | External parse events | Median external parse ms | Median total CSS parser event ms |
|---|---:|---:|---:|---:|
| Shared URLs |9|0|0|0.197|
| First prefetched alias |9|18|1.024|1.244|
| Repeated alias |9|0|0|0.276|
| Inline copies |9|0 (not external)|0 (not external)|2.739|

The same bytes at a new URL were parsed even when HTTP-cached; subsequent references reused the parsed representation. Stable resource identity enables parsing reuse. This establishes neither separate compilation caching nor cross-process persistence, and absence of ParseAuthorStyleSheet does not imply absence of lazy declaration parsing or other CSS processing. Inline mode is exploratory, not a byte-equivalent transfer comparison. Median Document::recalcStyle varied substantially by route and condition, no consistent style calculation saving attributable to parsed-sheet reuse.

## B. Share a computed value within a document

Research-only CSS injected into actual 2026 and To Do documents, not production. Two deterministic colors from the original palette, alternating input indices 2 and 7. Three arms share identical rendering and DOM: literal root custom property; root custom property evaluated by existing --mbd-pick function once in root scope then inherited; same function assigned to the custom property at each .mbd-row. CSS transitions disabled for the tested property. Root data attribute toggled, forced synchronous style flush using body.offsetWidth. Verify every row's computed background at both states, before timing; verify after timing. Two warmup mutations, then 10 timed mutations alternating colors. 8 rounds per arm/route, rotating order; 48 trials and 480 measured recalculations. CDP Performance.getMetrics RecalcStyleDuration delta, no layout duration recorded, 10 recalc events per trial. Measurements include the entire document style update, not direct function call counts or paint/compositing. Browser wall-time instrumentation corroborates CDP. Shared vs per-row also changes custom property placement/invalidation and eligibility for style sharing; cannot infer exact number of function executions.

| Route | Rows | Literal median 10 recalcs ms | Shared root ms | Per-row ms |
|---|---:|---:|---:|---:|
| 2026 |79|101.412|94.232|195.507|
| To Do |331|445.632|459.758|993.437|

Per-recalculation medians 10.141/9.423/19.551 ms and 44.563/45.976/99.344 ms respectively. Shared root reduces median style duration vs per-row by 51.8% and 53.7%. Per-row minus shared paired median (ten recalculations) 100.290 ms (8/8 positive; range 84.145..132.853) and 550.569 ms (8/8 positive; range 435.456..652.856). Literal and shared roughly comparable. This is deliberate repeated computation of equal values in a stress test; existing MbD already uses root-scoped palette and does not suffer the per-row variant. Not an estimate of speedup available in production. No cross-engine or low-end device qualification. No claim that functions with context-dependent inputs can be hoisted unchanged. Root invalidation is broad; use narrowest common valid scope in general.

## General implications / next work

1. Preserve immutable content-addressed resource identity; avoid per-page duplicate stylesheet URLs, needless cache busting, and repeated inline rules. Existing browsers can reuse parsed data, not just bytes.
2. Hoist context-independent computations to narrowest common ancestor, consume inherited results; prefer explicit dependencies over repeated evaluations at every consumer. Verify equivalent values and update semantics; scope invalidation carefully.
3. Distinguish shared instructions, computed values and retained state; test each separately. Next measure full-document navigation versus Astro swaps versus narrowly scoped main-content replacement, with trace of style, layout, retained nodes and memory, plus semantic and accessibility parity. Then explore invalidation boundaries and equivalent scope-hoisting in other front-end systems.
4. Compatibility is a separate qualification dimension; MbD accepts static fallback, general RSS work does not automatically do so.

## Evidence

[evidence.tar.gz](evidence.tar.gz) SHA-256 3c3266ba73d5f1de97e03fc1d1d274af2c1b13407fcdeb970b16a827c7ce1165. Contains server, pilot and benchmark scripts, computation instrument, filtered trace event summaries with URL/PID and raw trial samples. Full pilot traces remain in disposable VPS work directory; not included in archive. Reproduce using actual built dist under scratch dir, server.py <scratch>, Chromium isolated profile with CDP bound to loopback on port 19342, run node bench.mjs <scratch> and node compute.mjs <scratch>. HTTP port 19341. Use separate fresh browser profiles; scripts output JSONL. Pilot tool output truncated, but all six pilot traces completed and were inspected; qualified benchmark completed independently. Browser cleanup and heavy lock availability verified. No production changes or deployment.
