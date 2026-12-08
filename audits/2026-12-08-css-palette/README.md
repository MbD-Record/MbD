# CSS-only palette replacement experiment — 2026-12-08 (local date)

Research under the RSS specification-driven website methodology (MBD-4). Hypothesis: native CSS can preserve MbD's randomized palette while doing less browser work. Production source unchanged. Baseline source: mbd.ast/src/lib/palette.ts, blob 1ac7bfeea5686129f450400412ef09d27d3870de. Article: https://css-tricks.com/random-css-shapes/ ; specification https://www.w3.org/TR/css-values-5/ ; MDN https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/random and https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/random-item .

## Contract
16 exact colors, 7 roles (background, five card roles, shared year-card color); normally no repetition across roles, deliberate shared year-card color, fresh on full load, stable during style recalculation. Existing JS has a very rare repeat after 16 failed attempts; candidate strictly samples without replacement. Preserve all possible ordered 16P7 = 57,657,600 combinations, given independent uniform discrete draws; do not silently replace with a cyclic family or new hues. Existing no-JS fallback fixed; native CSS could extend randomness to no-JS visitors. Astro view transitions, first-paint timing, and old-browser feature fallback must be tested separately before substitution.

## Prototype and evidence
`generate.py` emits identical synthetic 877-element archive-like HTML for both arms, with current 640-byte JS or inline CSS. Seven registered integer properties draw 0..15, 0..14, ... 0..9; reverse-track swaps from partial Fisher-Yates to obtain original palette indices. A CSS custom function maps index to exact palette color using if(style()). v1 nested the same custom function and produced invalid recursive evaluations: all 42 CSS loads had duplicate colors, despite valid individual colors. v2 unregistered intermediate math expressions expanded heavily; abandoned without timing or correctness claim. v3 uses six distinct swap function names to avoid recursion and is the candidate recorded here. Generator's path is specific to the disposable experiment; change d to a local directory before reuse. `test.mjs` expects loopback fixture server on 18843 and Chromium CDP on 18844. Run generate.py, serve generated files locally, start Chromium headless-shell with a fresh profile and restricted loopback debugging, run test.mjs on Node supporting WebSocket. Test instrumentation uses JS; candidate page has no JS. Raw first failed and corrected runs preserved. All timings are fixture-specific, not MbD production timings.

Chromium headless shell 156.0.8078.129, Debian VPS, viewport 390x844, mobile:false, loopback uncompressed HTTP, cache disabled. Chrome supported numeric random(), CSS if() and custom functions, not random-item(). Separate container Chromium 144.0.7559.96 lacked random() and random-item() but supported if(), sign(), mod(). Browser engines other than Chromium and the actual site have not been tested. MDN search index says numeric random() newly Baseline Nov 2026; older retrieved MDN page says limited availability, and the broader candidate relies on extra functions not universally available. No inference of production coverage.

42 loads per arm, alternating order; first 2 per arm excluded from timing. CDP Performance.getMetrics deltas from about:blank to after load and inspection, so script duration includes measurement-related script execution as captured by CDP; CSS reports 0 in this run. No controlled CPU/network throttling or dedicated runner, no FCP/LCP instrumentation, no first-paint screenshot or navigation-transition verification. Results include noise, not statistically qualified. Both arms render all seven exact palette colors with no duplicate role colors in 42/42, 42 distinct palettes, shared year card role, no change after a style mutation and forced layout. CSS works with page scripting disabled in a sampled load. Unsupported browser fallback not yet exercised on the fixture. Not an exhaustive uniformity test.

| Metric | JS | CSS corrected |
|---|---:|---:|
| Standalone source bytes |640|3002|
| Standalone gzip bytes |338|592|
| Median script duration ms |0.460|0|
| Median style recalculation ms |5.420|5.931|
| Median layout ms |12.311|11.406|
| Median task duration ms |36.173|34.542|
| Task duration min–max ms |21.812–71.135|25.565–78.290|

No demonstrated net performance improvement. CSS eliminates script execution but increases median style cost by about 0.51 ms, approximately offsetting saved script time; task median is lower but highly variable. Standalone CSS adds 2,362 raw bytes / 254 gzip bytes. Separate cached stylesheet may alter transfer results; measure with actual output and compression. Inline JS already runs before body and does not read layout; it is a weak target compared with font preloads, image bytes and navigation overhead. Keep current generator until an equivalent candidate wins on representative routes; consider simpler native selection when support and distinct sampling primitives allow. An optional restricted-permutation variant is a changed contract, not a performance-equivalent replacement. Do not bundle random geometry with this experiment. No production code, dependency, deployment or appearance change.

## Next qualification
Test an optimized CSS formulation against existing generator and a static control on actual built home, year and To Do routes. Verify fresh full loads, back/forward and Astro client-side navigation, first paint, color inheritance, no JS and browser fallback. Pin environment, compare paired cold/warm loads and CPU profiles (style/layout/script/paint, total main thread, bytes); establish smallest useful effect and uncertainty. Preserve the 16-color contrast and sharing rules. Compare a smaller JS partial shuffle as additional control, not as a CSS-only solution.

## Follow-on research

[Performance and specialization plan](PERFORMANCE-SPECIALIZATION-PLAN.md) links existing evidence to the cross-project protocol; no new run or adoption decision.
