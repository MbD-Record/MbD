# Preserve animation while reducing its rendering cost

2026-12-08. Owner explicitly requires animation to remain, rather than eliminating it. Follow-up to [View Transition factorial](../view-transition-factorial/README.md). Same actual pinned built MbD from d16b5f8410b1f1f0b46c076738d3142b992afa2b; no production changes.

## Method

All arms use the qualified experimental selective swap within Astro's existing router, with the same guarded hook and common empty style element injected into test HTML. CSSOM rules select animation scope without altering shared head markup. Normal motion preference. Root/default snapshot crossfade (root); root view-transition-name:none and main named mbd-content (main); skip browser View Transition and animate the new main's opacity 0 to 1 via Web Animations after astro:after-swap (live); skip without animation (lower-bound control only). All actual animated effects use nominal 250 ms. Root and main retain UA fade-in and fade-out, mix-blend and group geometry animation; live uses ease on one opacity animation and is NOT a true crossfade. No assertion that matching duration yields matching appearance. Sources: [MDN Using View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using), [Chrome same-document transitions](https://developer.chrome.com/docs/web-platform/view-transitions/same-document). The latter explains that width/height animation can require repeated layout. No claim that a named main snapshot necessarily captures or allocates every pixel of its full geometry.

Chromium headless 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390x844 viewport, loopback gzip HTTP, warmed shared assets, fresh HTML, external HTTPS blocked. 8 rounds, two destinations from 2026, four arms, rotated order = 64 timed navigations, plus 8 pilot. Verify exact destination body parts, title, metadata, row count, same document, seven palette roles retained, shared body/shell identity, custom hook executed without fallback, no exceptions, transition promises and 250ms animation timing. Trace renderer main thread complete events from click through both Astro page-load and animation completion, then two rAF callbacks; live waits for its opacity animation to finish; skip has no animation. Visible-readiness proxy is not actual presentation or first changed pixel. Trace event durations inclusive, potentially nested; RunTask sum not process CPU. GPU time, texture memory, frame drops, real mobile device and cross-engine behavior unmeasured.

## Primary results — medians, ms

| Destination | Mode | Readiness proxy | Astro page-load | Style recalc | Layout | RunTask | Paint |
|---|---|---:|---:|---:|---:|---:|---:|
|2024|Root|514.5|84.75|73.120|25.442|252.895|8.779|
|2024|Main|561.65|94.25|79.883|31.294|313.926|33.830|
|2024|Live|437.0|50.7|19.263|17.331|171.250|23.270|
|2024|No animation|143.95|46.7|14.666|21.950|117.945|11.564|
|To Do|Root|815.35|138.05|185.629|70.278|586.366|24.348|
|To Do|Main|834.65|140.45|183.753|60.728|626.255|76.661|
|To Do|Live|657.6|99.65|56.547|63.603|409.927|70.757|
|To Do|No animation|376.25|96.1|63.585|74.653|356.138|33.206|

Live relative to root: median style duration -73.7%/-69.5%, readiness -15.1%/-19.3%, renderer RunTask duration -32.3%/-30.1%. Paired live minus root style -50.873/-140.533 ms; readiness -80.1/-152.75 ms; RunTask -69.362/-165.216 ms. All 16 pairs favor live on these three measures. Paint duration increases with live; does not prove GPU savings. Style pass counts root 23/22, live 18.5/18, no animation 2/3. Lower total style duration despite repeated passes with live. No-animation is not an acceptable replacement, only reference. Main-only capture is not a consistent efficiency improvement: 2024 readiness slower in all eight pairs; To Do four of eight. Inspect actual UA animations: root group 390x844 unchanged; main group width 368 and height 5947.88 -> 7635.78 (2024) or 20167.5 (To Do) interpolated; thus naming the entire long main region introduces geometry changes. Snapshot area allocation not measured.

## Suppress geometry animation

Second independent run of 24 navigations, six rounds per route × main/default group vs fixed group with animation-name:none!important on ::view-transition-group(mbd-content). Old/new opacity and blend animations remain 250ms; all pass contract.

|Destination|Mode|Readiness ms|Style ms|Layout ms|RunTask ms|Paint ms|
|---|---|---:|---:|---:|---:|---:|
|2024|Main|565.05|81.612|32.050|322.192|33.941|
|2024|Fixed|555.0|68.477|30.701|260.560|31.129|
|To Do|Main|833.25|176.851|63.222|619.042|74.468|
|To Do|Fixed|870.7|188.237|55.263|607.760|67.630|

Fixed geometry reduces median layout duration but does not consistently improve style or readiness. Compare within this independent run; no causal comparisons across runs. The named snapshot mechanism has costs beyond its group height interpolation.

## Visual qualification

Separate untimed probe captures 2026 -> 2024 at paused animation times 0/125/249ms for root/main/fixed/live, actual screenshots clipped to 390x500, combined into [contact sheet](contact.jpg). Each fresh document randomized independently; compare within each row, not palette across arms. Snapshot modes show old/new overlapping content in the midpoint and maintain colored background. Live fade clearly starts with a white content region (fades main background too) and only reveals new content, no old snapshot. Header remains visible. Fixed still shows a snapshot crossfade without group geometry keyframes. This is limited sampled visual evidence, not a continuous playback/visual fidelity, screen reader, keyboard or history/cancellation test for the new animation. Prior router qualification is not a substitute. No production-ready choice yet.

## Direction

Most promising lower-cost family is live opacity animation, but refine scope: retain a colored background on the existing shell, animate only foreground content; test visually matched short out/in vs overlapping old/new foreground crossfade, avoid duplicate accessible content, excessive layout/retention or hidden old nodes; verify cancellation, rapid navigation, back/forward, reduced motion, focus and appearance. Compare matched actual animation duration/intent and trace compositor/GPU/frame pacing where available. Consider element-scoped browser View Transition API separately: [Chrome element-scoped transitions](https://developer.chrome.com/docs/css-ui/view-transitions/element-scoped-view-transitions/). Do not remove animation or ship the current white-interval prototype.

## Evidence

[evidence.tar.gz](evidence.tar.gz) SHA-256 2965ab0d3eb7864d8373b1d3b4d1ae001da54c2bddfe30155cbd1ed96555eca9, contains harness, server, hook, results (64+24), pilot, animation timings and keyframes, summary, screenshot and montage generation scripts, request logs. Contact sheet SHA-256 2321fef6b10230ffda9912dbb1b613bc2a91b3575690881104f71f621da3fbf1. Original individual screenshot JPEGs remain in disposable VPS scratch; montage retained durably. Reproduce with pinned built dist in scratch; bash run.sh <scratch> 8; bash run-fixed.sh <scratch> 6; python3 summarize.py <scratch>; bash run-visual.sh <scratch> 1. Server ports 19841–19844, loopback CDP 19845. Browser and server cleanup and heavy lock verified. No production changes or deployment.
