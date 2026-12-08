# Compact native CSS palette — actual MbD build

2026-12-08; source revision c118265fb1247d7d0d8ccf6427b8df71403ac9c4; prior [fixture study](../README.md). Research only, no production source or deployment changes.

## Contract and method

Exact 16 colors, seven distinct roles, shared year-card color, fresh full reload, stable within document. Partial Fisher–Yates sampling retains 16P7 = 57,657,600 possible assignments under independent uniform draws. Current JS allows a rare duplicate after retry cap; CSS strictly samples without replacement. The compact CSS uses a single custom function with local conditional assignments, optional absent draw parameters and named random cache keys. Earlier compact nested-swap function failed uniqueness and its benchmark was stopped; direct local conditionals fixed it. No claim of exhaustive distribution validation.

Clean npm ci and npm run verify passed, including 13-page branding test. Node 24.23.0, Debian VPS, Chromium headless-shell 156.0.8078.129. Actual built home, 2026 and To Do pages. Four copies: unchanged inline JS, inline CSS, separate cacheable CSS, static fallback. 12 loads per route/arm/cache condition, 288 total; rotated order, 390×844 viewport, unthrottled loopback HTTP and shared host. Remote HTTPS blocked; warm-cache headers and preloads simulated, all local bytes cached on warm full loads. CDP metrics include Astro and instrumentation; not isolated palette costs. First-frame custom-property probe, not visual filmstrip. No LCP, production network, low-end device or cross-engine verification. Resource Timing cap affects To Do transfer counts. Small differences are inconclusive given wide variance.

| Generator | Bytes | Gzip bytes |
|---|---:|---:|
| Original JS |640|338|
| Prior CSS |3002|592|
| Compact CSS |1485|502|

| Route/cache | JS FCP ms | Inline CSS | External CSS | Static |
|---|---:|---:|---:|---:|
| Home/cold |142|144|148|138|
| 2026/cold |188|190|200|184|
| To Do/cold |408|460|436|408|
| Home/warm |76|76|78|74|
| 2026/warm |120|124|128|116|
| To Do/warm |324|316|310|320|

Paired median total task difference vs JS over 36 pairs per cache condition: cold inline +2.85ms, external +11.17ms, static +6.58ms; warm inline +4.91ms, external +4.85ms, static +0.43ms. Wide ranges, >1s outlier, no demonstrated speedup. Inline CSS adds 182–208 gzip bytes to actual HTML. Separate CSS reduces HTML 296–316 gzip bytes, costs 502 extra gzip bytes on first request before headers; warm tests do not model fresh HTML with already cached CSS. Bundling in existing stylesheet not tested.

All 72 full loads per randomized arm distinct and valid; seven unique colors, painted role matches, first-frame root probe matches final root, row counts unchanged, no JS exceptions. Static fallback correct. CSS works with JS disabled and retains palette through forced style recalculation.

## New navigation defect

Home → 2026 → history.back → history.forward triggers Astro swaps. Original JS-generated root palette is lost on all three swaps, falling back to fixed CSS colors. Both CSS variants preserve the original randomized palette through all three swaps. This improves correctness for per-document visit semantics; no claim of per-route rerandomization. One sequence per arm, needs wider regression tests.

## Decision

Performance hypothesis not supported in these two experiments. Native CSS has a functional benefit, but not yet full compatibility: old Chromium 144 fallback probe timed out. @supports provides intended fallback on unsupported syntax, actual cross-engine coverage unverified. Keep original production generator for now; address the navigation defect as an independent correctness issue. If native CSS pursued, qualify browser fallback and semantics; measure CSS integrated into existing stylesheet with fresh HTML/cacheable assets. Do not conflate reduction in JS with computational savings. No randomized geometry work in this experiment.

## Reproduction

[Candidate CSS](candidate.css); [experiment evidence archive](experiment-evidence.tar.gz) SHA-256 74bd12761ab020e3a0b9b188c7d58c8214621b9cb6638ae651bdfdc909623601 includes corrected and rejected CSS/generator, preparation/server/instrument/summary scripts, sizes, raw JSONL (including rejected run), summary.txt. Extract to a scratch directory with repo/mbd.ast/dist from npm run verify. Run prepare.py with that scratch directory, server.py with the same directory, start Chromium headless-shell with isolated profile, restricted loopback CDP port 18945; server uses ports 18941–18944. Run node bench.mjs <output path>, then summarize.py <scratch directory>. All test resources are disposable and no production routes added.
