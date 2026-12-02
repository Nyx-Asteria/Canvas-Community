# Pack Studio

Initial implementation: 46 factory candidates and seven legacy mod targets from the shared registry, additional mod package identifiers, per-app universal/day/night upload or drag and drop, aspect-preserving 99 × 99 PNG normalization, day/night filters, disabled previews, local draft saving, metadata checks, pack ZIP, PR bundle and PR description export. One icon is sufficient. No upload to a server occurs.

Existing ZIP import, bulk filename mapping and final device-specific mapping/disabled styling are not implemented. Browser tests and actual Canvas installation validation pending. Built-in packs use the same exported pack ZIP.

Whole-pack generation creates missing day/night variants in one click; optional explicit replacement can regenerate earlier variants. Contrast-aware RGBA conversion preserves alpha and uses different luminance targets for light and dark backgrounds. Kia-only compact export defaults to one resolved Icon.png per app without deleting the draft variants. The PR bundle contains the three gallery files plus a separate PR description. Existing draft storage remains unchanged.

Independent day and night hue controls (-180° to +180°, default 0°) apply to both single-icon previews/generation and whole-pack generation. Hue preferences are saved in the existing local draft; source/universal artwork is unchanged.

Appearance controls are grouped in the editor: choose Day or Night to edit independent hue, brightness, saturation and contrast presets. Sliders trigger an actual pixel-rendered proposed launcher preview; the preview switch shows saved icons again. Apply to selected icon or generate the entire pack with both presets. Existing day/night images are overwritten only on explicit request. Older saved hue-only drafts are migrated.

Default library view now shows 39 bundled artwork targets (30 factory and nine mod entries); All applications retains the complete 55-entry registry, Extra factory candidates exposes the other sixteen, and coverage reports the baseline separately. Filtering never discards or excludes artwork from export. Engineering and Dealer have distinct entry-specific archive paths. Legacy package paths and drafts are preserved. Runtime integration remains pending.
