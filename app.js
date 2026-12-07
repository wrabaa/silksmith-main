(function () {
  var app = document.getElementById('app');

  function esc(str) {
    var d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function findCategory(id) {
    return ALLOY_DATA.categories.find(function (c) { return c.id === id; });
  }

  function round(n) {
    if (Math.abs(n) < 0.005) return '0';
    return (Math.round(n * 100) / 100).toString();
  }

  // Icons are embedded SVGs (icons.js) so they also show offline.
  function iconClass(name, alt) {
    var ic = (typeof SS_ICONS !== 'undefined') && SS_ICONS[name];
    if (!ic) return '';
    var attrs = ic.filled
      ? 'fill="currentColor"'
      : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    return '<svg class="ti' + (alt ? ' alt' : '') + '" viewBox="0 0 24 24" ' + attrs + ' aria-hidden="true">' + ic.body + '</svg>';
  }

  // ---------- Arabic names for metals and materials ----------
  var AR = {
    'Au': 'ذهب', 'Ag': 'فضة', 'Cu': 'نحاس', 'Pt': 'بلاتين', 'Ir': 'إيريديوم', 'Rh': 'روديوم',
    'Ru': 'روثينيوم', 'Pd': 'بلاديوم', 'Al': 'ألمنيوم', 'Fe': 'حديد', 'Hg': 'زئبق', 'Ni': 'نيكل',
    'Pb': 'رصاص', 'Sn': 'قصدير', 'Cd': 'كادميوم', 'Zn': 'زنك',
    'Fine gold': 'ذهب', 'Fine silver': 'فضة', 'Copper': 'نحاس', 'Cadmium': 'كادميوم', 'Zinc': 'زنك',
    'Brass': 'نحاس أصفر', 'Powdered charcoal': 'فحم', 'Ammonium chloride': 'نشادر'
  };
  function ar(name) {
    var a = AR[name];
    return a ? '<span class="ar" lang="ar" dir="rtl">' + a + '</span>' : '';
  }
  // A second line in Arabic under any English text
  // Keep numbers like 750‰ in the right order inside right-to-left Arabic text
  function isoNums(html) {
    return html.replace(/[0-9][0-9.,]*(\s?‰)?/g, function (m) { return '\u2066' + m + '\u2069'; });
  }
  function arLine(text) {
    return text ? '<span class="ar-line" lang="ar" dir="rtl">' + isoNums(esc(text)) + '</span>' : '';
  }
  function compLabel(name) {
    return '<span class="comp-name"><span class="sym">' + esc(name) + '</span>' + ar(name) + '</span>';
  }

  // ---------- Safety checks on a recipe ----------

  function recipeSum(it) {
    return it.ratio.reduce(function (a, b) { return a + b; }, 0);
  }

  // A "per 1000" recipe must add up to exactly 1000‰. If it doesn't, scaling it to a weight
  // silently changes its gold/silver content (e.g. a 375 solder adding to 1090 gives only 344‰ gold).
  function badTotal(it) {
    return it.unit === 'per_1000' && recipeSum(it) !== 1000;
  }

  function hasCadmium(it) {
    return it.components.some(function (c, i) {
      return /^(cd|cadmium)$/i.test(c) && it.ratio[i] > 0;
    });
  }

  var CD_WARNING = 'Contains cadmium. Cadmium fumes are toxic: melt and solder only with strong extraction, never breathe the fumes. ' +
    'Cadmium is restricted in jewellery in the EU. Use a cadmium-free solder when you can.';

  var CD_WARNING_AR = 'تحتوي على كادميوم. أبخرة الكادميوم سامة: اصهر والحم فقط مع شفّاط قوي، ولا تتنفس الأبخرة أبداً. ' +
    'الكادميوم ممنوع في المجوهرات في الاتحاد الأوروبي. استعمل لحاماً بدون كادميوم قدر الإمكان.';

  function badTotalWarningAr(it) {
    var sum = recipeSum(it);
    var t = 'مجموع هذه الوصفة ' + sum + '‰ وليس 1000‰. ';
    var i = it.components.indexOf('Au');
    if (i >= 0 && it.ratio[i] > 0) {
      var real = Math.round(1000 * it.ratio[i] / sum);
      t += 'لو خُلطت كما هي تعطي ' + real + '‰ ذهب وليس ' + it.ratio[i] + '‰. ';
    }
    return t + 'الغرامات أدناه مخلوطة تماماً كما في الورقة.';
  }

  function realGold(it) {
    var i = it.components.indexOf('Au');
    return (i >= 0 && it.ratio[i] > 0) ? Math.round(1000 * it.ratio[i] / recipeSum(it)) : null;
  }

  function badTotalWarning(it) {
    var sum = recipeSum(it);
    var html = 'This recipe adds up to ' + sum + '‰, not 1000‰. ';
    var i = it.components.indexOf('Au');
    if (i >= 0 && it.ratio[i] > 0) {
      var real = Math.round(1000 * it.ratio[i] / sum);
      html += 'Mixed as written it would give ' + real + '‰ gold, not ' + it.ratio[i] + '‰. ';
    }
    return html + 'The grams below are mixed exactly as written on the sheet.';
  }

  // ---------- Screens ----------

  function renderHome() {
    var html = '';
    html += '<div class="header">';
    html += '<img src="icons/icon-192.png" alt="">';
    html += '<div class="titles"><span class="app-name"><b>Silk</b>Smith</span><span class="app-by">by Wassim Rabaa</span></div>';
    html += '</div>';

    html += '<button class="hero photo" onclick="location.hash=\'#/pickcalc\'">';
    html += '<span class="card-photo" style="background-image:url(img/tool_calc.jpg)"></span>';
    html += '<span class="hero-icon">' + iconClass('ti-calculator') + '</span>';
    html += '<span class="hero-text"><span class="hero-title">Alloy Calculator</span><span class="hero-sub"><span lang="ar" dir="rtl">حاسبة السبائك · كميات دقيقة بالغرام</span></span></span>';
    html += '<span class="hero-arrow">' + iconClass('ti-chevron-right') + '</span>';
    html += '</button>';

    html += '<div class="tool-row">';
    html += '<button class="tool photo" onclick="location.hash=\'#/karat\'">';
    html += '<span class="card-photo" style="background-image:url(img/tool_karat.jpg)"></span>';
    html += '<span class="tool-icon">' + iconClass('ti-scale') + '</span>';
    html += '<span class="tool-text"><span class="tool-title">Karat converter</span><span class="tool-sub" lang="ar" dir="rtl">محوّل العيار</span></span>';
    html += '</button>';
    html += '<button class="tool photo" onclick="location.hash=\'#/wire\'">';
    html += '<span class="card-photo" style="background-image:url(img/tool_wire.jpg)"></span>';
    html += '<span class="tool-icon">' + iconClass('ti-ruler') + '</span>';
    html += '<span class="tool-text"><span class="tool-title">Wire &amp; Sheet</span><span class="tool-sub" lang="ar" dir="rtl">وزن الأسلاك والصفائح</span></span>';
    html += '</button>';
    html += '</div>';

    html += '<div class="section-label big">Reference <span class="ar-inline" lang="ar" dir="rtl">المراجع</span></div>';
    html += '<div class="grid">';
    ALLOY_DATA.categories.forEach(function (cat, i) {
      var alt = i % 2 === 1;
      html += '<button class="card-btn" onclick="location.hash=\'#/category/' + cat.id + '\'">';
      html += '<span class="card-photo" style="background-image:url(img/' + cat.id + '.jpg)"></span>';
      html += '<span class="card-icon' + (alt ? ' alt' : '') + '">' + iconClass(cat.icon) + '</span>';
      html += '<span class="card-label">' + esc(cat.name) + arLine(cat.name_ar) + '</span>';
      html += '</button>';
    });
    html += '</div>';

    app.innerHTML = html;
  }

  function renderBackRow(title, backHash, titleAr) {
    return '<div class="back-row"><button class="back-btn" aria-label="Back" onclick="location.hash=\'' + backHash + '\'">' +
      iconClass('ti-arrow-left') + '</button><span class="screen-title-wrap"><span class="screen-title">' + esc(title) + '</span>' + arLine(titleAr) + '</span></div>';
  }

  function renderCategory(id) {
    var cat = findCategory(id);
    if (!cat) { renderHome(); return; }

    var html = renderBackRow(cat.name, '#/', cat.name_ar);


    if (cat.type === 'reference') {
      html += '<table class="ref-table"><tr><th>Metal<i>معدن</i></th><th class="ar-col">عربي</th><th>Melt °C<i>انصهار</i></th><th>Boil °C<i>غليان</i></th><th>g/cm³<i>كثافة</i></th></tr>';
      cat.items.forEach(function (row) {
        html += '<tr><td>' + esc(row.name) + '</td><td class="ar-col" lang="ar" dir="rtl">' + (AR[row.name] || '') + '</td><td>' + row.melting_C + '</td><td>' + row.boiling_C + '</td><td>' + row.density_g_cm3 + '</td></tr>';
      });
      html += '</table>';
    } else {
      var anyCd = cat.items.some(hasCadmium);
      var anyOff = cat.items.some(badTotal);
      if (false) html += '<div class="legend">' +
        (anyCd ? '<span class="tag cd">Cd</span> contains cadmium · فيه كادميوم &nbsp; ' : '') +
        (anyOff ? '<span class="tag real">344‰ Au</span> real gold content · الذهب الفعلي' : '') + '</div>';
      html += '<div class="list">';
      cat.items.forEach(function (it, idx) {
        var tags = '';
        if (badTotal(it)) tags += '<span class="tag real">' + (realGold(it) ? realGold(it) + '‰ Au' : 'Σ ' + recipeSum(it)) + '</span>';
        if (hasCadmium(it)) tags += '<span class="tag cd">Cd</span>';
        html += '<button class="list-row" onclick="location.hash=\'#/item/' + cat.id + '/' + idx + '\'">' +
          '<span class="row-name">' + esc(it.name) + arLine(it.name_ar) + '</span><span class="row-end">' + tags + '<span class="row-arrow">' + iconClass('ti-chevron-right') + '</span></span></button>';
      });
      html += '</div>';
    }

    app.innerHTML = html;
  }

  function renderItem(catId, idx) {
    var cat = findCategory(catId);
    if (!cat) { renderHome(); return; }
    var it = cat.items[idx];
    if (!it) { renderCategory(catId); return; }

    var html = renderBackRow(cat.name, '#/category/' + catId, cat.name_ar);
    html += '<div class="item-title">' + esc(it.name) + arLine(it.name_ar) + '</div>';


    if (badTotal(it)) {
      // Checked on Siza's original sheet: the sheet itself does not add up to 1000.
      // Show the REAL gold content big, then calculate exactly as written.
      var rg = realGold(it);
      if (rg) {
        html += '<div class="real-box"><span class="real-label">Real gold in this solder<span class="ar" lang="ar" dir="rtl">الذهب الفعلي في هذا اللحام</span></span>' +
          '<span class="real-value">' + rg + '‰</span></div>';
      }

      html += '<div class="section-label">As written on the sheet (‰) · كما في الورقة</div><div class="results sheet-vals">';
      it.components.forEach(function (c, i) {
        html += '<div class="result-row">' + compLabel(c) + '<span class="comp-amount">' + it.ratio[i] + '</span></div>';
      });
      html += '<div class="result-row total"><span class="comp-name"><span class="sym">Total</span><span class="ar" lang="ar" dir="rtl">المجموع</span></span><span class="comp-amount">' + recipeSum(it) + '</span></div></div>';
      html += '<div class="section-label">In grams · بالغرام</div>';
    }

    html += '<label class="field-label" for="wt">Target weight (g) · <span lang="ar" dir="rtl">الوزن المطلوب (غ)</span></label>';
    html += '<input type="number" id="wt" value="10" min="0" step="0.1" inputmode="decimal">';
    html += '<div class="results" id="results"></div>';

    app.innerHTML = html;

    function compute() {
      var wt = parseFloat(document.getElementById('wt').value) || 0;
      var sum = recipeSum(it);
      var box = document.getElementById('results');
      var rows = '';
      it.components.forEach(function (c, i) {
        var r = it.ratio[i];
        if (!r) return;
        var grams = sum > 0 ? (r / sum) * wt : 0;
        rows += '<div class="result-row">' + compLabel(c) + '<span class="comp-amount">' + round(grams) + ' g</span></div>';
      });
      (it.extras || []).forEach(function (x) {
        var amt = x[1] === 'pinch' ? 'a pinch · رشّة' : esc(x[1]);
        rows += '<div class="result-row">' + compLabel(x[0]) + '<span class="comp-amount extra">' + amt + '</span></div>';
      });
      box.innerHTML = rows || '<div class="empty">No components to show · لا مكونات</div>';
    }

    document.getElementById('wt').addEventListener('input', compute);
    compute();
  }

  function renderPickCalc() {
    var html = renderBackRow('Calculator', '#/', 'حاسبة السبائك');
    html += '<div class="section-label">Choose a category · اختر فئة</div>';
    html += '<div class="list">';
    ALLOY_DATA.categories.filter(function (c) { return c.type === 'calculator'; }).forEach(function (cat) {
      html += '<button class="list-row" onclick="location.hash=\'#/category/' + cat.id + '\'">' +
        '<span class="row-name">' + esc(cat.name) + arLine(cat.name_ar) + '</span><span class="row-arrow">' + iconClass('ti-chevron-right') + '</span></button>';
    });
    html += '</div>';
    app.innerHTML = html;
  }

  // ---------- Karat converter ----------
  // Raise:  fine gold to add = weight x (target - current) / (1000 - target)   (formula from the source sheet)
  // Lower:  alloy to add     = weight x (current - target) / target            (alloy = no gold)

  var KARATS = [
    { v: 375, k: '9k', ar: 'عيار 9' }, { v: 500, k: '12k', ar: 'عيار 12' }, { v: 585, k: '14k', ar: 'عيار 14' }, { v: 750, k: '18k', ar: 'عيار 18' },
    { v: 833, k: '20k', ar: 'عيار 20' }, { v: 875, k: '21k', ar: 'عيار 21' }, { v: 916, k: '22k', ar: 'عيار 22' }, { v: 999, k: '24k (fine)', ar: 'عيار 24 صافي' }
  ];

  function karatOptions(selected, allowFine) {
    return KARATS.filter(function (o) { return allowFine || o.v !== 999; }).map(function (o) {
      return '<option value="' + o.v + '"' + (o.v === selected ? ' selected' : '') + '>' + o.v + '‰ · ' + o.k + ' · ' + o.ar + '</option>';
    }).join('');
  }

  function renderKarat() {
    var html = renderBackRow('Karat converter', '#/', 'محوّل العيار');
    html += '<label class="field-label" for="kw">Weight of the gold you have (g) · <span lang="ar" dir="rtl">وزن الذهب الذي معك (غ)</span></label>';
    html += '<input type="number" id="kw" value="10" min="0" step="0.1" inputmode="decimal">';
    html += '<label class="field-label" for="kfrom">Its karat now · <span lang="ar" dir="rtl">عياره الآن</span></label>';
    html += '<select id="kfrom">' + karatOptions(585, true) + '</select>';
    html += '<label class="field-label" for="kto">Karat you want · <span lang="ar" dir="rtl">العيار المطلوب</span></label>';
    html += '<select id="kto">' + karatOptions(750, false) + '</select>';
    html += '<div class="results" id="kres"></div>';
    html += '<div class="hint">Raising assumes you add fine gold (999.9). Lowering means adding alloy with no gold: ' +
      'use the master alloy for the colour you want (silver and copper for yellow, more copper for red).' +
      arLine('الرفع يفترض إضافة ذهب صافي (999.9). الخفض يعني إضافة سبيكة بدون ذهب: استعمل السبيكة الأم للون الذي تريده (فضة ونحاس للأصفر، نحاس أكثر للأحمر).') + '</div>';
    app.innerHTML = html;

    function compute() {
      var w = parseFloat(document.getElementById('kw').value) || 0;
      var from = parseInt(document.getElementById('kfrom').value, 10);
      var to = parseInt(document.getElementById('kto').value, 10);
      var box = document.getElementById('kres');
      if (from === 999) from = 1000; // fine gold counts as 1000
      if (w <= 0) { box.innerHTML = '<div class="empty">Enter a weight · أدخل الوزن</div>'; return; }
      if (to === from) { box.innerHTML = '<div class="empty">Already at that karat. Nothing to add. · العيار نفسه، لا شيء يُضاف</div>'; return; }
      var rows = '';
      if (to > from) {
        var gold = w * (to - from) / (1000 - to);
        rows += '<div class="result-row big"><span class="comp-name"><span class="sym">Add fine gold</span><span class="ar" lang="ar" dir="rtl">أضف ذهب صافي</span></span><span class="comp-amount">' + round(gold) + ' g</span></div>';
        rows += '<div class="result-row"><span class="comp-name"><span class="sym">New total weight</span><span class="ar" lang="ar" dir="rtl">الوزن الجديد</span></span><span class="comp-amount">' + round(w + gold) + ' g</span></div>';
      } else {
        var alloy = w * (from - to) / to;
        rows += '<div class="result-row big"><span class="comp-name"><span class="sym">Add alloy (no gold)</span><span class="ar" lang="ar" dir="rtl">أضف سبيكة بدون ذهب</span></span><span class="comp-amount">' + round(alloy) + ' g</span></div>';
        rows += '<div class="result-row"><span class="comp-name"><span class="sym">New total weight</span><span class="ar" lang="ar" dir="rtl">الوزن الجديد</span></span><span class="comp-amount">' + round(w + alloy) + ' g</span></div>';
      }
      var pure = w * from / 1000;
      rows += '<div class="result-row"><span class="comp-name"><span class="sym">Pure gold in it</span><span class="ar" lang="ar" dir="rtl">الذهب الصافي فيه</span></span><span class="comp-amount">' + round(pure) + ' g</span></div>';
      box.innerHTML = rows;
    }

    ['kw', 'kfrom', 'kto'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', compute);
      document.getElementById(id).addEventListener('change', compute);
    });
    compute();
  }

  // ---------- Wire & Sheet ----------
  // Densities from Siza's Oroplata table (Tableau Dimension-Poids): square, rectangle and sheet rows give
  // exactly 11.5 / 13.0 / 15.6 / 10.6 g/cm3. (Its round-wire rows come out about 1-2% lighter.)
  var WIRE_METALS = [
    { id: '10k', name: '10K', ar: 'عيار 10', d: 11.5 },
    { id: '14k', name: '14K', ar: 'عيار 14', d: 13.0 },
    { id: '18k', name: '18K', ar: 'عيار 18', d: 15.6 },
    { id: '925', name: '925 silver', ar: 'فضة 925', d: 10.6 },
    { id: 'au', name: 'Fine gold 999', ar: 'ذهب صافي', d: 19.3 },
    { id: 'ag', name: 'Fine silver 999', ar: 'فضة صافية', d: 10.49 },
    { id: 'custom', name: 'Other (type density)', ar: 'غيره (أدخل الكثافة)', d: null }
  ];
  var WIRE_SHAPES = [
    { id: 'round', name: 'Round wire', ar: 'سلك دائري' },
    { id: 'square', name: 'Square wire', ar: 'سلك مربع' },
    { id: 'rect', name: 'Rectangle wire', ar: 'سلك مستطيل' },
    { id: 'sheet', name: 'Sheet', ar: 'صفيحة' }
  ];
  // Laminage d'un fil carré: square wire side (mm) -> [thickness, width] of the strip after rolling (mm)
  var ROLLING = [
    { s: 4.0, rows: [[2.8, 4.4], [2.2, 4.7], [1.6, 4.95], [1.4, 5.1], [0.6, 5.5], [0.3, 5.9]] },
    { s: 3.5, rows: [[2.0, 4.2], [1.2, 4.8], [0.8, 5.1], [0.3, 5.9]] },
    { s: 3.0, rows: [[1.7, 3.7], [1.0, 4.2], [0.6, 4.6]] },
    { s: 2.8, rows: [[2.2, 3.1], [1.6, 3.4], [1.1, 3.8], [0.7, 4.1], [0.4, 4.4]] },
    { s: 2.5, rows: [[1.8, 2.8], [1.1, 3.4], [0.8, 3.7], [0.3, 4.3]] },
    { s: 2.0, rows: [[1.3, 2.5], [0.9, 2.8], [0.5, 3.4]] },
    { s: 1.8, rows: [[1.0, 2.5], [0.7, 2.8], [0.4, 3.1]] },
    { s: 1.5, rows: [['1.2 / 1.1', 1.6], [0.8, 2.0], [0.3, 2.4]] },
    { s: 1.2, rows: [[0.8, 1.5], [0.6, 1.8]] },
    { s: 1.0, rows: [[0.7, 1.2], [0.5, 1.5], [0.3, 1.9]] },
    { s: 0.8, rows: [[0.6, 0.9], [0.4, 1.1]] }
  ];
  var wireState = { metal: '18k', shape: 'round', custom: '' };

  function wireTabs(active) {
    return '<div class="seg">' +
      '<button class="' + (active === 'weight' ? 'on' : '') + '" onclick="location.hash=\'#/wire\'">Weight <span lang="ar" dir="rtl">الوزن</span></button>' +
      '<button class="' + (active === 'rolling' ? 'on' : '') + '" onclick="location.hash=\'#/wire/rolling\'">Rolling <span lang="ar" dir="rtl">الترقيق</span></button>' +
      '</div>';
  }

  function renderWire(tab) {
    var html = renderBackRow('Wire & Sheet', '#/', 'وزن الأسلاك والصفائح');
    html += wireTabs(tab);
    if (tab === 'rolling') { app.innerHTML = html + rollingHtml(); return; }

    html += '<label class="field-label" for="wm">Metal · <span lang="ar" dir="rtl">المعدن</span></label><select id="wm">' +
      WIRE_METALS.map(function (m) { return '<option value="' + m.id + '"' + (m.id === wireState.metal ? ' selected' : '') + '>' + esc(m.name) + (m.d ? ' · ' + m.d : '') + ' · ' + m.ar + '</option>'; }).join('') + '</select>';
    html += '<div id="wcustom" class="hidden"><label class="field-label" for="wd">Density (g/cm³) · <span lang="ar" dir="rtl">الكثافة</span></label><input type="number" id="wd" inputmode="decimal" step="0.01" placeholder="e.g. 16.5" value="' + esc(wireState.custom) + '"></div>';
    html += '<label class="field-label" for="ws">Shape · <span lang="ar" dir="rtl">الشكل</span></label><select id="ws">' +
      WIRE_SHAPES.map(function (s) { return '<option value="' + s.id + '"' + (s.id === wireState.shape ? ' selected' : '') + '>' + s.name + ' · ' + s.ar + '</option>'; }).join('') + '</select>';
    html += '<div class="dims">' +
      '<div id="f1"><label class="field-label" for="d1"></label><input type="number" id="d1" inputmode="decimal" step="0.05" value="1"></div>' +
      '<div id="f2"><label class="field-label" for="d2"></label><input type="number" id="d2" inputmode="decimal" step="0.05" value="2"></div>' +
      '</div>';
    html += '<div class="dims">' +
      '<div id="f3"><label class="field-label" for="d3"></label><input type="number" id="d3" inputmode="decimal" step="1" value="10"></div>' +
      '<div id="f4"><label class="field-label" for="d4"></label><input type="number" id="d4" inputmode="decimal" step="1" value="5"></div>' +
      '</div>';
    html += '<div class="results" id="wres"></div>';
    html += '<div class="hint">Densities for 10K / 14K / 18K / 925 come from your Oroplata table (Tableau Dimension-Poids). ' +
      'For any other alloy pick "Other" and type its density.' +
      arLine('كثافات عيار 10 / 14 / 18 / 925 من جدول Oroplata. لأي سبيكة أخرى اختر «غيره» وأدخل الكثافة.') + '</div>';
    app.innerHTML = html;

    var g = function (id) { return document.getElementById(id); };
    function setLabel(id, en, ar) { g(id).querySelector('label').innerHTML = en + ' · <span lang="ar" dir="rtl">' + ar + '</span>'; }

    function layout() {
      var sh = g('ws').value;
      g('f2').classList.toggle('hidden', !(sh === 'rect' || sh === 'sheet'));
      g('f4').classList.toggle('hidden', sh !== 'sheet');
      g('wcustom').classList.toggle('hidden', g('wm').value !== 'custom');
      if (sh === 'round') { setLabel('f1', 'Diameter (mm)', 'القطر (مم)'); }
      if (sh === 'square') { setLabel('f1', 'Side (mm)', 'الضلع (مم)'); }
      if (sh === 'rect') { setLabel('f1', 'Thickness (mm)', 'السماكة (مم)'); setLabel('f2', 'Width (mm)', 'العرض (مم)'); }
      if (sh === 'sheet') { setLabel('f1', 'Thickness (mm)', 'السماكة (مم)'); setLabel('f2', 'Thickness 2 (unused)', ''); }
      if (sh === 'sheet') {
        g('f2').classList.add('hidden');
        setLabel('f3', 'Length (cm)', 'الطول (سم)'); setLabel('f4', 'Width (cm)', 'العرض (سم)');
      } else {
        setLabel('f3', 'Length (cm)', 'الطول (سم)');
      }
    }

    function compute() {
      wireState.metal = g('wm').value; wireState.shape = g('ws').value; wireState.custom = g('wd').value;
      var m = WIRE_METALS.filter(function (x) { return x.id === wireState.metal; })[0];
      var dens = m.d || parseFloat(g('wd').value) || 0;
      var sh = wireState.shape;
      var a = parseFloat(g('d1').value) || 0, b = parseFloat(g('d2').value) || 0;
      var len = parseFloat(g('d3').value) || 0, wid = parseFloat(g('d4').value) || 0;
      var box = g('wres');
      if (!dens) { box.innerHTML = '<div class="empty">Type the density · أدخل الكثافة</div>'; return; }
      var rows = '';
      if (sh === 'sheet') {
        var perCm2 = (a / 10) * dens;              // g per cm2 of sheet
        var total = perCm2 * len * wid;
        rows += '<div class="result-row big">' + lbl('Weight', 'الوزن') + '<span class="comp-amount">' + round(total) + ' g</span></div>';
        rows += '<div class="result-row">' + lbl('Per cm²', 'لكل سم²') + '<span class="comp-amount">' + perCm2.toFixed(3) + ' g</span></div>';
      } else {
        var area = sh === 'round' ? Math.PI * Math.pow(a / 20, 2) : sh === 'square' ? Math.pow(a / 10, 2) : (a / 10) * (b / 10); // cm2
        var perCm = area * dens;                    // g per cm of wire
        rows += '<div class="result-row big">' + lbl('Weight', 'الوزن') + '<span class="comp-amount">' + round(perCm * len) + ' g</span></div>';
        rows += '<div class="result-row">' + lbl('Per cm', 'لكل سم') + '<span class="comp-amount">' + perCm.toFixed(3) + ' g</span></div>';
        if (perCm > 0) rows += '<div class="result-row">' + lbl('Length for 1 g', 'الطول لكل 1 غ') + '<span class="comp-amount">' + round(1 / perCm) + ' cm</span></div>';
      }
      rows += '<div class="result-row">' + lbl('Density used', 'الكثافة المستعملة') + '<span class="comp-amount">' + dens + '</span></div>';
      box.innerHTML = rows;
    }
    function lbl(en, ar) { return '<span class="comp-name"><span class="sym">' + en + '</span><span class="ar" lang="ar" dir="rtl">' + ar + '</span></span>'; }

    ['wm', 'ws'].forEach(function (id) { g(id).addEventListener('change', function () { layout(); compute(); }); });
    ['wd', 'd1', 'd2', 'd3', 'd4'].forEach(function (id) { g(id).addEventListener('input', compute); });
    layout(); compute();
  }

  function rollingHtml() {
    var html = '<div class="hint" style="margin:0 0 14px">Rolling a square wire flat: the strip you get. Thickness and width from your Laminage table; ' +
      'the length factor is calculated (the metal volume stays the same).' +
      arLine('ترقيق سلك مربع: الشريط الناتج. السماكة والعرض من جدول Laminage، ومُعامل الطول محسوب (حجم المعدن لا يتغير).') + '</div>';
    ROLLING.forEach(function (r) {
      html += '<div class="roll-card"><div class="roll-head">' + r.s.toFixed(1) + ' × ' + r.s.toFixed(1) + ' mm<span lang="ar" dir="rtl">سلك مربع</span></div>' +
        '<table class="roll-table"><tr><th>Thickness<i>السماكة</i></th><th>Width<i>العرض</i></th><th>Length ×<i>الطول ×</i></th></tr>';
      r.rows.forEach(function (row) {
        var t = typeof row[0] === 'number' ? row[0] : 1.15; // "1.2 / 1.1" on the sheet
        var factor = (r.s * r.s) / (t * row[1]);
        html += '<tr><td>' + row[0] + ' mm</td><td>' + row[1] + ' mm</td><td>× ' + factor.toFixed(1) + '</td></tr>';
      });
      html += '</table></div>';
    });
    return html;
  }

  // Categories that already have their own big page banner (img/banner_<id>.jpg)
  var CATEGORY_BANNERS = ['gold_alloys', 'silver_alloys', 'solders', 'casting_fluxes', 'metal_properties', 'costume_alloys'];

  // ---------- Router ----------

  function route() {
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/').filter(Boolean);

    window.scrollTo(0, 0);
    document.body.classList.toggle('inner', parts.length > 0);
    var banner = null;
    // Page banners (Siza's images). Pages without their own yet reuse the button photo.
    if (parts[0] === 'pickcalc') banner = 'banner_calc';
    else if (parts[0] === 'karat') banner = 'banner_karat';
    else if (parts[0] === 'wire') banner = parts[1] === 'rolling' ? 'banner_rolling' : 'banner_wire';
    else if ((parts[0] === 'category' || parts[0] === 'item') && findCategory(parts[1]))
      banner = CATEGORY_BANNERS.indexOf(parts[1]) >= 0 ? 'banner_' + parts[1] : parts[1];
    document.body.style.setProperty('--banner', banner ? 'url(img/' + banner + '.jpg)' : 'none');
    app.classList.toggle('home', parts.length === 0);
    if (parts.length === 0) return renderHome();
    if (parts[0] === 'pickcalc') return renderPickCalc();
    if (parts[0] === 'karat') return renderKarat();
    if (parts[0] === 'wire') return renderWire(parts[1] === 'rolling' ? 'rolling' : 'weight');
    if (parts[0] === 'category' && parts[1]) return renderCategory(parts[1]);
    if (parts[0] === 'item' && parts[1] && parts[2] !== undefined) return renderItem(parts[1], parseInt(parts[2], 10));
    renderHome();
  }

  window.addEventListener('hashchange', route);
  route();
})();
