# Shared registry

This directory will hold the versioned factory and mod app registry consumed by Canvas and Pack Studio, plus machine-readable pack and wallpaper schemas.

The registry retains 46 factory candidates, of which 30 are the owner-selected bundled default artwork baseline. The mod registry contains seven legacy package targets and two separate Engineering and Dealer entries from the same mod. All entries remain optional. `bundledDefault` selects the default-pack artwork target, not a submission requirement. `artworkStatus` records the current design review (keep, rework, new). The 16 other factory candidates remain available in Pack Studio. Runtime mappings are unverified. The shared policy requires 99 × 99 PNGs. See [factory catalog](../Documentation/FACTORY_APPS.md) and [bundled artwork checklist](../Documentation/DEFAULT_ARTWORK.md).

Factory identifiers are stable logical identifiers, not hardcoded numeric resource IDs. Firmware-specific aliases will be based on verified drawable names and entry identities. Legacy mod identifiers are registered package names; multi-entry mods use mod ID plus launcher entry ID. The Engineering and Dealer manifest is the source of the two distinct identities. Do not publish private OEM images or firmware dumps.

The original owner-provided 60-filename inventory is preserved in [evidence](evidence/kia-launcher-1-2026-12-01.json); see [inventory notes](../Documentation/OEM_ICON_INVENTORY.md). It does not establish mappings or the number of distinct applications.
