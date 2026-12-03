# Development handoff — Icon Studio
Original development branch: `icon-studio`. The browser workflow shipped to `main` on December 2, 2026.

## 2026-12-03: one source, six outputs (approved next milestone)

Add a combined **Kia + Hyundai** authoring flow to Icon Studio / Pack Studio. Decode and alpha-trim one PNG/SVG upload, then independently render each appearance from the original source. Center the glyph and preserve its aspect ratio; the stated glyph sizes are maximum bounds, not a stretch-to-square rule. All six outputs are transparent 99 × 99 PNGs.

| Appearance | Glyph bounds | Preview / standalone outputs | Pack ZIP slot |
| --- | --- | --- | --- |
| Kia | 84 × 84 max | Normal + disabled | `Icon.png` |
| Hyundai Day | 56 × 56 max | Normal + disabled | `IconDay.png` |
| Hyundai Night | 56 × 56 max | Normal + disabled | `IconNight.png` |

The combined mode should preview and allow downloading all six. **Add to Pack Studio** transfers only the three normal variants to the explicitly selected app, asks before overwriting, and preserves unrelated slots and draft metadata. Disabled images are for previews/standalone downloads only; Canvas generates disabled launcher artwork at runtime. No pack schema or validator change, no migration or retroactive resizing of existing drafts, and no change to existing single-style exports is required for this milestone.

Keep Hyundai PNGs transparent: any backplate shown in a preview must be a separate preview layer, not part of the downloaded PNG. Real head-unit fit with or without a launcher backplate is still unverified; 56 px is the agreed starting target, not a claim about OEM sizing.

Acceptance: one non-square transparent input produces six 99 × 99 files, with centered 84 px and 56 px max glyph extents and preserved aspect ratio. Verify separate day/night previews, all six standalone downloads, cancellation and confirmed transfer, and a pack ZIP containing only the existing three normal variants for the selected app.

The existing two-/four-output browser flow below is already shipped on `main`. The combined six-output mode is **not yet implemented**.

## Historical checkpoints

## Checkpoint 1
Added standalone pixel engine and Node regression cases. No existing Pack Studio behavior or pack schema changed. Tests authored; execution pending.
### Original scope (shipped)
Dedicated Icon Studio tab; PNG/SVG input, alpha trim, aspect-preserving 84px default glyph, transparent 99px tile. Original/Kia/Hyundai quick styles; rotation available whenever gradient active. Advanced only for Original. Two or four standalone PNGs (upstream names verified). Batch ZIP and Add to Pack Studio with explicit app assignment and replacement confirmation; preserve draft. Pack Studio accepts Icon.png, IconDay.png, IconNight.png only; disabled files never transferred.
## Evidence and provisional choices
Upstream Open-HMG/HMG-API tools/mkicon.sh blob 7a3bb42921456a45da1fe15f1490fb6cb6dbf933: normal four corners #23e4c5 #32b6ba #758cd7 #8763cc, bilinear interpolation. Copy only normal gradient; no upstream geometry or disabled policy. Kia colors are provisional screenshot estimates; exact firmware samples unavailable at this checkpoint. Disabled color/opacity and night brightness are provisional shared policies, not OEM claims.
### Original next steps (historical)
Run node tests/icon-core.test.mjs; implement browser image decode/normalization, controls, previews, ZIP and transfer; add navigation route and UI; test existing draft persistence and pack export. Verify OEM palette against original assets before declaring fidelity. No runtime Canvas changes.

## Checkpoint 2: browser workflow
- Icon Studio has its own `#icon-studio` route. Local PNG/SVG input is decoded as an image, alpha-trimmed, and fitted to a transparent 99 × 99 tile. The default glyph is 84 px; geometry and custom color/opacity are Original-only. Rotation works for all gradients.
- Standalone downloads use the four upstream-style lowercase filenames from the pixel engine; two-image mode exports normal/disabled only. Pack Studio transfer targets an explicit registry or custom app, asks before overwriting, and writes only pack-supported filenames. Four-image mode shares the normal PNG for universal/day and adds the night PNG. Other variants and pack metadata are preserved; the existing IndexedDB draft schema is unchanged.
- The validation workflow now runs both JS suites and checks the new browser module's syntax. No pack format or Canvas runtime changes. Style values are still presets, not an OEM color-match claim.
- Verification: 12 JavaScript and 9 Python tests passed; site build passed. Chromium smoke-tested PNG/SVG input, style rotation, two-/four-output transfers, cancellation and confirmed replacement, IndexedDB reload, standalone and pack downloads, and a 390 px viewport. Inspected both ZIPs for filenames and 99 × 99 artwork.
