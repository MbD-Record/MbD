# View Transition lifecycle versus selective document modification

2026-12-08. Follow-up to [custom swap](../astro-custom-swap/README.md). Same actual built MbD from d16b5f8410b1f1f0b46c076738d3142b992afa2b. No production changes.

## Question and method

Factorial experiment: Astro default or guarded custom selective swap, crossed with normal browser View Transition or immediate skipTransition() on the returned ViewTransition instance. Keep Astro router, fetch, history, scroll, metadata and live announcement. No replacement router. All arms use normal motion preference. CDP injected wrapper records ready (including rejection), updateCallbackDone, finished; calls skipTransition immediately only in skip arm. Query on starting document selects condition, wrapper persists across soft navigation. This tests skipping the existing transition rather than preventing API invocation or merely shortening CSS animation. Trace confirms ViewTransition::PauseRendering for every enabled trial and ViewTransition::SkipTransition for every skipped trial. All update/finished promises complete; ready rejects as expected only when skipped.

64 qualified navigations: 8 rounds, two destinations (2026 -> 2024, 2026 -> To Do), four arms, rotated ordering. Separate eight pilot samples. Chromium headless 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390x844 viewport, loopback gzip HTTP, shared assets warmed, HTML no-store, remote HTTPS blocked. Same route content and canonical/social metadata, row counts, palette and document token checked. Default replaces all body descendants; selective retains body and 78 descendants (77 shell elements plus research script). All 16 samples per arm pass, custom hook no fallback, no JavaScript exceptions.

Timing: click to Astro page-load, click to transition finished, click to both page-load and transition finished followed by two requestAnimationFrame callbacks (visible-readiness proxy, not filmstrip, INP, actual paint presentation or first visible changed content). Trace begins before click and ends after proxy; selected complete events restricted to CrRendererMain thread. Named events are inclusive, may nest; not additive CPU time. Trace lifecycle duration differs by condition intentionally. Does not quantify snapshot bytes, compositor/GPU cost or separately attribute style work to capture vs animation. No allocation profiling. Custom variant includes previously qualified narrow shell guard, extra injected script, full HTML fetch and parse. No new production source.

## Results — median milliseconds

| Destination | Arm | Page-load | Transition finished from click | Visible proxy | Style recalc | Layout | RunTask |
|---|---|---:|---:|---:|---:|---:|---:|
|2024|Astro on|87.65|490.10|553.65|83.715|35.183|293.951|
|2024|Astro skip|53.30|53.25|178.20|23.834|41.187|163.821|
|2024|Selective on|89.75|475.45|531.80|73.300|25.033|270.075|
|2024|Selective skip|54.10|53.90|163.65|20.562|21.762|147.340|
|To Do|Astro on|144.45|741.30|879.70|221.255|83.723|655.169|
|To Do|Astro skip|114.50|114.40|429.30|84.781|95.120|412.294|
|To Do|Selective on|141.80|719.60|854.45|218.324|63.671|608.411|
|To Do|Selective skip|119.90|119.85|375.45|52.030|62.018|357.827|

Median style passes (2024/To Do): Astro on 21.5/21.5, skip 3/3; selective on 22/20.5, skip 2.5/3. Layout passes eight when enabled, three when skipped in all cells. Skipping reduces style computation in 32/32 paired contrasts and visible-readiness proxy in 32/32; layout duration alone is not consistently lower (default skip can increase it despite fewer passes). Selective plus skipped reduces style duration versus current Astro on by 75.4%/76.5%, visible proxy by 70.4%/57.3%. This does not preserve the animation, so not an equivalent visual replacement.

Within skipped conditions selective vs default: paired median visible proxy delta -18.5/-70.1 ms (7/8 and 8/8 wins); paired style -5.913/-23.596 ms (5/8 and 6/8 wins); layout -23.154/-33.684 ms (8/8 and 7/8 wins); RunTask -28.365/-64.861 ms (7/8 and 8/8 wins). Enabled selective vs default: visible proxy -12.25/+7.85 ms, style -7.511/+15.218 ms, layout -11.817/-12.404 ms. Earlier standalone router's large style savings are better explained by a combination of reduced rendering lifecycle cost and selective replacement than node identity alone. This supports but does not prove the causal mechanism of every previous measurement.

## Functional follow-up

One history sequence per arm: 2026 -> 2024 -> back -> forward. Destination title, exact body parts, metadata, palette and document identity, selected accessibility tree, assertive route announcement and final scroll restoration passed. Focus BODY matches baseline, not a full keyboard/screen reader qualification. Initial test of back-scroll after finished +100ms failed in default-skip, preserved initial logs. Follow-up records early and settled scroll separately: 300px source; enabled both 300px at first check; default skip 163px, selective skip 203px; after additional 650ms both 300px. Forward 0px. Consistent with smooth scroll continuing beyond earlier completion, rather than permanently losing scroll. Not a proof of exact scroll animation behavior. Do not claim identical visual timing or full functional equivalence.

## Implications and next experiment

Rendering lifecycle is an independent dimension of computational reuse: avoiding redundant work inside a transition differs from avoiding the entire effect. Preserve desired visual behavior when comparing equivalent implementations. Next isolate the scope of View Transition captures/animations: test root/default versus narrowly named changing content, suppress unnecessary full-page snapshots where supported, and compare a visually matched lower-cost CSS transition with a no-animation lower bound. Use actual presentation evidence, fixed animation duration, matched visual intent, animation-frame/CPU/compositor costs and history/focus behavior. Consider document-scoped view-transition opt-in and BFCache separately. No change to production behavior authorized by research result.

## Evidence

[evidence.tar.gz](evidence.tar.gz), SHA-256 380c79196e55e84a952b669f4c2fc00ef471eb995a15541e46f29fdef2d8a0af. Includes server, hook, run script, factorial harness, summary, pilot and all 64 trial records, request logs and initial/revised history tests. Trace summaries only, not full trace streams. Reproduce with pinned built dist copied under scratch directory, bash run.sh <scratch> 8, python3 summarize.py <scratch>. Server ports 19741–19744, CDP restricted to loopback port 19745. Run history.mjs separately with fresh profile. Browser/server cleanup and heavy execution lock verified. No production changes or deployment.
