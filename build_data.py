import json
import re
import ar_names

def nice(key):
    # "fine_gold_g" -> "Fine gold", "powdered_charcoal_g" -> "Powdered charcoal"
    # (the old code used key.replace("_g", "") which turned "fine_gold" into "fineold")
    k = re.sub(r'_g$', '', key).replace('_', ' ').strip()
    return k[:1].upper() + k[1:]

with open('alloy_data_source.json') as f:
    src = json.load(f)

def item(name, components, ratio, unit='per_1000', note=None):
    d = {"name": name, "components": components, "ratio": ratio, "unit": unit}
    if note:
        d["note"] = note
    return d

categories = []

# --- Gold alloys ---
gold_items = []
comps6 = ["Au", "Ag", "Cu", "Zn", "Ni", "Pd"]
gk = src["gold_alloys_by_karat"]
label_map = {
    "red_max": "Red gold, max red",
    "red": "Red gold",
    "pink": "Pink gold",
    "green_max": "Green gold, max green",
    "green": "Green gold",
    "yellow_english": "Yellow gold, English",
    "yellow": "Yellow gold",
    "white": "White gold (Ni/Zn)",
    "white_palladium": "White gold (palladium)"
}
for karat, entries in gk.items():
    comps = entries["components"]
    for key, ratio in entries.items():
        if key == "components":
            continue
        name = f"{label_map.get(key, key)} — {karat}\u2030"
        gold_items.append(item(name, comps, ratio))

wg = src["white_gold_alloys"]
comps_wg = wg["components"]
for karat, ratio in wg.items():
    if karat == "components":
        continue
    gold_items.append(item(f"White gold (Ag/Cu/Ni/Zn) — {karat}\u2030", comps_wg, ratio))

og = src["other_gold_alloys"]
comps_og = og["components"]
og_labels = {"yellow_750": "Yellow gold 750 (dense)", "red_750": "Red gold 750 (dense)", "white_750": "White gold 750 (dense)"}
for key, ratio in og.items():
    if key == "components":
        continue
    density = ratio[-1]
    # Check the sheet's density with the mixing rule (1 / sum(weight share / metal density)).
    rho = {r[0]: r[3] for r in src["metal_properties"]["data"]}
    parts = [(c, w) for c, w in zip(comps_og[:-1], ratio[:-1]) if w]
    calc = sum(w for _, w in parts) / sum(w / rho[c] for c, w in parts)
    note = None
    if abs(calc - density) > 0.3:
        note = (f"Density doubtful: the sheet says {density} g/cm\u00b3, but this recipe works out to about {calc:.1f}. "
                f"No 18k alloy of these metals reaches {density}. Check the original photo.")
    it = item(f"{og_labels.get(key,key)} \u2014 sheet density {density} g/cm\u00b3", comps_og[:-1], ratio[:-1], note=note)
    it["name_ar"] = ar_names.dense_name(key, density)
    if note:
        it["note_ar"] = ar_names.dense_note(density, calc)
    gold_items.append(it)

categories.append({"id": "gold_alloys", "name": "Gold Alloys", "icon": "ti-bars", "type": "calculator", "items": gold_items})

# --- Silver alloys ---
sa = src["silver_alloys"]
comps_sa = sa["components"]
silver_items = [
    item("Silver 800", comps_sa, sa["800"]),
    item("Silver 800 (with zinc)", comps_sa, sa["800_zinc"]),
    item("Sterling silver 925", comps_sa, sa["925_standard"]),
    item("Sterling silver 925 (with cadmium)", comps_sa, sa["925_cadmium"]),
]
categories.append({"id": "silver_alloys", "name": "Silver Alloys", "icon": "ti-bars", "type": "calculator", "items": silver_items})

# --- Solders ---
solder_items = []
gs = src["gold_solders_by_color_750"]
comps_gs = gs["components"]
for family in ["green_yellow", "pink_red"]:
    for grade, ratio in gs[family].items():
        label = family.replace("_", "/")
        solder_items.append(item(f"Gold solder {label} 750, {grade}", comps_gs, ratio))

gsw = src["gold_solder_white_750"]
comps_gsw = gsw["components"]
for grade, ratio in gsw.items():
    if grade == "components":
        continue
    solder_items.append(item(f"Gold solder white 750, {grade}", comps_gsw, ratio))

pp = src["platinum_palladium_solder"]
comps_pp = pp["components"]
for grade, ratio in pp.items():
    if grade == "components":
        continue
    solder_items.append(item(f"Platinum/palladium solder, {grade}", comps_pp, ratio))

gt = src["gold_solder_by_title"]
comps_gt = gt["components"]
for karat, ratio in gt.items():
    if karat == "components":
        continue
    solder_items.append(item(f"Gold solder — {karat}\u2030", comps_gt, ratio))

ss = src["silver_solders_generic"]
comps_ss = ss["components"]
for grade, ratio in ss.items():
    if grade == "components":
        continue
    solder_items.append(item(f"Silver solder, {grade}", comps_ss, ratio))

