# Canvas Community

**Make your dashboard yours.**

The community home for [Canvas](https://github.com/Nyx-Asteria/Canvas): discover, create, preview and share icon packs and wallpapers for Hyundai and Kia infotainment systems.

> Development preview: the website and first Pack Studio implementation are in source. The format is still a draft; no verified live deployment or runtime compatibility yet.

## Try Pack Studio

After GitHub Pages is enabled for GitHub Actions, the intended URL is https://nyx-asteria.github.io/Canvas-Community/. To run locally, use `python tools/build_site.py` followed by `python -m http.server 8000 --directory _site`, then open http://localhost:8000/#studio. The output directory must be absent before rebuilding.

## Try Icon Studio

On the `icon-studio` branch, open `#icon-studio` in the local site. Choose a transparent PNG or SVG, pick Original, Kia-inspired or Hyundai-inspired styling, then download individual 99 × 99 PNGs or a ZIP. Original keeps the source colors by default; open Advanced to recolor or resize the glyph. Rotation is available for all gradient styles.

**Add to Pack Studio** asks you which application to update and confirms before replacing existing artwork. Two-PNG mode adds a universal icon; four-PNG mode adds universal, day and night icons. Disabled PNGs are standalone downloads only, because Canvas generates disabled artwork at runtime.

## Explore the project

| Directory | Purpose |
| --- | --- |
| [IconPacks](IconPacks/) | Downloadable icon pack ZIPs, manifests and previews |
| [Wallpapers](Wallpapers/) | Wallpaper images and metadata |
| [Registry](Registry/) | Versioned application identifiers and draft schemas |
| [Website](Website/) | Static community website and browser-based Pack Studio |
| [Documentation](Documentation/) | Format and submission guides |

## Our direction

- Every replacement icon is a 99 × 99 PNG. One universal icon per app is enough; day and night alternatives are optional.
- Canvas generates disabled artwork at runtime.
- A pack can replace as little as one icon or every supported icon; omitted apps retain their original artwork.
- We recommend customizing mod icons alongside factory apps for a consistent launcher.
- The [bundled artwork baseline](Documentation/DEFAULT_ARTWORK.md) targets 30 factory and nine mod entries. The [full factory catalog](Documentation/FACTORY_APPS.md) retains 46 optional candidates.
- Built-in Kia and Hyundai styled packs will be exported by Pack Studio and bundled in Canvas as ordinary ZIPs.
- Pack Studio will offer graphical uploads, launcher previews, appearance variant generation, validation and ZIP/PR export.
- Community submissions will use GitHub pull requests and automated validation. No backend or account system is required.

## Development stages

1. Repository foundation and shared specification.
2. Static GitHub Pages website, galleries and generated catalog.
3. Pack Studio: uploads, existing pack imports and previews.
4. Appearance generation, sizing and validation.
5. ZIP export, PR templates and automated submission checks.
6. Optional in-car catalog integration after compatibility and safety validation.

Read the [step-by-step submission guide](Documentation/SUBMITTING.md) and [artwork rights policy](Documentation/ARTWORK_RIGHTS.md) before uploading anything. Only publish artwork that you have permission to redistribute. Private firmware captures, OEM resource dumps, signing material and vehicle logs do not belong here.

Canvas runtime and community website are separate projects. Changes to the draft format must be coordinated with Canvas before a stable schema is declared.
