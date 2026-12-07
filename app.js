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
    var t = 'محظورة: مجموع هذه الوصفة ' + sum + '‰ وليس 1000‰. ';
    var i = it.components.indexOf('Au');
    if (i >= 0 && it.ratio[i] > 0) {
      var real = Math.round(1000 * it.ratio[i] / sum);
      t += 'لو خُلطت كما هي تعطي ' + real + '‰ ذهب وليس ' + it.ratio[i] + '‰. ';
    }
    return t + 'راجعها على الورقة الأصلية قبل الاستعمال.';
  }

  function badTotalWarning(it) {
    var sum = recipeSum(it);
    var html = 'Blocked: this recipe adds up to ' + sum + '‰, not 1000‰. ';
    var i = it.components.indexOf('Au');
    if (i >= 0 && it.ratio[i] > 0) {
      var real = Math.round(1000 * it.ratio[i] / sum);
      html += 'Mixed as written it would give ' + real + '‰ gold, not ' + it.ratio[i] + '‰. ';
    }
    return html + 'Check it against the original sheet before using it.';
  }

  // ---------- Screens ----------

  function renderHome() {
    var html = '';
    html += '<div class="header">';
    html += '<img src="icons/icon-192.png" alt="">';
    html += '<div class="titles"><span class="app-name"><b>Silk</b>Smith</span><span class="app-by">by Wassim Rabaa</span></div>';
    html += '</div>';

    html += '<button class="hero" onclick="location.hash=\'#/pickcalc\'">';
    html += '<span class="hero-icon">' + iconClass('ti-calculator') + '</span>';
    html += '<span class="hero-text"><span class="hero-title">Alloy Calculator</span><span class="hero-sub"><span lang="ar" dir="rtl">حاسبة السبائك · كميات دقيقة بالغرام</span></span></span>';
    html += '<span class="hero-arrow">' + iconClass('ti-chevron-right') + '</span>';
    html += '</button>';

    html += '<button class="hero slim" onclick="location.hash=\'#/karat\'">';
    html += '<span class="hero-icon">' + iconClass('ti-scale') + '</span>';
    html += '<span class="hero-text"><span class="hero-title">Karat converter</span><span class="hero-sub"><span lang="ar" dir="rtl">محوّل العيار · رفع أو خفض العيار</span></span></span>';
    html += '<span class="hero-arrow">' + iconClass('ti-chevron-right') + '</span>';
    html += '</button>';

    html += '<div class="section-label big">Reference <span class="ar-inline" lang="ar" dir="rtl">المراجع</span></div>';
    html += '<div class="grid">';
    ALLOY_DATA.categories.forEach(function (cat, i) {
      var alt = i % 2 === 1;
      html += '<button class="card-btn" style="background-image:url(img/' + cat.id + '.jpg)" onclick="location.hash=\'#/category/' + cat.id + '\'">';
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
    if (cat.note) {
      html += '<div class="note-banner"><span>Unverified: ' + esc(cat.note) + arLine('غير مؤكد: ' + (cat.note_ar || '')) + '</span></div>';
    }

    if (cat.type === 'reference') {
      html += '<table class="ref-table"><tr><th>Metal<i>معدن</i></th><th class="ar-col">عربي</th><th>Melt °C<i>انصهار</i></th><th>Boil °C<i>غليان</i></th><th>g/cm³<i>كثافة</i></th></tr>';
      cat.items.forEach(function (row) {
        html += '<tr><td>' + esc(row.name) + '</td><td class="ar-col" lang="ar" dir="rtl">' + (AR[row.name] || '') + '</td><td>' + row.melting_C + '</td><td>' + row.boiling_C + '</td><td>' + row.density_g_cm3 + '</td></tr>';
      });
      html += '</table>';
    } else {
      var anyCd = cat.items.some(hasCadmium);
      if (anyCd) html += '<div class="legend"><span class="tag cd">Cd</span> contains cadmium · فيه كادميوم &nbsp; <span class="tag bad">Check</span> blocked, needs checking · محظورة، تحتاج مراجعة</div>';
      html += '<div class="list">';
      cat.items.forEach(function (it, idx) {
        var tags = '';
        if (badTotal(it)) tags += '<span class="tag bad">Check</span>';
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
    if (it.note) html += '<div class="note-banner"><span>' + esc(it.note) + arLine(it.note_ar) + '</span></div>';
    if (hasCadmium(it)) html += '<div class="warn-banner">' + iconClass('ti-alert-triangle') + '<span>' + esc(CD_WARNING) + arLine(CD_WARNING_AR) + '</span></div>';

    if (badTotal(it)) {
      // Do not calculate grams from a recipe that does not add up: show the sheet values only.
      html += '<div class="danger-banner">' + iconClass('ti-alert-triangle') + '<span>' + esc(badTotalWarning(it)) + arLine(badTotalWarningAr(it)) + '</span></div>';
      html += '<div class="section-label">As written on the sheet (‰) · كما في الورقة</div><div class="results">';
      it.components.forEach(function (c, i) {
        html += '<div class="result-row">' + compLabel(c) + '<span class="comp-amount">' + it.ratio[i] + '</span></div>';
      });
      html += '<div class="result-row total"><span class="comp-name"><span class="sym">Total</span><span class="ar" lang="ar" dir="rtl">المجموع</span></span><span class="comp-amount">' + recipeSum(it) + '</span></div></div>';
      app.innerHTML = html;
      return;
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

  // ---------- Router ----------

  function route() {
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/').filter(Boolean);

    window.scrollTo(0, 0);
    document.body.classList.toggle('inner', parts.length > 0);
    app.classList.toggle('home', parts.length === 0);
    if (parts.length === 0) return renderHome();
    if (parts[0] === 'pickcalc') return renderPickCalc();
    if (parts[0] === 'karat') return renderKarat();
    if (parts[0] === 'category' && parts[1]) return renderCategory(parts[1]);
    if (parts[0] === 'item' && parts[1] && parts[2] !== undefined) return renderItem(parts[1], parseInt(parts[2], 10));
    renderHome();
  }

  window.addEventListener('hashchange', route);
  route();
})();
