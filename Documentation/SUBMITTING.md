# Submitting content

## Before uploading anything

Canvas Community is a public repository. Only submit artwork you created, artwork with a license permitting redistribution, or artwork for which you have appropriate permission. This applies to the icons, wallpapers, generated variants and gallery previews. A manufacturer's name, attribution, a noncommercial purpose or a license field containing a brand name is not permission. Do not upload extracted factory graphics or recolored OEM graphics without a suitable rights basis. Keep local-only OEM packs on your own device. See [artwork rights](ARTWORK_RIGHTS.md).

One valid replacement icon is sufficient. No factory or mod app is mandatory. All replacement images must be 99 × 99 PNGs.

## Submit an icon pack from Pack Studio

1. Open [Pack Studio](https://nyx-asteria.github.io/Canvas-Community/#studio). Add artwork, check the preview, enter metadata and intended compatibility. Only confirm the rights checkbox if you have the necessary permissions.
2. Click **Download PR bundle**. Extract the outer submission ZIP; do not extract the inner pack ZIP.
3. On GitHub, fork the repository if you do not have write access, and work on a new branch. Maintainers can create a branch directly in the repository.
4. Open the repository's **IconPacks** directory, select **Add file → Upload files**, and drag only the extracted **pack-id folder inside the extracted IconPacks folder** into the uploader. Do not drag the outer IconPacks folder into the repository's IconPacks directory. Alternatively, from the repository root, upload the extracted IconPacks folder.
5. Check the upload paths before committing. Exactly three pack files should appear:

```
IconPacks/<pack-id>/<pack-id>.zip
IconPacks/<pack-id>/manifest.json
IconPacks/<pack-id>/preview.png
```

   Incorrect: `IconPacks/IconPacks/<pack-id>/...`. The ID must match the folder, ZIP name and manifest. Never upload the outer submission ZIP or root PR_DESCRIPTION.md as gallery content.
6. Commit to the new branch. Open a pull request targeting Canvas Community's main branch. Paste the contents of the extracted PR_DESCRIPTION.md into the PR body, adding artwork sources, redistribution license/permission evidence and attribution as applicable. Do not claim vehicle testing you have not performed.
7. Check the **Checks** tab. The validation workflow runs regression tests, checks archive structure, manifests, previews and icon dimensions, and builds the gallery catalog. A green check verifies technical requirements, not legal permission.
8. Maintainer reviews artwork provenance and technical results. Merge only when both are satisfactory. After merge, the Pages deployment regenerates the gallery. Check the deployment and confirm the download works.

For local Git users: copy the extracted IconPacks/<pack-id> directory into the checkout's existing IconPacks directory, then stage only that directory, commit, push your branch, and open the PR.

## Wallpapers

Submit the PNG and matching manifest under Wallpapers/<wallpaper-id>/ according to [the wallpaper guide](WALLPAPERS.md), with the same provenance and review process.

## Troubleshooting

- **Invalid pack folder:** Check for an extra nested IconPacks directory or a folder ID that does not match its manifest.
- **Wrong dimensions:** Re-export the affected images as 99 × 99 PNGs in Pack Studio.
- **Manifest or preview mismatch:** Re-export the entire submission bundle rather than editing just one copy.
- **Rights unclear:** Do not open or merge a public submission until the rights question is resolved. Closing a PR alone does not guarantee removal of previously uploaded files from Git history or caches.

The runtime format is still in development; a successful gallery submission does not establish on-vehicle compatibility.
