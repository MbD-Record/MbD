# Foreground animation with stable background

2026-12-08. Follow-up to [animation scope](../animation-scope/README.md). Owner requires preservation of animation, not removal. Same actual pinned built MbD from d16b5f8410b1f1f0b46c076738d3142b992afa2b. Research only.

## Experimental design

All variants use the existing experimental selective swap hook within Astro's router and the same main background. Four arms: full-page UA View Transition root crossfade with 250ms duration; skip snapshot and fade incoming main's single foreground child over 250ms; sequential outgoing foreground fade 125ms before callback and incoming fade 125ms after callback; simultaneous live foreground crossfade 250ms, moving detached old foreground into viewport-clipped fixed noninteractive overlay. Live opacity animations linear, UA crossfade uses its native easing/blending; nominal durations matched, not exact visual equivalence. Overlay is inert, aria-hidden, pointer-events:none, outgoing IDs removed to avoid duplicates; old foreground reused not cloned. It may lose styling dependent on original ancestors, and its layer geometry/opacity blending differs from snapshot crossfade. No claim of pixel equivalence.

64 timed navigations, 8 rounds per destination (2026 -> 2024 or To Do) and arm, rotated ordering, plus 8 pilot. Chromium headless 156.0.8078.129, Node 24.23.0, shared Debian VPS, 390x844 viewport, normal motion preference, loopback HTTP, warmed shared assets, no-store HTML, external HTTPS blocked. Browser tracing restricted to renderer main thread for named complete events. Click through Astro page-load, View Transition finished, any live animation finished, plus two rAF callbacks. This is a readiness proxy, not actual presentation timestamp. Trace durations inclusive and may nest; RunTask sum is not process CPU. All 64 pass exact destination main/shell markup, row counts, title, metadata, same document/body, retained shared shell, seven palette roles and unchanged computed main background for live arms, no exceptions, no fallback. Overlap asserts inert overlay, no duplicate IDs, removal at end. Browser snapshot baseline normal nominal duration verified. All live variants skip native View Transition but keep same Astro router and animation. No no-animation replacement proposed.

## Results — medians, ms

|Destination|Mode|Readiness proxy|Astro page-load|Style recalc|Layout|RunTask|Paint|
|---|---|---:|---:|---:|---:|---:|---:|
|2024|Snapshot|528.5|103.25|64.334|26.787|264.810|9.725|
|2024|Foreground fade-in|426.4|71.05|13.681|30.729|184.272|25.386|
|2024|Sequential|447.5|218.95|13.743|14.062|179.697|28.090|
|2024|Overlap|466.75|64.9|20.880|32.056|234.089|26.385|
|To Do|Snapshot|843.9|194.75|168.154|79.223|603.626|35.492|
|To Do|Foreground fade-in|680.4|149.2|39.526|67.242|434.730|80.296|
|To Do|Sequential|662.55|315.7|41.490|45.581|411.504|97.069|
|To Do|Overlap|752.6|154.85|52.959|107.210|529.276|87.805|

All three live alternatives reduce style duration in 48/48 paired comparisons against root. Fade-in median style reduction 78.7%/76.5%, readiness 19.3%/19.4%, RunTask 30.4%/28.0%. Readiness wins 15/16 fade-in, 16/16 sequential, 15/16 overlap. Sequential delays new content/page-load; paired completion delta +117.5/+130.4ms vs root, whereas foreground -27.5/-53.05ms. Overlap trades visually retained outgoing content for higher style/layout/paint/task totals than simpler live variants; To Do layout median exceeds root. Paint duration increases in all live arms on median. Do not infer compositor/GPU savings or battery savings. Small sample; no GPU or frame pacing measurement, no low-end physical device or cross-engine test.

## Visual evidence

[Contact sheet](contact.jpg) from separate untimed actual screenshots paused at start, midpoint, near end of each animation; sequential captures incoming phase only. Each row uses independently randomized colors. Prior white region eliminated: live fade-in and sequential reveal new foreground over unchanged main color; at opacity zero only the colored background remains. Live overlap retains outgoing content at start and overlays old/new foreground at midpoint, closest to crossfade intent but not pixel-identical to native. Screenshot clipping and limited sampled frames do not establish continuous playback or exact easing/visual equivalence. Original individual frames remain on disposable VPS; montage durable.

## Functional follow-up

One sequence per arm: 2026 -> 2024 -> back -> forward -> rapid pair of link clicks towards 2026 then To Do separated by 75ms. Same selected destination accessibility tree as native, title announcement, final scroll 300px on back / 0px on forward, palette and document identity retained, target content correct, no exceptions, no leftover overlay. Rapid second click was sampled at one delay, not proof of full cancellation safety or that it always occurred mid-animation. Focus behavior not separately improved. No reduced motion handling, direct home/multiple-children route animation (live prototype guards single-child archive shape), arbitrary route, keyboard/screen-reader live behavior, all scroll positions/viewport sizes or error recovery qualification. Overlay's live accessibility exclusion is asserted via attributes; accessibility tree compared after settled transition, not during. No production-ready implementation claimed.

## Decision and next work

Foreground-only fade-in is the simplest promising candidate if preserving a visible animation rather than exact crossfade is the requirement; sequential has comparable measured work but delays new content. If actual outgoing-to-incoming crossfade is required, overlap is viable research candidate but with added cost; optimize outgoing rendering to visible region and avoid retaining entire long foreground. Explore stable background + bounded foreground animation, compositor-promoted opacity where appropriate, and reduced-motion/fallback/cancellation qualification. Compare real frame pacing and presentation, GPU/texture memory if available, desktop/mobile and source/destination lengths. Keep animation; no production deployment authorized by this experiment.

## Evidence

[evidence.tar.gz](evidence.tar.gz) SHA-256 552b6c4e1f2a61ac40e054ecada049aca27f1aa76e91c5d672f22aa02baceaa1. Contains scripts, 64 raw trials, 8 pilot, summary, visual/history probes and outputs, server logs. Contact sheet SHA-256 d0fa3cd98814befb0bee23b7374a9dbee0f05c568c6d071414a1c5d2d29336a5. Trace aggregates, not full trace streams. Reproduce with pinned build dist in scratch; bash run.sh <scratch> 8; python3 summarize.py <scratch>; bash run-visual.sh <scratch> 1; bash run-history.sh <scratch> 1. Server ports 19941–19944, loopback CDP 19945. Cleanup and heavy lock availability verified. No production code changed.
