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