practical = src["practical_solder_recipes_grams"]
for label, recipe in practical["silver_solders"].items():
    comps = [nice(k) for k in recipe.keys()]
    ratio = list(recipe.values())
    solder_items.append(item(f"Silver solder recipe (grams) — {label}", comps, ratio, unit="grams"))
for label, recipe in practical["gold_solders"].items():
    comps = [nice(k) for k in recipe.keys()]
    ratio = list(recipe.values())
    solder_items.append(item(f"Gold solder recipe (grams) — {label.replace('_',' ')}", comps, ratio, unit="grams"))

categories.append({"id": "solders", "name": "Solders", "icon": "ti-flame", "type": "calculator", "items": solder_items,
                    "note": practical.get("simple_gold_solders_UNVERIFIED")})

# --- Casting fluxes ---
flux_items = []
for label, recipe in practical["casting_fluxes"].items():
    comps = []
    ratio = []
    extras = []  # ingredients given as text, e.g. "Ammonium chloride: pinch" (not scaled by weight)
    for k, v in recipe.items():
        if isinstance(v, str):
            extras.append([nice(k), v])
            continue
        comps.append(nice(k))
        ratio.append(v)
    it = item(label.replace("_", " "), comps, ratio, unit="grams")
    if extras:
        it["extras"] = extras
    flux_items.append(it)

categories.append({"id": "casting_fluxes", "name": "Casting Fluxes", "icon": "ti-flask", "type": "calculator", "items": flux_items})

# --- Metal properties (reference only, no calculator) ---
mp = src["metal_properties"]
mp_items = [{"name": row[0], "melting_C": row[1], "boiling_C": row[2], "density_g_cm3": row[3]} for row in mp["data"]]
categories.append({"id": "metal_properties", "name": "Metal Properties", "icon": "ti-atom", "type": "reference", "items": mp_items})

# --- Costume alloys ---
ca = src["non_precious_costume_alloys"]
comps_ca = ca["components"]
ca_labels = {
    "oro_telmy": "Oro Telmy", "oro_cruscal": "Oro Cruscal", "argentone": "Argentone",
    "pack_fond": "Pack Fond", "alpacca": "Alpacca", "ottone_brass": "Ottone (brass)",
    "peltro_pewter": "Peltro (pewter)", "bronzo_bronze_a": "Bronzo A (aluminium bronze)", "bronzo_bronze_b": "Bronzo B (tin bronze)"
}
costume_items = []
for key, ratio in ca.items():
    if key == "components":
        continue
    costume_items.append(item(ca_labels.get(key, key), comps_ca, ratio))

categories.append({"id": "costume_alloys", "name": "Costume Alloys", "icon": "ti-stack", "type": "calculator", "items": costume_items})

# --- Recipes that don't add up to 1000: checked on the original sheet (7 Dec 2026) ---
SHEET_NOTES = {
    "Gold solder white 750, tenera":
        "Checked on the original sheet: it really says 820 / 90 / 50, which adds up to 960, not 1000. Probably a misprint on the sheet.",
    "Gold solder \u2014 375\u2030":
        "Checked on the original sheet: gold + silver + copper = 1000, and the 90 cadmium is added on top. So the finished solder is only 344\u2030 gold: a solder FOR soldering 375 gold, below 375 itself.",
    "Gold solder \u2014 500\u2030":
        "Checked on the original sheet: gold + silver + copper = 1000, and the 60 cadmium is added on top. So the finished solder is only 472\u2030 gold: a solder FOR soldering 500 gold, below 500 itself.",
    "Gold solder \u2014 585\u2030":
        "Checked on the original sheet: it really says 585 / 300 / 125 / 30 = 1040. Gold + silver + copper = 1010 here (probably a misprint), plus the cadmium on top. The finished solder is about 562\u2030 gold.",
}
for cat in categories:
    for it in cat["items"]:
        if it.get("name") in SHEET_NOTES:
            it["note"] = SHEET_NOTES[it["name"]]

# --- Arabic: every category, note and recipe name (fails loudly if one is missing) ---
for cat in categories:
    cat["name_ar"] = ar_names.CATEGORIES[cat["id"]]
    cat.pop("note", None)
    if cat["type"] == "reference":
        continue
    for it in cat["items"]:
        if "name_ar" not in it:
            it["name_ar"] = ar_names.EXACT[it["name"]]
        if it.get("note") and "note_ar" not in it:
            it["note_ar"] = ar_names.NOTES[it["note"]]

out = {
    "categories": categories,
    "karat_increase_formula": src["karat_increase_formula"]
}

with open('data.json', 'w') as f:
    json.dump(out, f, ensure_ascii=False, indent=2)

with open('data.js', 'w') as f:
    f.write("const ALLOY_DATA = ")
    json.dump(out, f, ensure_ascii=False)
    f.write(";\n")

print("categories:", [c["id"] + f" ({len(c['items'])} items)" for c in categories])
