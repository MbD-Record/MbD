# Native CSS palette adoption

2026-12-08. Owner approved adoption of shared native CSS with a static fallback for unsupported browsers. This is a MbD-specific compatibility decision, not a general RSS requirement. Research: [cached JS control](../cached-js-control/README.md), [cached assets](../cache-reuse/README.md), [actual-site tests](../real-site/README.md).

Replaced the inline JS palette generator with the qualified partial Fisher–Yates CSS implementation. The CSS is imported into the existing global stylesheet and compiled into a shared asset. No additional dependency, runtime script or stylesheet request. Seven unique roles selected from the original sixteen colors; named random keys preserve state across Astro swaps. Fixed existing colors when native feature gate is false. Removed obsolete JS generator. No geometry, content, typography, logo, navigation layout or deployment changes.

## Validation
- New static build check failed against the original built site (old inline generator detected), then passed after implementation. Added to npm run verify and CI.
- npm run verify passed, including existing content/type/build/branding checks. All 13 HTML files match previous output after normalizing removed palette script, changed CSS filename and generated font-fallback identifiers. All 937 release rows preserved.
- Chromium headless 156: all 13 pages produced valid distinct roles, 13 different palettes; shared card roles correct. Forced style recalculation, actual Astro navigation home -> 2026 -> back -> forward retain palette; row counts 0/79/0/79. JS-disabled 2026 page still randomized.
- With Chromium CSSRandomFunction disabled, feature gate tested false and every one of 13 pages used the expected static fallback; JS-disabled 2026 also correct. This is a controlled unsupported-feature test, not cross-engine qualification.
- No new JS errors. No additional stylesheet requests: two sheets per page before and after. Existing JS bundle unchanged (14,468 raw bytes).
- Node 24.23.0, Debian VPS, 390x844 viewport, loopback server with remote HTTPS blocked. No independent model review, visual filmstrip, or new controlled production performance benchmark in adoption turn.

## Generated asset comparison
| Route | Previous HTML gzip B | Native CSS HTML gzip B |
|---|---:|---:|
| Home |2524|2218|
| 2026 |6450|6132|
| To Do |19490|19166|
| 2024 |7726|7402|

Changed shared CSS: 12,419 -> 13,992 raw bytes, 2,850 -> 3,322 gzip (+472); other shared CSS and JS unchanged. Actual before/after builds differ in generated font fallback identifier strings, so these sizes include minor build nondeterminism. Prior controlled experiments provide the performance evidence, not a new speed claim.

## Reproduction
[evidence archive](native-palette-evidence.tar.gz), SHA-256 bf39f1e6829d71ed1b217368ab0b1425333c39c0f8dece422c01df9395c190a0, contains red/green logs, browser verification script, native and feature-disabled results. Run npm run verify in mbd.ast; serve dist on loopback port 19241. Launch Chromium headless shell with fresh profile and restricted loopback DevTools port 19242; run node verify-native-palette.mjs (Node 24). Repeat with fresh profile and --disable-blink-features=CSSRandomFunction and script argument --fallback. Browser verification is separate from default CI, which checks shared asset contract and fixed fallback tokens.

Next research direction: distinguish HTTP transfer caching, CSS parsing/compilation caching, style computation reuse, and document/state retention. Do not infer one from another. Native CSS adoption is a useful testbed, not a claim of universal performance or compatibility superiority. No publication authorized.
