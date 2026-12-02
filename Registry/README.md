# Shared registry

This directory will hold the versioned factory and mod app registry consumed by Canvas and Pack Studio, plus machine-readable pack and wallpaper schemas.

The JSON files are deliberately marked draft. An empty application list does not mean that Canvas currently supports no apps; it means the new registry has not been populated or verified.

Factory identifiers are stable logical identifiers, not hardcoded numeric resource IDs. Firmware-specific aliases will be based on verified drawable names and entry identities. Mod identifiers are registered package names. Do not publish private OEM images or firmware dumps.
