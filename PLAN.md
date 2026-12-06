# SilkSmith — Fix & Upgrade Plan

*Made 6 Dec 2026 (Siza & Claude). Nothing changed yet. This is the to-do list.*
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
- [ ] 2. Technical fixes (5 min, waiting for Siza's "fix")
- [ ] 3. Design upgrade (Claude proposes directions, then image prompts)
