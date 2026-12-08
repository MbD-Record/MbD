# Selective document modification within Astro's router

2026-12-08. Follow-up to [navigation reuse](../README.md). Actual MbD build from d16b5f8410b1f1f0b46c076738d3142b992afa2b. Research only; production source remains unchanged.

## Question and method

Does continuous attachment of unchanged regions reduce browser work when the router, fetching, history, announcements and view-transition lifecycle remain constant? Compare default Astro 4.14.5, its built-in persistence mechanism, and a guarded override of event.swap on astro:before-swap. Installed events.js exposes the writable callback; router.js executes it inside the same transition lifecycle and subsequently runs scripts, emits page-load, and announces the title. The hook preserves the body, root attributes, common head assets, header, footer and matching year navigation in place, replaces main and changed metadata, and removes the old route announcer before Astro creates the new one. It handles known static MbD shell shapes only; the default swap is left intact for unrecognized shapes, changed assets, islands and persistence directives. It is a research implementation, not a general router.

Initial guard rejected byte-different inline font fallback IDs (actual build-generated names differ across pages even though declarations are otherwise identical). Recorded rejected pilot; qualified pilot normalizes those generated identifiers in the shared-head comparison. This is justified for these inspected static pages only; not a general safe equivalence rule. The guard's negative-path behavior and repeated installation after fallback are not broadly qualified. Script injected into served HTML in custom arm, not deployed.

Actual archive transitions from 2026 to 2024 and To Do. Native reference body parts, rows, title and canonical/social metadata checked. All 48 timed navigations pass: 8 rounds, 2 destinations, 3 arms; first four rounds reduced motion, remaining four normal motion; rotate arm and destination order. Four samples per cell. Chromium headless 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390x844 viewport, loopback gzip HTTP, shared assets warmed, HTML no-store, external HTTPS blocked. Same Astro page-load event as completion endpoint for all arms. Trace from before click through page-load detection, two frames and 100ms settling; not a common presentation endpoint or full animation duration. No LCP/INP or screenshot qualification. Motion conditions were sequential rather than randomized between rounds; compare arms within condition, do not attribute between-condition variation solely to motion.

## Results: median milliseconds

| Motion | Destination | Arm | Completion | Style recalc | Layout |
|---|---|---|---:|---:|---:|
|Reduced|2024|Astro|90.5|50.017|50.061|
|Reduced|2024|Persist|98|50.927|43.725|
|Reduced|2024|Custom|104.5|46.261|30.479|
|Reduced|To Do|Astro|143|86.258|93.539|
|Reduced|To Do|Persist|139|82.914|84.971|
|Reduced|To Do|Custom|137.5|94.373|53.780|
|Normal|2024|Astro|81|52.520|37.562|
|Normal|2024|Persist|85.5|45.962|44.978|
|Normal|2024|Custom|105|39.720|22.815|
|Normal|To Do|Astro|145|107.730|96.667|
|Normal|To Do|Persist|141|87.877|91.340|
|Normal|To Do|Custom|143.5|125.298|71.590|

All custom swaps retain body identity and 78 body descendants (77 shared content elements plus the probe script), compared with 77 retained descendants but replaced body in built-in persistence, zero retained descendants in default. All 48 preserve document and palette; all 16 custom cases execute hook without fallback. Custom reduces median Layout duration by 39.1%, 42.5%, 39.3%, and 25.9% across the four cells, and has lower paired Layout duration in 14/16 trials. Paired median Layout deltas -19.581, -35.549, -17.259, -36.772 ms. Style recalc wins 9/16, paired deltas -1.573, +4.322, -2.171, +57.129 ms. Completion wins only 5/16; paired deltas +17.5, 0, +15.5, -1.5 ms. No reliable end-to-end or style-work advantage. Custom To Do normal motion has higher median style duration than standard Astro despite lower layout. Trace events are inclusive (may nest or overlap across threads); do not sum into total CPU. RunTask sum is not process CPU or elapsed time. Small sample and noisy shared host limit inference. Post-GC heap medians roughly 590–627 KB across arms do not establish memory savings; allocation rate/native memory not measured.

Destination gzip HTML bytes: 2024 7402/7448/8640, To Do 19166/19211/20427 (default/persist/custom). Custom includes injected inline probe, not optimized delivery. Full HTML and parser remain; no fragment saving measured here. No claim of production speedup.

## Functional checks

Separate four history sequences: standard and custom, both reduced and normal motion. 2026 -> 2024 -> back -> forward -> Home -> To Do; plus fresh Home entry -> 2026. All pass exact target parts, rows, metadata, document and palette retention, 300px back scroll restoration, 0px forward scroll, target live-announcement text, selected destination accessibility-tree equality to native. Custom executes five swaps without fallback and direct-home transition without reload. Focus BODY matches baseline; not proof of optimal keyboard focus. No JavaScript exceptions. This resolves the sampled history and announcement failures of prior standalone router, but not a complete accessibility or interaction audit. Screen reader behavior, keyboard navigation, anchor links, abort/error, fallback lifecycle, arbitrary routes and stale assets need additional qualification. All results in history.jsonl.

## Interpretation and next experiment

Continuous attachment can reduce layout work even when framework remains constant, but does not by itself eliminate style recalculation or deliver faster completion. Earlier standalone selective router's much larger style reductions are not reproduced by the equivalent-router experiment. They cannot be attributed solely to preserving nodes; router and view-transition overhead, timing/instrumentation, invalidation and rendering lifecycle remain candidate explanations. Preserve correctness infrastructure. Do not ship custom hook based on this evidence.

Next isolate view-transition cost: compare default vs custom body swap with the same Astro router, each with browser view transition snapshots enabled vs explicitly skipped via the supported transition callback; measure transition finish and a common visible-readiness endpoint, count layout/style phases and inspect invalidation reasons. This is a factorial test, not a recommendation to remove user-visible transitions. Then evaluate selective HTML delivery through the existing preparation hook if justified, and native BFCache separately. Treat compatibility and visual behavior as independent qualifications.

## Evidence

[evidence.tar.gz](evidence.tar.gz), SHA-256 d2ba3ad3dbd548d4baaab64c18087f6e40b9cd492ea3952717f258cd4258d782. Contains rejected and corrected hooks, benchmark, server, pilot and qualified raw samples, summary, history verification, request logs (including history). Trace aggregates, not full trace streams. Reproduce with actual pinned build in dist under scratch directory, bash run.sh <scratch> 8, python3 summarize.py <scratch>. Four server ports 19641–19644, loopback CDP 19645. For history run start same server and fresh browser separately then node history.mjs <scratch>. Browser and server cleaned up; heavy lock available. No production files or deployment changed.
