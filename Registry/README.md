# Shared registry

This directory will hold the versioned factory and mod app registry consumed by Canvas and Pack Studio, plus machine-readable pack and wallpaper schemas.

The JSON files are deliberately marked draft. The factory registry contains the 46 owner-approved initial Kia artwork candidates; inclusion does not certify a distinct launcher tile or implemented replacement. All entries are optional and all runtime mappings remain unverified. The mod registry initially lists the seven package names already present in legacy Canvas RC13; these are artwork targets, not proof of support in the rewrite. Additional registered package names may be supplied by creators. The shared icon policy specifies 99 × 99 PNG output. Hyundai-specific coverage will be established separately. See the [artwork catalog](../Documentation/FACTORY_APPS.md).

Factory identifiers are stable logical identifiers, not hardcoded numeric resource IDs. Firmware-specific aliases will be based on verified drawable names and entry identities. Mod identifiers are registered package names. Do not publish private OEM images or firmware dumps.

The original owner-provided 60-filename inventory is preserved in [evidence](evidence/kia-launcher-1-2026-12-01.json); see [inventory notes](../Documentation/OEM_ICON_INVENTORY.md). It does not establish mappings or the number of distinct applications.
