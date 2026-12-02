# Development handoff — Icon Studio
Branch: icon-studio. Base: main at 3edd4eec07e274f6d8c9d0be8249185c94406657.
## Checkpoint 1
Added standalone pixel engine and Node regression cases. No existing Pack Studio behavior or pack schema changed. Tests authored; execution pending.
## Agreed scope
Dedicated Icon Studio tab; PNG/SVG input, alpha trim, aspect-preserving 84px default glyph, transparent 99px tile. Original/Kia/Hyundai quick styles; rotation available whenever gradient active. Advanced only for Original. Two or four standalone PNGs (upstream names verified). Batch ZIP and Add to Pack Studio with explicit app assignment and replacement confirmation; preserve draft. Pack Studio accepts Icon.png, IconDay.png, IconNight.png only; disabled files never transferred.
## Evidence and provisional choices
Upstream Open-HMG/HMG-API tools/mkicon.sh blob 7a3bb42921456a45da1fe15f1490fb6cb6dbf933: normal four corners #23e4c5 #32b6ba #758cd7 #8763cc, bilinear interpolation. Copy only normal gradient; no upstream geometry or disabled policy. Kia colors are provisional screenshot estimates; exact firmware samples unavailable at this checkpoint. Disabled color/opacity and night brightness are provisional shared policies, not OEM claims.
## Next
Run node tests/icon-core.test.mjs; implement browser image decode/normalization, controls, previews, ZIP and transfer; add navigation route and UI; test existing draft persistence and pack export. Verify OEM palette against original assets before declaring fidelity. No runtime Canvas changes.

## Checkpoint 2: browser workflow
- Icon Studio has its own `#icon-studio` route. Local PNG/SVG input is decoded as an image, alpha-trimmed, and fitted to a transparent 99 × 99 tile. The default glyph is 84 px; geometry and custom color/opacity are Original-only. Rotation works for all gradients.
- Standalone downloads use the four upstream-style lowercase filenames from the pixel engine; two-image mode exports normal/disabled only. Pack Studio transfer targets an explicit registry or custom app, asks before overwriting, and writes only pack-supported filenames. Four-image mode shares the normal PNG for universal/day and adds the night PNG. Other variants and pack metadata are preserved; the existing IndexedDB draft schema is unchanged.
- The validation workflow now runs both JS suites and checks the new browser module's syntax. No pack format, runtime or deployed main-branch changes. Style values are still presets, not an OEM color-match claim.
- Verification: 12 JavaScript and 9 Python tests passed; site build passed. Chromium smoke-tested PNG/SVG input, style rotation, two-/four-output transfers, cancellation and confirmed replacement, IndexedDB reload, standalone and pack downloads, and a 390 px viewport. Inspected both ZIPs for filenames and 99 × 99 artwork.
