# SilkSmith — Fix & Upgrade Plan

*Made 6 Dec 2026 (Siza & Claude). Updated 7 Dec evening: all data checked against Siza's original sheet photos.*

## Checked against the original sheets (7 Dec)
- Fixed: white golds 585/500/375 had nickel and zinc swapped; dense red 750 is Ag 83 / Cu 167 (not Cu/Ni); dense white 750 is Cu 25 / Ni 195 / Zn 30 (now adds to 1000); Bronzo A is aluminium bronze (Cu 900 / Al 100), not tin.
- Added: Silver 800 with zinc (800/150/50) and 925 with cadmium (925/50/Cd 25), the former unverified "925 repair" line.
- Confirmed as written: all coloured 750 solders, Pt/Pd solders (the column really is platinum), silver solders, costume alloys.
- Recipes whose sheet total isn't 1000 (white 750 tenera, 375/500/585 solders): unblocked by Siza (7 Dec). They calculate as written and show the REAL gold content big (344 / 472 / 562 ‰).
- New (7 Dec): Wire & Sheet tool. Weight calculator (densities 11.5 / 13.0 / 15.6 / 10.6 from Siza's Oroplata table; its round-wire rows are ~2% lighter) and the Laminage rolling table with calculated length factor.
- Still open: the dense alloys' densities (16.5-16.9) are impossible; page 41 (merged 18kt/14kt solder recipe).
*Live soon at wrabaa.github.io/silksmith-main/ (turn on Pages first).*

## The order
**Check → Fix → Finish → Design upgrade.** Same rule as RISEN: no upgrade before the base is right.

---

## 1. Data fixes (need Siza's original Italian sheets)

### 5 recipes that do not add up to 1000‰
| Category | Recipe | Adds up to |
|---|---|---|
| Gold alloys | White gold 750 (dense, 16.5 g/cm³) | 970 |
| Solders | Gold solder white 750, tenera | 960 |
| Solders | Gold solder 375‰ | 1090 |
| Solders | Gold solder 500‰ | 1060 |
| Solders | Gold solder 585‰ | 1040 |

Until then, the app **blocks** these 5 (no gram calculation, shows the real gold content they would give).

### Also to check on the photos (found 7 Dec)
- **The 3 "dense" 18k alloys**: the sheet densities (16.5–16.9) are impossible for these metals; the recipes work out to 14.1–15.7 g/cm³. The app shows a warning note.
- **Red gold 750 (dense)**: 167‰ nickel and no silver. Nickel whitens gold, so a column is probably shifted.
- **Platinum/palladium solder**: has Au, Pt, Ag but no Pd. The Pt column may really be Pd.

### 2 entries flagged in July, still not checked
- Silver alloys: the **"925 repair"** line
- Solders: the **"simple gold solders"** section (page 41). The 3 solders over 1000 above probably come from here.

**What Siza sends:** photos of those pages. Claude checks each number, fixes `alloy_data_source.json`, runs `build_data.py`, and removes the warning banners once they're verified.

---

## 2. Technical fixes (small)
1. **Icons come from the internet** (Tabler icons CDN, "@latest"): they vanish offline, and a future version could break them → keep a copy inside the app, pinned version.
2. **Status bar `black-translucent`**: the setting that left a 62 px gap at the bottom of RISEN on iPhone → switch to the opaque setting RISEN uses.
3. Offline list (`service-worker.js`): add `favicon-32.png`; bump the cache name on every release so phones get updates.

---

## 3. Design upgrade to 1000% 🔥
Goal: from a plain beige reference sheet to a **luxury workshop tool**, with the same care as RISEN, but its own identity (jewelry, gold, silk), not RISEN's gym look.

**How we do it:**
1. Claude proposes 2–3 design directions as mockups (colours, fonts, layout of Home, category page, calculator)
2. Siza picks one
3. **Claude sends Siza an image list with exact prompts** (sizes, style, what is in each picture, where it goes)
4. Siza makes the images and sends them
5. Claude builds it, page by page, and Siza tests each page on the iPhone before the next

**Pages to redesign:**
- Intro / Home: hero image, the calculator as the main button
- Category cards (6): each with its own picture
- Recipe list + recipe page: clearer parts, colour per metal
- Calculator: big numbers, made for the bench (one hand, gloves, quick reading)

**Upgrade ideas to discuss (after the design):**
- Search across all recipes
- Favourites
- Karat converter (e.g. 18k → 14k: how much to add)
- Scrap value calculator (weight × purity × today's price, entered by hand, works offline)

---

## Status
- [x] Moved from wasiza/silksmith to wrabaa/silksmith-main (6 Dec, same files)
- [ ] Turn on GitHub Pages (Siza)
- [ ] 1. Data fixes (waiting for the sheet photos)
- [x] 2. Technical fixes (7 Dec): icons embedded (offline), status bar opaque, cache v2 + updates, favicon cached, duplicate `silksmith-main/` folder removed, icons compressed
- [x] Extra (7 Dec): bad-total recipes blocked, cadmium tags + warning, "fineold" name bug fixed, metal table corrected (Hg −38.8 °C, boiling points), karat converter added
- [x] 3. Design upgrade, Home + all inner screens (7 Dec): black & gold, molten-pour background, 6 photo cards, pour icon. Siza testing on iPhone.
