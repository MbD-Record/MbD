# Viewport-bounded outgoing crossfade

2026-12-08. Follow-up to [foreground animation](../foreground-animation/README.md). Same actual MbD build from d16b5f8410b1f1f0b46c076738d3142b992afa2b. Research only, animation retained.

## Question and method

Can offscreen outgoing content be omitted from the live crossfade while preserving the same visible output? Compare full detached outgoing foreground, pruning offscreen block descendants, and CSS content-visibility:hidden on offscreen blocks. All retain simultaneous 250ms linear opacity fades, same fixed clipped inert outgoing layer and same selective Astro swap, incoming live document unmodified. The outgoing layer is noninteractive, aria-hidden, duplicate IDs removed, cleaned after animation. Plan visibility from actual pre-swap element geometry (.mbd-month, .mbd-rows, .mbd-row), selecting outermost offscreen blocks, with 32px margin on each vertical side for shadows. Measure rects before writes; preserve selected element border-box dimensions. Prune via replaceChildren (keeps block/row placeholders); hidden keeps all descendants but suppresses their rendering. Planning/application included in traced operation. No assumption that the browser actually evaluates zero styles for hidden descendants.

Discriminating pilot: initial implementation lost ancestor styling context when moving foreground outside .mbd-page; deep-scroll visuals diverged even though top frames matched. Rejected evidence retained. Corrected all arms by applying .mbd-page class with transparent background on outgoing overlay. This preserves selectors governing month margins, headings and widths. Also allow fixed visual-test palette to settle before capture. Corrected full overlay is comparison baseline, not a claim of exact equivalence to native snapshot crossfade.

72 timed navigations: 6 rounds × 4 source/position cases × 3 arms, rotated ordering. Source 2026 (79 entries) -> To Do (331), source To Do (331) -> 2024 (99); top and 55% of scrollable document height. Chromium headless 156.0.8078.129, Node 24.23.0, Debian shared VPS, 390x844 viewport, loopback gzip HTTP, external HTTPS blocked, warmed assets, no-store HTML. Normal motion. Trace renderer main thread inclusive complete events, from click through page-load, transition finished, both live opacity animations complete, plus two rAF callbacks. Readiness proxy, not first/actual presentation; RunTask sums not process CPU. All 72 pass exact destination markup/metadata, seven palette roles, same document/body and shared shell, stable background, overlay inert/no duplicate IDs/cleanup, no custom fallback or JS exceptions. 12 rejected pilot timings not combined with corrected measurements.

## Results — medians, ms

| Source | Position | Arm | Outgoing elements | Readiness | Style | Layout | RunTask | Paint |
|---|---|---|---:|---:|---:|---:|---:|---:|
|2026|Top|Full|484|782.85|57.147|105.526|594.293|88.588|
|2026|Top|Prune|104|684.45|44.953|70.756|435.822|83.306|
|2026|Top|Hidden|484|692.40|45.227|92.646|430.264|78.850|
|2026|Deep|Full|484|772.95|50.380|108.850|558.617|77.040|
|2026|Deep|Prune|128|734.40|49.688|104.883|575.567|81.279|
|2026|Deep|Hidden|484|688.35|44.867|87.959|430.603|82.162|
|To Do|Top|Full|1601|598.55|63.636|69.722|360.054|55.901|
|To Do|Top|Prune|96|484.20|24.453|26.364|217.479|30.631|
|To Do|Top|Hidden|1601|503.70|26.744|22.800|238.119|29.742|
|To Do|Deep|Full|1601|600.95|61.548|57.901|366.562|47.525|
|To Do|Deep|Prune|153|480.90|27.368|21.509|222.238|28.279|
|To Do|Deep|Hidden|1601|494.45|27.672|34.028|240.025|30.430|

