# SilkSmith
by Wassim Rabaa

Alloy, solder, and casting flux reference with a live gram calculator, built as a PWA so it installs straight to the iPhone home screen.

## Files
- `index.html` — app shell
- `style.css` — black & gold theme (Dec 2026; all colours are CSS variables at the top)
- `img/` — molten-pour background and the 6 category photos (compressed, cached offline)
- `data.js` — all alloy/solder/flux/metal data, categorized (`ALLOY_DATA` global)
- `app.js` — routing, calculator and karat converter, no framework, no build step
- `icons.js` — the few Tabler icons the app uses, embedded as SVG so they work offline (MIT, see `icons/TABLER-LICENSE.txt`)
- `manifest.json` + `service-worker.js` — installable, works offline after first load
- `icons/` — app icon at all required sizes

## Test locally
No build step needed. From this folder:
```
python3 -m http.server 8000
```
Then open `http://localhost:8000` in a browser. (Opening `index.html` directly via double-click won't work for the service worker — a local server or real hosting is required for that part; everything else works either way since data is loaded via `<script src="data.js">`, not `fetch()`.)

**On every release, bump `CACHE_NAME` in `service-worker.js`** so installed phones get the update.

## Deploy to GitHub Pages
1. Create a new GitHub repo (e.g. `silksmith`)
2. Push all files in this folder to the repo's `main` branch, at the root
3. Repo → Settings → Pages → Source: `main` branch, `/ (root)` folder → Save
4. GitHub gives you a URL like `https://<username>.github.io/silksmith/`
5. On iPhone, open that URL in Safari → Share button → **Add to Home Screen**

That's it — the real icon shows, it opens full-screen with no browser bar, and it keeps working offline after the first load.

## Adding or fixing data later
Edit `data.js` directly (or edit `alloy_data_source.json` + rerun `build_data.py` if you want to regenerate from the original source tables). No other file needs to change.

## Safety checks built into the app
- **Recipes that don't add up to 1000‰ are blocked.** The app shows the sheet values and the real gold content they would give, but no gram calculation, until the recipe is checked. Currently 5 recipes (see PLAN.md).
- **Recipes with cadmium** carry a `Cd` tag and a fume warning.

## Metal properties
Checked 7 Dec 2026 against ASM International (melting/boiling points) and CRC-based density tables. The book had mercury melting at +38.9 °C (it is −38.8 °C) and several old boiling points.

## Flagged for verification
Two entries were unclear on the original source photos — flagged in-app as a banner on their category screen:
- Silver alloys: the "925 repair" line
- Solders: the "simple gold solders" section (page 41)
