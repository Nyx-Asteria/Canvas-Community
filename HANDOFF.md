## 2026-12-03: approved six-output artwork workflow (docs only)

One upload will produce six transparent 99 × 99 PNGs: Kia normal/disabled at 84 px, Hyundai Day normal/disabled at 56 px, and Hyundai Night normal/disabled at 56 px. Render directly from the original glyph and preserve aspect ratio. Only the three normal variants (`Icon.png`, `IconDay.png`, `IconNight.png`) transfer into the Canvas pack. Canvas generates runtime disabled art and any Hyundai backplate remains launcher-owned. No schema change. The new mode is planned; the existing two-/four-output workflow remains live. See [the Icon Studio development handoff](DEVELOPMENT_HANDOFF.md) for implementation and acceptance criteria.

---

## 2026-12-02 — bundled artwork baseline and multi-entry mod paths

Owner identified 30 factory artwork folders as the default-pack scope. Keep 46 factory candidates total; mark 30 bundledDefault and 16 optional extras. Seven legacy mods plus Engineering and Dealer entries from exact 1.0 manifest yield 39 default targets and 55 full candidates. Recorded design audit (11 keep, 12 rework, 16 new). Studio defaults to baseline filter; full registry/export retained. Added entry-specific Mods/<mod-id>/<launcher-entry-id>/Icon*.png alongside legacy paths and matched Python validator/test coverage. Engineering and Dealer target same package but distinct launcher IDs/activities. Canvas runtime identity lookup not verified or modified. No OEM artwork or PR merges. CI/deployment pending at commit time.

---
## 2026-12-02 — first submission lessons

Documented exact browser upload workflow: from IconPacks upload only the inner pack-id folder, not outer IconPacks; preserve inner pack ZIP and paste PR description separately. Technical checks and independent rights review are distinct. OEM artwork and variants are not accepted for public redistribution without a suitable rights basis; stock restoration should use existing OEM resources. No gallery content merged or PR history rewritten in this docs change.

---

## 2026-12-02 — unified appearance adjustment UI

Owner reported hue sliders did not apply as expected and requested them alongside other controls. Removed separated hue sliders; target Day/Night selects independent saved hue, brightness, saturation and contrast presets. Input previews actual transformed pixels across the launcher via debounce and stale-result guard, plus selected-icon preview; toggle off to see saved artwork. Single apply and bulk apply use the same presets; bulk snapshots both, preserves existing variants unless replacement selected. Draft migration retains old hue settings and artwork; universal PNG untouched. Added preset migration/clamping regression tests and verified literal UI references. Browser/CI/deployment validation pending.

---
## 2026-12-02 — independent appearance hue controls

Added separate day/night hue sliders, HSV hue rotation before contrast-aware luminance adjustment, live selected-icon preview and whole-pack generation using a snapshot of both hue settings. Defaults 0°, no changes to universal artwork, alpha or export contract. Existing IndexedDB drafts remain compatible and save hue settings; clearing draft resets both. Added hue rotation, contrast and alpha regression tests. CI/live deployment pending verification.

---

## 2026-12-01 — whole-pack variant generation and first submission workflow

Owner observed weak day/night differentiation in live builder and requested one-click pre-generation. Replaced cosmetic filter presets with contrast-aware RGBA transforms (preserve alpha; darken high-luminance day pixels, brighten low-luminance night pixels). Added actual generated pixel preview, bulk generate missing day/night variants with explicit replacement option, and Kia-only compact export (default, one resolved Icon.png per app, draft unchanged). PR bundle now reveals next-step instructions. Existing IndexedDB name and saved artwork retained. Added regression tests for luminance, alpha, bulk planning and compact export. CI/browser verification pending; no artwork submitted, no Canvas changes. Full GitHub PR creation still requires user action or an authenticated connector with actual exported files.

---

## 2026-12-01 — first website and Pack Studio implementation

Implemented static navigation, galleries with generated catalog, registry-driven picker, single-image uploads/drag-drop, transparent 99x99 normalization, day/night filters, disabled previews, local IndexedDB draft, custom mod IDs, metadata checks, ZIP and submission bundle export. Added static site build, structural PNG/ZIP submission validation and Pages workflow. Owner supplied 60 exact historical launcher filenames plus disabled folder; preserved filename-only evidence separately, no assets or assumed mappings. Current registry 46 factory + seven mod candidates; additional OEM candidates pending review. Existing ZIP import and bulk OEM mapping pending, no verified live Pages deployment, browser/device testing or stable runtime schema. GitHub Pages source must be set to Actions by owner if not already configured. No Canvas repo changes. Use latest source; CI and local browser smoke checks pending at commit time.

---

## 2026-12-01 — icon output standard

Owner requires 99 × 99 PNGs for every icon variant, factory and mod. Source images may be resized with aspect-preserving transparent padding. Added machine-readable icon policy and seven legacy RC13 mod package names; no claims of new runtime mapping. Disabled preview opacity provisional. Added dependency-free ZIP writer, appearance resolver and manifest validation primitives with Node regression tests. Next: browser UI, gallery build and Pages workflow. No Canvas runtime change.

---

## 2026-12-01 — artwork catalog and bundled defaults

Owner approved the exact 46-item Kia candidate list and one-icon minimum. Populated draft factory registry with 46 stable PascalCase directory identifiers, five categories, no required entries and no asserted runtime mappings. All variants optional per app subject to at least one valid replacement across a pack. Missing apps retain OEM/original art. Pack Studio must permit sparse packs. Built-in Kia and Hyundai styled ZIPs will be created through Pack Studio and bundled in Canvas using the same pack engine; restore factory appearance by disabling overrides. No artwork or runtime changes, no verified Hyundai registry yet. Mod registry still pending. Next: implement the builder from this registry and verify actual mappings from firmware evidence; coordinate Canvas separately.

---

# Canvas Community — development handoff

2026-12-01: Owner approved the overall content-first repository structure. Foundation established on main. Draft icon resolution: Kia universal > night > day; Hyundai day/night > universal > opposite variant. Disabled artwork generated at runtime. Partial packs preserve original icons; recommend including mod artwork. At this historical checkpoint registry placeholders were deliberately empty pending Canvas mapping and OEM evidence (factory catalog subsequently populated). Wallpaper metadata provisional. No uploaded packs or wallpapers, active Pages deployment, Pack Studio implementation or validator. No OEM material or private research imported. Code license not selected; keep per-artwork licenses separate.

Next: coordinate versioned factory and mod identifiers with Canvas, confirm image rules and schema, implement static website and generated catalog, then Pack Studio and submission validation. Update this handoff with each milestone. Do not make changes to Canvas source from this repository without coordination.