Prune outgoing DOM reductions 78.5%/73.6% for 2026 and 94.0%/90.4% for To Do; element counts include placeholders. Planning selected 69/67 and 321/314 rows as covered by offscreen blocks, not equal to number of removed row elements because placeholders remain. Median planning 1.0–2.65ms; application 0.1–0.9ms across bounded cells. To Do outgoing source: prune reduces median style by 61.6%/55.5%, layout 62.2%/62.9%, readiness 19.1%/20.0%; hidden reduces style 58.0%/55.0%, readiness 15.8%/17.7%. Both improve all six paired trials per scroll position on To Do in readiness, style, layout, RunTask and paint. Paired readiness deltas prune -118.1/-106.55ms; hidden -128.55/-110ms. This is not contradictory to median levels favoring prune: median paired differences and differences of marginal medians are distinct. No clear universal superiority of pruning over hidden. For smaller source and larger destination, gains less consistent; 2026 deep prune RunTask median increases and wins only 2/6 pairs, while hidden wins 5/6. Do not infer strict scaling from two different route pairs; destination size and scroll state differ. No memory usage, GPU/texture, energy, actual frame pacing or low-end device evidence.

## Visual qualification

Untimed actual PNG captures at frozen animation times 0,125,249ms for each arm and source/position, fixed seven-role palette for comparisons, same viewport and source state. Pixel comparison uses browser-decoded images, max absolute RGB channel difference per pixel. Mobile 390x844: 18/24 comparisons with full corrected overlap exactly identical; remaining six in To Do deep, at most 20 pixels per frame with difference >8 out of 329160 pixels, largest mean max-channel difference 0.128/255 (small raster differences, not exact pixel equality). Desktop 1280x800: 24/24 exactly identical. All pre-navigation source screenshots identical after palette settling. No visual proof for arbitrary scroll positions, changing viewport during animation, dynamic media, or exact matching of previous native snapshot implementation. Original/rejected and corrected visual logs and screenshot SHA-256 list retained; PNG files remain in disposable scratch rather than in this archive. Pixel diff output, not a continuous movie.

## Functional checks

Separate history/accessibility test on 2026 deep -> 2024 -> back -> forward -> rapid links toward 2026 then To Do. Full, prune, hidden all passed target accessibility tree during frozen midpoint and after completion, inert outgoing layer, no duplicate IDs, correct live title announcement, palette/document retention, cleanup and final destination. Initial history test found scroll restoration had not yet settled at first check even in full baseline. Follow-up records source 3646px, early back 3596px, settled back 3646px after additional 200ms for all three, forward 0px. Same delayed smooth-scroll behavior; no claim of instantaneous restoration. One rapid-click sequence per arm (75ms separation), not exhaustive cancellation proof. No reduced-motion, all routes, error handling, screen-reader interaction, visual zoom or cross-engine qualification. Prototype not ready to ship.

## Interpretation and next direction

Clipping alone retains work on offscreen structure; explicitly bounding the render workload can reduce that cost without changing sampled visible crossfade. Content-visibility achieves much of the benefit without destructively removing nodes and is a promising first implementation to investigate; pruning yields substantially fewer outgoing elements and favorable median readiness on long source, but its benefit is not universal and it requires geometry preservation. Separate DOM retention from rendering work, consider cost of calculating visibility, and avoid pruning content that may become visible through scrolling, resize, transforms, shadow, sticky positioning or animation. Explore generalizable browser-managed viewport-based render suppression (content-visibility:auto and intrinsic sizing on long incoming/archive content), isolating it from navigation, with scroll correctness and search/accessibility behavior. Alternatively qualify bounded crossfade prototype with resize/scroll/cancellation, reduced motion and frame pacing before production adoption. No production changes or deployment.

## Evidence

[evidence.tar.gz](evidence.tar.gz), SHA-256 cbf719b3a5f15b40c63a9a1fcbc6c1ffc3391d6f87c25a6df5941b06554c5a35. Includes scripts, 72 raw trials, summary, rejected geometry pilot and visual data, mobile/desktop pixel diff tests, screenshot hashes, initial/revised history probes, request logs. Full raw traces and PNGs not included. Reproduce with pinned dist copied under scratch, bash run.sh <scratch> 6; python3 summarize.py <scratch>; bash run-visual.sh <scratch> 1; bash run-desktop.sh <scratch> 1; bash run-history.sh <scratch> 1. Server ports 20041–20044, loopback CDP 20045. Browser/server cleanup and heavy lock availability verified.