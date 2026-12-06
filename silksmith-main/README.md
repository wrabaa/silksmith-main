# SilkSmith
by Wassim Rabaa

Alloy, solder, and casting flux reference with a live gram calculator, built as a PWA so it installs straight to the iPhone home screen.

## Files
- `index.html` — app shell
- `style.css` — beige/champagne theme (all colors are CSS variables at the top — easy to reskin later)
- `data.js` — all alloy/solder/flux/metal data, categorized (`ALLOY_DATA` global)
- `app.js` — routing + calculator logic, no framework, no build step
- `manifest.json` + `service-worker.js` — installable, works offline after first load
- `icons/` — app icon at all required sizes

## Test locally
No build step needed. From this folder:
```
python3 -m http.server 8000
```
Then open `http://localhost:8000` in a browser. (Opening `index.html` directly via double-click won't work for the service worker — a local server or real hosting is required for that part; everything else works either way since data is loaded via `<script src="data.js">`, not `fetch()`.)

## Deploy to GitHub Pages
1. Create a new GitHub repo (e.g. `silksmith`)
2. Push all files in this folder to the repo's `main` branch, at the root
3. Repo → Settings → Pages → Source: `main` branch, `/ (root)` folder → Save
4. GitHub gives you a URL like `https://<username>.github.io/silksmith/`
5. On iPhone, open that URL in Safari → Share button → **Add to Home Screen**

That's it — the real icon shows, it opens full-screen with no browser bar, and it keeps working offline after the first load.

## Adding or fixing data later
Edit `data.js` directly (or edit `alloy_data_source.json` + rerun `build_data.py` if you want to regenerate from the original source tables). No other file needs to change.

## Flagged for verification
Two entries were unclear on the original source photos — flagged in-app as a banner on their category screen:
- Silver alloys: the "925 repair" line
- Solders: the "simple gold solders" section (page 41)
