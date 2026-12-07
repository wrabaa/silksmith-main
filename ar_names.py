# Arabic names for every category and recipe (used by build_data.py).
# Exact names first; anything not listed here is an error, so nothing is left untranslated.

CATEGORIES = {
    "gold_alloys": "سبائك الذهب",
    "silver_alloys": "سبائك الفضة",
    "solders": "اللحام",
    "casting_fluxes": "مساعدات الصهر",
    "metal_properties": "خصائص المعادن",
    "costume_alloys": "سبائك الإكسسوار",
}

CATEGORY_NOTES = {
    "silver_alloys": "الصورة غير واضحة، تبدو تقريباً 925 فضة / 50 نحاس / 25 زنك. راجع الأصل قبل الاستعمال.",
    "solders": "ترتيب الصورة غير واضح، يبدو كوصفتين مدموجتين. عيار 18: ‏1.25 غ ذهب عيار 18 + ‏1.0 غ فضة صافية، ثم منفصلة ‏2.25 غ ذهب عيار 18 + ‏0.50 غ فضة صافية + ‏0.25 غ نحاس. عيار 14: ‏2.0 غ ذهب عيار 14 + ‏0.5 غ فضة صافية. راجع الصفحة الأصلية قبل الاستعمال.",
}

EXACT = {
    "Red gold, max red — 750‰": "ذهب أحمر، أحمر قوي — 750‰",
    "Red gold — 750‰": "ذهب أحمر — 750‰",
    "Pink gold — 750‰": "ذهب زهري — 750‰",
    "Green gold, max green — 750‰": "ذهب أخضر، أخضر قوي — 750‰",
    "Green gold — 750‰": "ذهب أخضر — 750‰",
    "Yellow gold, English — 750‰": "ذهب أصفر إنجليزي — 750‰",
    "Yellow gold — 750‰": "ذهب أصفر — 750‰",
    "White gold (Ni/Zn) — 750‰": "ذهب أبيض (نيكل/زنك) — 750‰",
    "White gold (palladium) — 750‰": "ذهب أبيض (بلاديوم) — 750‰",
    "Green gold — 585‰": "ذهب أخضر — 585‰",
    "Red gold — 585‰": "ذهب أحمر — 585‰",
    "Yellow gold — 585‰": "ذهب أصفر — 585‰",
    "Green gold — 500‰": "ذهب أخضر — 500‰",
    "Red gold — 500‰": "ذهب أحمر — 500‰",
    "Yellow gold — 500‰": "ذهب أصفر — 500‰",
    "Green gold — 375‰": "ذهب أخضر — 375‰",
    "Red gold — 375‰": "ذهب أحمر — 375‰",
    "Yellow gold — 375‰": "ذهب أصفر — 375‰",
    "White gold (Ag/Cu/Ni/Zn) — 585‰": "ذهب أبيض (فضة/نحاس/نيكل/زنك) — 585‰",
    "White gold (Ag/Cu/Ni/Zn) — 500‰": "ذهب أبيض (فضة/نحاس/نيكل/زنك) — 500‰",
    "White gold (Ag/Cu/Ni/Zn) — 375‰": "ذهب أبيض (فضة/نحاس/نيكل/زنك) — 375‰",
    "Silver 800": "فضة 800",
    "Sterling silver 925": "فضة إسترليني 925",
    "Gold solder green/yellow 750, forte": "لحام ذهب أخضر/أصفر 750، قوي",
    "Gold solder green/yellow 750, media": "لحام ذهب أخضر/أصفر 750، متوسط",
    "Gold solder green/yellow 750, tenera": "لحام ذهب أخضر/أصفر 750، طري",
    "Gold solder pink/red 750, forte": "لحام ذهب زهري/أحمر 750، قوي",
    "Gold solder pink/red 750, media": "لحام ذهب زهري/أحمر 750، متوسط",
    "Gold solder pink/red 750, tenera": "لحام ذهب زهري/أحمر 750، طري",
    "Gold solder white 750, forte": "لحام ذهب أبيض 750، قوي",
    "Gold solder white 750, tenera": "لحام ذهب أبيض 750، طري",
    "Platinum/palladium solder, forte": "لحام بلاتين/بلاديوم، قوي",
    "Platinum/palladium solder, media": "لحام بلاتين/بلاديوم، متوسط",
    "Platinum/palladium solder, tenera": "لحام بلاتين/بلاديوم، طري",
    "Gold solder — 375‰": "لحام ذهب — 375‰",
    "Gold solder — 500‰": "لحام ذهب — 500‰",
    "Gold solder — 585‰": "لحام ذهب — 585‰",
    "Silver solder, forte": "لحام فضة، قوي",
    "Silver solder, media": "لحام فضة، متوسط",
    "Silver solder, tenera": "لحام فضة، طري",
    "Silver solder recipe (grams) — hard": "وصفة لحام فضة (بالغرام) — قاسي",
    "Silver solder recipe (grams) — medium": "وصفة لحام فضة (بالغرام) — متوسط",
    "Silver solder recipe (grams) — easy": "وصفة لحام فضة (بالغرام) — سهل",
    "Silver solder recipe (grams) — enamelling": "وصفة لحام فضة (بالغرام) — للمينا",
    "Gold solder recipe (grams) — 18kt 750": "وصفة لحام ذهب (بالغرام) — عيار 18 (750)",
    "Gold solder recipe (grams) — 14kt 585 hard": "وصفة لحام ذهب (بالغرام) — عيار 14 (585) قاسي",
    "Gold solder recipe (grams) — 14kt 585 medium": "وصفة لحام ذهب (بالغرام) — عيار 14 (585) متوسط",
    "Gold solder recipe (grams) — light fusing": "وصفة لحام ذهب (بالغرام) — سريع الذوبان",
    "tough gold": "للذهب القاسي",
    "bright silver ingots": "لسبائك فضة لامعة",
    "Oro Telmy": "أورو تلمي",
    "Oro Cruscal": "أورو كروسكال",
    "Argentone": "أرجنتوني",
    "Pack Fond": "باك فوند",
    "Alpacca": "ألباكا",
    "Ottone (brass)": "نحاس أصفر",
    "Peltro (pewter)": "بيوتر (قصدير)",
    "Bronzo (variant A)": "برونز (نوع أ)",
    "Bronzo (variant B)": "برونز (نوع ب)",
}

DENSE = {"yellow_750": "ذهب أصفر 750 (كثيف)", "red_750": "ذهب أحمر 750 (كثيف)", "white_750": "ذهب أبيض 750 (كثيف)"}

NOTES = {
    "Ammonium chloride: pinch": "نشادر: رشّة",
}

def dense_name(key, density):
    return f"{DENSE[key]} — كثافة الورقة {density} غ/سم³"

def dense_note(density, calc):
    return (f"الكثافة مشكوك فيها: الورقة تقول {density} غ/سم³، لكن هذه الوصفة تعطي حوالي {calc:.1f}. "
            f"لا توجد سبيكة عيار 18 من هذه المعادن تصل إلى {density}. راجع الصورة الأصلية.")
