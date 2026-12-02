# Canvas Community website

Initial static implementation: Home, Icon Packs, Wallpapers, Pack Studio and Developers. Run from repository root:

```
python tools/build_site.py
python -m http.server 8000 --directory _site
```

Open http://localhost:8000/#studio. Delete or choose a new output directory before rebuilding. The build copies the shared registry, documentation and approved gallery files into the static site and generates catalog.json. GitHub Pages must be configured to use GitHub Actions in repository Settings > Pages. No server-side backend.

The site uses local browser image processing, IndexedDB drafts and a dependency-free ZIP writer. Gallery content is currently empty. Preview layout and disabled opacity are illustrative. Browser integration and deployment need verification.
