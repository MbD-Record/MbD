# Cached JavaScript control and constrained-network reuse

2026-12-08. Follow-up to [fresh HTML/cached assets](../cache-reuse/README.md). Same source build c118265fb1247d7d0d8ccf6427b8df71403ac9c4. Research only, no production modifications.

## Design and qualification

Compare original inline JS, same 640-byte generator as classic blocking content-hashed external JS, compact CSS integrated into existing shared stylesheet, and static fallback. A fifth exploratory variant prepended JS to the existing deferred Astro module; rejected at first cold load because first-frame root values were empty and computed card backgrounds were intermediate transition colors after the palette was assigned. No visual filmstrip, but a discriminating failure of the initial-color contract. Its three initial samples and preparation script preserved. Do not treat this smaller module variant as equivalent or include its timings in results.

Clean prior build reused, Chromium 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390x844 viewport. 16 rounds with 4 arms × initial home and 4 follow-up documents = 320 qualified loads. Each round clears HTTP cache, primes assets locally, then fetches fresh HTML of home, 2026, To Do and 2024 in rotated order. First 8 rounds unthrottled, next 8 use CDP simulated 80ms latency, 200000 B/s down and 100000 B/s up for follow-ups only. Initial priming is unthrottled in both groups. No-store HTML, immutable local resources, gzip response bodies, external HTTPS blocked. Instrument waits until FCP entry or 1500ms; all 320 FCP entries obtained. First-frame probe collects computed root properties when .mbd-page exists, not a screenshot. Browser CPU task metrics include other JS and instrumentation, not isolated palette generation. All 320 passed palette and rendered role checks; all 256 follow-up loads transferred HTML and zero local asset bytes; no JS exceptions or first-frame/final property mismatches in qualified arms. No actual low-end hardware or cross-engine measurement. Static intentionally not randomized. Browser shutdown and execution lock verified.

## Resource reuse

Standalone JS gzip 338 B, deferred bundled module increment 292 B (rejected). Shared CSS increment 478 B. Five-page journey (browser transferSize includes reported response overhead, identical under local and throttled conditions):

| Variant | Prime B | Follow-ups B | Total B | Savings vs inline JS |
|---|---:|---:|---:|---:|
| Inline JS |413885|37390|451275|0|
| Cached JS |414244|36222|450466|809|
| Bundled CSS |414058|36123|450181|1094|
| Static |413575|36105|449680|1595|

Server independently records 80 HTML requests per arm, 144 assets for inline JS, bundled CSS and static, 160 for external JS. Shared CSS saves 285 B more than separate JS over five pages, partly because no new request. Savings are small relative to total local transfers (0.24% for CSS). Both reuse same delivered resource, not computed random values across full documents.

## Median FCP (ms), fresh HTML with cached assets, 8 samples per cell

| Route | Network | Inline JS | Cached JS | Bundled CSS | Static |
|---|---|---:|---:|---:|---:|
| Home |local|72|66|76|68|
| 2026 |local|132|118|122|128|
| To Do |local|314|326|334|370|
| 2024 |local|184|166|168|166|
| Home |limited|164|164|156|152|
| 2026 |limited|204|204|204|204|
| To Do |limited|330|272|242|272|
| 2024 |limited|254|272|264|240|

Paired differences vs inline JS (32 round/route pairs per condition; negative means lower):

| Condition | Cached JS FCP | CSS FCP | Cached JS task duration | CSS task duration |
|---|---:|---:|---:|---:|
| local | -14ms | +2ms | -10.81ms | -7.16ms |
| limited | 0ms | -10ms | -6.78ms | -6.62ms |

Local cached JS FCP lower in 23/32, CSS 15/32; limited cached JS 14/32, CSS 20/32. Task duration wins 21/32 and 22/32 local; 20/32 and 19/32 limited. CSS limited paired FCP range -196..+104 ms; cached JS -184..+128 ms. CSS limited To Do median 88 ms below original (26.7%), cached JS 58 ms below (17.6%); interesting route-specific signal, only 8 samples/arm and variability across control conditions. A direct attribution to the few hundred bytes saved or CSS engine is not warranted. At 200000 B/s, 300 B is ~1.5ms nominal transmission time, not 88ms. Control static timings also vary. No statistically qualified claim of universal or causal speedup. Shared resource reuse is independently demonstrated, with some favorable timing observations.

## Navigation

Separate actual Astro sequence home -> 2026 -> back -> forward: both inline and external JS lose root palette after swap (all root roles empty), fall back to fixed colors; bundled CSS retains seven randomized colors throughout. Rows 0,79,0,79 for each. Cached script alone does not solve navigation. One sequence per arm. Previous study establishes CSS randomization with JS disabled in tested Chromium. Cross-browser support and fallback compatibility remain unverified.

## Decision

The cached JS control shows resource reuse is not CSS-specific. Bundled CSS currently has the strongest combination of transfer reuse, navigation correctness and JS-independent behavior among measured equivalent randomized full-load candidates, but not a proven broad processing-speed advantage. Do not ship CSS-only until unsupported-browser behavior is explicitly accepted or an appropriate fallback is qualified. An existing-JS fix preserving palette on Astro swaps remains viable, and native full-navigation research may change that constraint. No production generator changed.

## Evidence

[evidence.tar.gz](evidence.tar.gz) SHA-256 d9109c2a9b56e1b68d75066da37d19db501abc0c2b7daa151fff5152f312b01d. Contains preparation, server, benchmark, navigation probe, summary, sizes, raw timing and request logs, separate navigation request log, rejected deferred module test. Prepare using prior cache-reuse generated folders and new scratch directory; run server.py with new directory, Chromium loopback CDP port 19146, node bench.mjs <output file>, then summarize.py <scratch>. Server ports 19141–19145. Run navigation.mjs separately (its server requests must be separated from timing logs). Retain rejected variant as evidence, not deployment candidate.
