# Palette generator: fresh HTML and cached assets

2026-12-08. Follow-up to [actual-site benchmark](../real-site/README.md), prompted by the RSS computational reuse research. Source build c118265fb1247d7d0d8ccf6427b8df71403ac9c4, same previously qualified build. No production implementation or deployment changes.

## Experimental design

Five variants: original inline JS, compact inline CSS, separate cacheable CSS, compact CSS appended to an existing stylesheet shared by all routes (renamed with a content hash, HTML references updated), and static fallback. Ten rounds, cache cleared each round, first homepage load per arm primes local assets, four follow-up full document loads (home, 2026, To Do, 2024 in rotated order). 250 measured loads. Chromium headless 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390×844 viewport, remote HTTPS blocked, unthrottled loopback HTTP, gzip response bodies for text formats, no-store HTML and immutable assets. Distinct query per phase/round; full documents, not Astro client-side route swaps. Server logs actual requests/body sizes; CDP Resource Timing buffer increased. Every follow-up transferred fresh HTML and zero local asset transfer bytes, and every load satisfied palette/rendering assertions; no JS exceptions. All 200 follow-up loads met the cache condition. Static control intentionally not randomized.

## Transfer

| Page | JS gzip HTML B | bundled CSS gzip HTML B | difference |
|---|---:|---:|---:|
| Home |2524|2219|-305|
| 2026 |6450|6133|-317|
| To Do |19490|19166|-324|
| 2024 |7726|7405|-321|

Shared stylesheet gzip 3415 → 3893 B (+478). Break-even after second document download in measured routes. Four distinct pages save 1267 HTML B less 478 extra CSS B = 789 B. Five-page journey (initial home plus the four follow-ups):

| Variant | Median first load local transfer B | follow-ups B | total B | difference vs JS |
|---|---:|---:|---:|---:|
| JS |413885|37390|451275|0|
| inline CSS |414067|38179|452246|+971|
| separate CSS |414391|36159|450550|-725|
| bundled CSS |414058|36123|450181|-1094|
| static |413575|36105|449680|-1595|

Local Resource Timing transferSize includes browser-reported response overhead; server logs independently show exact gzip payloads and 50 HTML/90 asset requests per JS/bundled arm, 50/100 separate CSS. Bundled saves 1094 B per measured five-page journey (0.24% of all local transfer, 3.39% of follow-up HTML body bytes). No additional asset request. This is a transfer reuse win, not proof of reusing computed palette values across documents.

## Timing

| Fresh HTML / cached assets | JS FCP ms | inline CSS | separate CSS | bundled CSS | static |
|---|---:|---:|---:|---:|---:|
| Home |76|82|76|76|72|
| 2026 |134|138|144|134|144|
| To Do |356|358|326|366|306|
| 2024 |170|194|180|178|172|

44/250 FCP entries unavailable at observation (two animation frames); excluded from FCP only, not transfer or task metrics. Home FCP n=5 JS,6 inline,4 separate,6 bundled,7 static; 2026 n=8,8,7,6,6; To Do and 2024 n=10 each. In 40 paired follow-ups per arm, median total task delta vs JS: inline +8.77ms, separate -1.06ms, bundled +0.11ms, static -0.24ms; bundled wins 20/40, range -287.61 to +220.25ms. Bundled paired FCP median +8ms in 29 complete pairs. Shared host, remote assets blocked, no CPU/network throttle; no significant speed or computation improvement established. FCP sample loss limits comparisons. The prior navigation correctness benefit remains, cross-browser support/fallback not requalified. Use actual fresh-HTML/cached-assets condition for reuse research; also test cached JS (same resource-sharing principle without native CSS) and production-like bandwidth/latency before attribution of gains to CSS. The CSS implementation still calculates a fresh palette for each full document.

## Operational correction

First two scheduled benchmark launches failed acquiring VPS heavy.lock. A previous experiment's orphan Chromium process held the inherited descriptor after its job completed. Identified exact PID, profile and prior cgroup, terminated that browser only, verified lock release, used direct executable and closed inherited descriptor for background children, trapped kill/wait, verified lock available after successful run. No unrelated service terminated. This is a separate execution cleanup issue.

## Evidence

[evidence.tar.gz](evidence.tar.gz), SHA-256 e7c645d985ddc5bb8e19ac23e357a3c4471b2e54188e570c493e9164679e251a, contains scripts, raw browser samples, server request logs, bundle sizing and summary. Prepare using the prior experiment's generated directories (see ../real-site/README.md), then run prepare.py <prior scratch> <new scratch>, server.py <new scratch>, Chromium CDP port 19046 restricted to loopback, bench.mjs <new scratch/results.jsonl>, summarize.py <new scratch>. Five server ports 19041–19045. Retain existing production generator pending compatibility and comparative qualification. The transfer-reuse hypothesis is confirmed; processing-speed hypothesis remains unproven.
