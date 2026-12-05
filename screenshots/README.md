# Screenshots for AppImageHub / AppStream

These PNGs are **not** packed into the AppImage. AppStream only stores
their public URLs; the catalog loads them from GitHub `main`.

## Required files

Put three PNG screenshots in this folder (exact names):

| File | What to show | Used as |
|------|----------------|---------|
| `annotate.png` | Capture overlay with the annotation toolbar visible | Default catalog screenshot |
| `settings.png` | Settings window (any main tab) | Second gallery image |
| `tray.png` | Tray menu open (right-click tray icon) | Third gallery image |

## Tips

- Prefer **PNG**, landscape, readable at ~1280×720 or larger.
- No need to crop ultra-tight; show the real UI.
- After pushing to `main`, URLs become:
  - `https://raw.githubusercontent.com/prybytkow/simple-shot/main/screenshots/annotate.png`
  - `https://raw.githubusercontent.com/prybytkow/simple-shot/main/screenshots/settings.png`
  - `https://raw.githubusercontent.com/prybytkow/simple-shot/main/screenshots/tray.png`
- Then ship a new AppImage release that includes
  `build/io.github.prybytkow.SimpleShot.metainfo.xml` (already wired in `package.json`).
