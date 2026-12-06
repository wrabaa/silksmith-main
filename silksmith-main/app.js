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

  function iconClass(name, alt) {
    return '<i class="ti ' + name + (alt ? ' alt' : '') + '" aria-hidden="true"></i>';
  }

  // ---------- Screens ----------

  function renderHome() {
    var html = '';
    html += '<div class="header">';
    html += '<img src="icons/icon-192.png" alt="">';
    html += '<div class="titles"><span class="app-name">SilkSmith</span><span class="app-by">by Wassim Rabaa</span></div>';
    html += '</div>';

    html += '<button class="hero" onclick="location.hash=\'#/pickcalc\'">';
    html += '<span class="hero-icon">' + iconClass('ti-calculator') + '</span>';
    html += '<span class="hero-text"><span class="hero-title">Calculator</span><span class="hero-sub">Get exact gram amounts</span></span>';
    html += '<span class="hero-arrow">' + iconClass('ti-chevron-right') + '</span>';
    html += '</button>';

    html += '<div class="section-label">Reference</div>';
    html += '<div class="grid">';
    ALLOY_DATA.categories.forEach(function (cat, i) {
      var alt = i % 2 === 1;
      html += '<button class="card-btn" onclick="location.hash=\'#/category/' + cat.id + '\'">';
      html += '<span class="card-icon' + (alt ? ' alt' : '') + '">' + iconClass(cat.icon) + '</span>';
      html += '<span class="card-label">' + esc(cat.name) + '</span>';
      html += '</button>';
    });
    html += '</div>';

    app.innerHTML = html;
  }

  function renderBackRow(title, backHash) {
    return '<div class="back-row"><button class="back-btn" onclick="location.hash=\'' + backHash + '\'">' +
      iconClass('ti-arrow-left') + '</button><span class="screen-title">' + esc(title) + '</span></div>';
  }

  function renderCategory(id) {
    var cat = findCategory(id);
    if (!cat) { renderHome(); return; }

    var html = renderBackRow(cat.name, '#/');
    if (cat.note) {
      html += '<div class="note-banner">' + esc(cat.note) + '</div>';
    }

    if (cat.type === 'reference') {
      html += '<table class="ref-table"><tr><th>Metal</th><th>Melt \u00b0C</th><th>Boil \u00b0C</th><th>Density g/cm\u00b3</th></tr>';
      cat.items.forEach(function (row) {
        html += '<tr><td>' + esc(row.name) + '</td><td>' + row.melting_C + '</td><td>' + row.boiling_C + '</td><td>' + row.density_g_cm3 + '</td></tr>';
      });
      html += '</table>';
    } else {
      html += '<div class="list">';
      cat.items.forEach(function (it, idx) {
        html += '<button class="list-row" onclick="location.hash=\'#/item/' + cat.id + '/' + idx + '\'">' +
          '<span>' + esc(it.name) + '</span><span class="row-arrow">' + iconClass('ti-chevron-right') + '</span></button>';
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

    var html = renderBackRow(cat.name, '#/category/' + catId);
    html += '<div class="item-title">' + esc(it.name) + '</div>';
    if (it.note) html += '<div class="note-banner">' + esc(it.note) + '</div>';

    html += '<label class="field-label">Target weight (g)</label>';
    html += '<input type="number" id="wt" value="10" min="0" step="0.1">';
    html += '<div class="results" id="results"></div>';

    app.innerHTML = html;

    function compute() {
      var wt = parseFloat(document.getElementById('wt').value) || 0;
      var sum = it.ratio.reduce(function (a, b) { return a + b; }, 0);
      var box = document.getElementById('results');
      var rows = '';
      it.components.forEach(function (c, i) {
        var r = it.ratio[i];
        if (!r) return;
        var grams = sum > 0 ? (r / sum) * wt : 0;
        rows += '<div class="result-row"><span class="comp-name">' + esc(c) + '</span><span class="comp-amount">' + round(grams) + ' g</span></div>';
      });
      box.innerHTML = rows || '<div class="empty">No components to show</div>';
    }

    document.getElementById('wt').addEventListener('input', compute);
    compute();
  }

  function renderPickCalc() {
    var html = renderBackRow('Calculator', '#/');
    html += '<div class="section-label">Choose a category</div>';
    html += '<div class="list">';
    ALLOY_DATA.categories.filter(function (c) { return c.type === 'calculator'; }).forEach(function (cat) {
      html += '<button class="list-row" onclick="location.hash=\'#/category/' + cat.id + '\'">' +
        '<span>' + esc(cat.name) + '</span><span class="row-arrow">' + iconClass('ti-chevron-right') + '</span></button>';
    });
    html += '</div>';
    app.innerHTML = html;
  }

  // ---------- Router ----------

  function route() {
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/').filter(Boolean);

    if (parts.length === 0) return renderHome();
    if (parts[0] === 'pickcalc') return renderPickCalc();
    if (parts[0] === 'category' && parts[1]) return renderCategory(parts[1]);
    if (parts[0] === 'item' && parts[1] && parts[2] !== undefined) return renderItem(parts[1], parseInt(parts[2], 10));
    renderHome();
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', route);
  route();
})();
