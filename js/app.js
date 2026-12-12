/* ============================================================
   Expense & Budget Visualizer — single application script
   Sections:
     1. Constants and state shape
     2. State and storage (loadState / saveState)
     3. Theme (applyTheme)
     4. Validation
     5. Transaction features
     6. Balance / monthly spending
     7. Chart
     8. Initialization and event wiring
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 1. Constants and state shape ---------- */

  var STORAGE_KEYS = {
    transactions: 'ebv.transactions',
    categories: 'ebv.categories',
    limit: 'ebv.limit',
    theme: 'ebv.theme'
  };

  var DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];
  var DEFAULT_THEME = 'dark';
  var THEMES = ['dark', 'light'];

  /**
   * Transaction: {
   *   id: string,            unique random identifier
   *   name: string,          item name, 1+ non-whitespace characters
   *   amount: number,        positive finite number, stored unrounded
   *   category: string,      one selectable category name
   *   createdAt: string      ISO timestamp stamped at creation
   * }
   *
   * State: {
   *   transactions: Transaction[],
   *   categories: string[],  custom category names only
   *   limit: number|null,    unset when null
   *   theme: 'dark'|'light'
   * }
   */

  function defaultState() {
    return {
      transactions: [],
      categories: [],
      limit: null,
      theme: DEFAULT_THEME
    };
  }

  /* ---------- 2. State and storage ---------- */

  function isValidTransaction(value) {
    if (!value || typeof value !== 'object') {
      return false;
    }
    return (
      typeof value.id === 'string' &&
      typeof value.name === 'string' &&
      typeof value.amount === 'number' &&
      isFinite(value.amount) &&
      value.amount > 0 &&
      typeof value.category === 'string' &&
      typeof value.createdAt === 'string'
    );
  }

  function readTransactions(raw) {
    if (!Array.isArray(raw)) {
      return [];
    }
    return raw.filter(isValidTransaction);
  }

  function readCategories(raw) {
    if (!Array.isArray(raw)) {
      return [];
    }
    return raw
      .filter(function (name) {
        return typeof name === 'string' && name.trim() !== '';
      })
      .map(function (name) {
        return name.trim();
      });
  }

  function readLimit(raw) {
    if (typeof raw !== 'number' || !isFinite(raw) || raw <= 0) {
      return null;
    }
    return raw;
  }

  function readTheme(raw) {
    if (typeof raw !== 'string' || THEMES.indexOf(raw) === -1) {
      return DEFAULT_THEME;
    }
    return raw;
  }

  /**
   * Reads every persisted key independently. Each key is wrapped in
   * try/catch so malformed JSON, unreadable storage, or values with the
   * wrong shape fall back to that key's default instead of breaking the
   * load. The app always finishes loading.
   */
  function loadState() {
    var state = defaultState();

    try {
      var raw = window.localStorage.getItem(STORAGE_KEYS.transactions);
      if (raw !== null) {
        state.transactions = readTransactions(JSON.parse(raw));
      }
    } catch (err) {
      state.transactions = [];
    }

    try {
      var rawCategories = window.localStorage.getItem(STORAGE_KEYS.categories);
      if (rawCategories !== null) {
        state.categories = readCategories(JSON.parse(rawCategories));
      }
    } catch (err) {
      state.categories = [];
    }

    try {
      var rawLimit = window.localStorage.getItem(STORAGE_KEYS.limit);
      if (rawLimit !== null && rawLimit !== 'null') {
        state.limit = readLimit(JSON.parse(rawLimit));
      }
    } catch (err) {
      state.limit = null;
    }

    try {
      var rawTheme = window.localStorage.getItem(STORAGE_KEYS.theme);
      if (rawTheme !== null) {
        state.theme = readTheme(JSON.parse(rawTheme));
      }
    } catch (err) {
      state.theme = DEFAULT_THEME;
    }

    document.documentElement.dataset.theme = state.theme;

    return state;
  }

  /**
   * Persists transactions, custom categories, the limit, and the theme.
   * Wrapped in try/catch so quota or privacy-mode failures never break
   * the UI; the in-memory state stays usable for the session.
   */
  function saveState(state) {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.transactions,
        JSON.stringify(state.transactions)
      );
      window.localStorage.setItem(
        STORAGE_KEYS.categories,
        JSON.stringify(state.categories)
      );
      window.localStorage.setItem(STORAGE_KEYS.limit, JSON.stringify(state.limit));
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(state.theme));
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ---------- DOM references ---------- */

  function el(id) {
    return document.getElementById(id);
  }

  /* ---------- 3. Theme ---------- */

  /**
   * Applies a theme to the whole interface and persists it. Sets the
   * data-theme attribute on <html> so the CSS custom-property palettes
   * restyle instantly, refreshes the toggle button so its label and
   * accessible name always describe the theme a click would switch to,
   * records the theme in shared state, and saves it to LocalStorage.
   */
  function applyTheme(theme) {
    var target = readTheme(theme);
    ensureState();
    state.theme = target;
    app.state = state;

    document.documentElement.dataset.theme = target;

    var toggle = el('theme-toggle');
    if (toggle) {
      var other = target === 'dark' ? 'light' : 'dark';
      toggle.textContent = other.charAt(0).toUpperCase() + other.slice(1) + ' mode';
      toggle.setAttribute('aria-label', 'Switch to ' + other + ' mode');
    }

    saveState(state);
    return target;
  }

  /* ---------- 4. Validation ---------- */

  /**
   * Validates the transaction form fields. Returns the first offending
   * field's rejection message, or ok:true when every field is valid.
   */
  function validateTransaction(name, amountText, category) {
    var trimmedName = typeof name === 'string' ? name.trim() : '';
    var trimmedCategory = typeof category === 'string' ? category.trim() : '';
    var trimmedAmount =
      typeof amountText === 'string' ? amountText.trim() : '';

    if (trimmedName === '') {
      return { ok: false, message: 'Item Name is required.' };
    }

    if (trimmedAmount === '') {
      return { ok: false, message: 'Amount is required.' };
    }

    var amount = Number(trimmedAmount);
    if (!isFinite(amount)) {
      return { ok: false, message: 'Amount must be a number.' };
    }

    if (amount <= 0) {
      return { ok: false, message: 'Amount must be greater than zero.' };
    }

    if (trimmedCategory === '') {
      return { ok: false, message: 'Category is required.' };
    }

    return { ok: true, message: null };
  }

  /**
   * Validates a custom category name: rejects empty or whitespace-only
   * names and duplicates of the default or existing custom categories.
   */
  function validateCategory(name, state) {
    var trimmed = typeof name === 'string' ? name.trim() : '';

    if (trimmed === '') {
      return { ok: false, message: 'Category name is required.' };
    }

    var existing = DEFAULT_CATEGORIES.concat(state.categories);
    for (var i = 0; i < existing.length; i++) {
      if (existing[i].toLowerCase() === trimmed.toLowerCase()) {
        return { ok: false, message: 'That category already exists.' };
      }
    }

    return { ok: true, message: null };
  }

  /* ---------- 5. Transaction features ---------- */

  function makeId() {
    return (
      Date.now().toString(36) +
      '-' +
      Math.random().toString(36).slice(2, 10)
    );
  }

  function addTransaction(name, amount, category) {
    var transaction = {
      id: makeId(),
      name: name.trim(),
      amount: amount,
      category: category,
      createdAt: new Date().toISOString()
    };
    state.transactions.push(transaction);
    saveState(state);
    renderAll();
    return transaction;
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(function (t) {
      return t.id !== id;
    });
    saveState(state);
    renderAll();
  }

  function transactionEl(transaction) {
    var li = document.createElement('li');
    li.className = 'transaction-row';
    li.setAttribute('data-id', transaction.id);

    var info = document.createElement('div');
    info.className = 'transaction-info';

    var nameSpan = document.createElement('span');
    nameSpan.className = 'transaction-name';
    nameSpan.textContent = transaction.name;

    var categorySpan = document.createElement('span');
    categorySpan.className = 'transaction-category';
    categorySpan.textContent = transaction.category;

    info.appendChild(nameSpan);
    info.appendChild(categorySpan);

    var amountSpan = document.createElement('span');
    amountSpan.className = 'transaction-amount';
    amountSpan.textContent = transaction.amount.toFixed(2);

    var deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete ' + transaction.name);
    deleteBtn.addEventListener('click', function () {
      deleteTransaction(transaction.id);
    });

    li.appendChild(info);
    li.appendChild(amountSpan);
    li.appendChild(deleteBtn);

    return li;
  }

  function renderTransactions() {
    var list = el('transaction-list');
    if (!list) {
      return;
    }
    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    if (state.transactions.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.id = 'list-empty';
      empty.textContent = 'No transactions yet. Add your first expense above.';
      list.appendChild(empty);
      return;
    }

    // Newest transaction first so a fresh add is visible immediately.
    // Ordering is driven by createdAt (descending), not insertion
    // order, so restored storage with shuffled or backdated records
    // still renders newest-first.
    var ordered = state.transactions.slice().sort(function (a, b) {
      var aTime = Date.parse(a.createdAt);
      var bTime = Date.parse(b.createdAt);
      if (isNaN(aTime)) {
        aTime = 0;
      }
      if (isNaN(bTime)) {
        bTime = 0;
      }
      return bTime - aTime;
    });
    for (var i = 0; i < ordered.length; i++) {
      list.appendChild(transactionEl(ordered[i]));
    }
  }

  /* ---------- 6. Balance and monthly spending ---------- */

  function totalBalance(transactions) {
    var sum = 0;
    for (var i = 0; i < transactions.length; i++) {
      sum += transactions[i].amount;
    }
    return sum;
  }

  function monthlySpending(transactions) {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var sum = 0;
    for (var i = 0; i < transactions.length; i++) {
      var created = new Date(transactions[i].createdAt);
      if (
        !isNaN(created.getTime()) &&
        created.getFullYear() === year &&
        created.getMonth() === month
      ) {
        sum += transactions[i].amount;
      }
    }
    return sum;
  }

  function applyLimitState(currentState) {
    var monthlyCard = el('monthly-card');
    if (!monthlyCard) {
      return;
    }
    var exceeded =
      currentState.limit !== null &&
      monthlySpending(currentState.transactions) > currentState.limit;
    if (exceeded) {
      monthlyCard.classList.add('limit-exceeded');
    } else {
      monthlyCard.classList.remove('limit-exceeded');
    }
  }

  function renderSummary() {
    var balanceValue = el('balance-value');
    var monthlyValue = el('monthly-value');

    if (balanceValue) {
      balanceValue.textContent = totalBalance(state.transactions).toFixed(2);
    }
    if (monthlyValue) {
      monthlyValue.textContent = monthlySpending(state.transactions).toFixed(2);
    }
    applyLimitState(state);
  }

  /* ---------- Category select rendering ---------- */

  function renderCategoryOptions() {
    var select = el('item-category');
    if (!select) {
      return;
    }
    var previous = select.value;
    while (select.firstChild) {
      select.removeChild(select.firstChild);
    }

    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select a category';
    select.appendChild(placeholder);

    var all = DEFAULT_CATEGORIES.concat(state.categories);
    var rendered = [];
    var seen = {};
    for (var i = 0; i < all.length; i++) {
      var name = all[i];
      var key = String(name).toLowerCase();
      if (seen[key]) {
        continue;
      }
      seen[key] = true;
      rendered.push(name);
      var option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      select.appendChild(option);
    }

    var stillPresent = rendered.indexOf(previous) !== -1 ? previous : '';
    select.value = stillPresent;
  }

  /* ---------- 7. Chart ---------- */

  var CHART_COLORS = [
    '#4c8dff',
    '#3ec28f',
    '#f2b23e',
    '#e06c75',
    '#a678e8',
    '#38b8d8',
    '#e88b8b',
    '#8fd14f'
  ];

  function categoryTotals(transactions) {
    var totals = {};
    for (var i = 0; i < transactions.length; i++) {
      var category = transactions[i].category;
      totals[category] = (totals[category] || 0) + transactions[i].amount;
    }
    var rows = [];
    for (var name in totals) {
      if (Object.prototype.hasOwnProperty.call(totals, name)) {
        rows.push({ name: name, total: totals[name] });
      }
    }
    rows.sort(function (a, b) {
      return b.total - a.total;
    });
    return rows;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgNode(tagName, attributes) {
    var node = document.createElementNS(SVG_NS, tagName);
    for (var key in attributes) {
      if (Object.prototype.hasOwnProperty.call(attributes, key)) {
        node.setAttribute(key, attributes[key]);
      }
    }
    return node;
  }

  function polarToCartesian(cx, cy, radius, angleRadians) {
    return {
      x: cx + radius * Math.cos(angleRadians),
      y: cy + radius * Math.sin(angleRadians)
    };
  }

  function sectorPath(cx, cy, radius, startAngle, endAngle) {
    var start = polarToCartesian(cx, cy, radius, startAngle);
    var end = polarToCartesian(cx, cy, radius, endAngle);
    var largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return (
      'M ' + cx + ' ' + cy +
      ' L ' + start.x.toFixed(3) + ' ' + start.y.toFixed(3) +
      ' A ' + radius + ' ' + radius + ' 0 ' + largeArc + ' 1 ' +
      end.x.toFixed(3) + ' ' + end.y.toFixed(3) +
      ' Z'
    );
  }

  /**
   * Draws the pie chart as SVG sector paths plus a color legend.
   * With no spending (or a non-positive aggregate total), renders the
   * neutral placeholder circle and "No spending yet" caption instead.
   */
  function renderChart(totals) {
    var svg = el('chart');
    var legend = el('chart-legend');
    if (!svg || !legend) {
      return;
    }

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
    while (legend.firstChild) {
      legend.removeChild(legend.firstChild);
    }

    var aggregate = 0;
    for (var i = 0; i < totals.length; i++) {
      aggregate += totals[i].total;
    }

    if (!(aggregate > 0)) {
      svg.appendChild(
        svgNode('circle', {
          class: 'chart-placeholder',
          cx: 100,
          cy: 100,
          r: 80
        })
      );
      var caption = svgNode('text', {
        class: 'chart-caption',
        x: 100,
        y: 105,
        'text-anchor': 'middle'
      });
      caption.textContent = 'No spending yet';
      svg.appendChild(caption);
      return;
    }

    var cx = 100;
    var cy = 100;
    var radius = 80;
    var startAngle = 0;

    for (var j = 0; j < totals.length; j++) {
      var share = totals[j].total / aggregate;
      var endAngle = startAngle + share * Math.PI * 2;
      var color = CHART_COLORS[j % CHART_COLORS.length];

      // A slice spanning the whole circle has identical arc start and
      // end points, and SVG omits such a zero-length arc, so draw the
      // full-circle slice as a circle element instead of a sector path.
      if (share >= 0.999999) {
        svg.appendChild(
          svgNode('circle', {
            cx: cx,
            cy: cy,
            r: radius,
            fill: color,
            stroke: 'var(--color-surface)',
            'stroke-width': 1
          })
        );
      } else {
        var path = svgNode('path', {
          d: sectorPath(cx, cy, radius, startAngle, endAngle),
          fill: color,
          stroke: 'var(--color-surface)',
          'stroke-width': 1
        });
        svg.appendChild(path);
      }

      var legendItem = document.createElement('li');
      var swatch = document.createElement('span');
      swatch.className = 'legend-swatch';
      swatch.style.backgroundColor = color;
      var label = document.createElement('span');
      label.textContent =
        totals[j].name + ' — ' + totals[j].total.toFixed(2);
      legendItem.appendChild(swatch);
      legendItem.appendChild(label);
      legend.appendChild(legendItem);

      startAngle = endAngle;
    }
  }

  /* ---------- Rerender loop ---------- */

  function renderAll() {
    renderSummary();
    renderTransactions();
    renderChart(categoryTotals(state.transactions));
    applyLimitState(state);
  }

  /* ---------- Inline alert messages ---------- */

  function setMessage(id, text) {
    var node = el(id);
    if (node) {
      node.textContent = text || '';
    }
  }

  /* ---------- Event handlers ---------- */

  /**
   * Flips the theme to the opposite of the current one and applies it.
   * applyTheme records the new theme in shared state, restyles the
   * interface immediately, refreshes the toggle button, and persists
   * the choice so it survives a page reload.
   */
  function onThemeToggle() {
    ensureState();
    var target = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(target);
  }

  function onTransactionSubmit(event) {
    event.preventDefault();
    ensureState();
    var nameInput = el('item-name');
    var amountInput = el('item-amount');
    var categorySelect = el('item-category');
    if (!nameInput || !amountInput || !categorySelect) {
      return;
    }

    var result = validateTransaction(
      nameInput.value,
      amountInput.value,
      categorySelect.value
    );

    if (!result.ok) {
      // Rejection keeps the field values so the user can correct them.
      setMessage('form-message', result.message);
      return;
    }

    addTransaction(
      nameInput.value,
      Number(amountInput.value.trim()),
      categorySelect.value
    );
    setMessage('form-message', '');
    nameInput.value = '';
    amountInput.value = '';
    categorySelect.value = '';
  }

  function onCategorySubmit(event) {
    event.preventDefault();
    ensureState();
    var nameInput = el('category-name');
    if (!nameInput) {
      return;
    }

    var result = validateCategory(nameInput.value, state);
    if (!result.ok) {
      setMessage('category-message', result.message);
      return;
    }

    state.categories.push(nameInput.value.trim());
    saveState(state);
    renderCategoryOptions();
    setMessage('category-message', '');
    nameInput.value = '';
  }

  function onLimitSubmit(event) {
    event.preventDefault();
    ensureState();
    var limitInput = el('limit-input');
    if (!limitInput) {
      return;
    }

    var raw = limitInput.value.trim();
    if (raw === '') {
      // An empty field clears the limit back to the unset state.
      state.limit = null;
      saveState(state);
      applyLimitState(state);
      setMessage('limit-message', '');
      return;
    }

    var parsed = Number(raw);
    if (!isFinite(parsed) || parsed <= 0) {
      setMessage('limit-message', 'Limit must be a positive number.');
      return;
    }

    state.limit = parsed;
    saveState(state);
    applyLimitState(state);
    setMessage('limit-message', '');
  }

  function wireEvents() {
    ensureState();
    var themeToggle = el('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', onThemeToggle);
    }
    var transactionForm = el('transaction-form');
    if (transactionForm) {
      transactionForm.addEventListener('submit', onTransactionSubmit);
    }
    var categoryForm = el('category-form');
    if (categoryForm) {
      categoryForm.addEventListener('submit', onCategorySubmit);
    }
    var limitForm = el('limit-form');
    if (limitForm) {
      limitForm.addEventListener('submit', onLimitSubmit);
    }
  }

  /* ---------- 8. Initialization and event wiring ---------- */

  /**
   * Runs once at script start. Loads the persisted state (the storage
   * readers apply the stored theme to <html> as part of the load and
   * fall back per key when data is unreadable), re-applies the theme so
   * the toggle button label matches it, then renders everything driven
   * by data so restored transactions, balance, monthly spending, limit
   * warning state, chart, and legend are all visible on first paint
   * without a page reload.
   */
  function init() {
    ensureState();
    applyTheme(state.theme);
    renderAll();
  }

  /* ---------- Shared application state ---------- */

  var state = null;

  /**
   * Loads persisted state on first use and rebuilds the category select,
   * so every consumer shares one restored state object from the very
   * first call at script start onward.
   */
  function ensureState() {
    if (state === null) {
      state = loadState();
      app.state = state;
      renderCategoryOptions();
    }
    return state;
  }

  var app = {
    STORAGE_KEYS: STORAGE_KEYS,
    DEFAULT_CATEGORIES: DEFAULT_CATEGORIES,
    THEMES: THEMES,
    defaultState: defaultState,
    loadState: loadState,
    saveState: saveState,
    applyTheme: applyTheme,
    state: null,
    // Validation
    validateTransaction: validateTransaction,
    validateCategory: validateCategory,
    // Transactions
    addTransaction: addTransaction,
    deleteTransaction: deleteTransaction,
    transactionEl: transactionEl,
    // Summary
    totalBalance: totalBalance,
    monthlySpending: monthlySpending,
    applyLimitState: applyLimitState,
    // Category select
    renderCategoryOptions: renderCategoryOptions,
    // Chart
    categoryTotals: categoryTotals,
    renderChart: renderChart,
    // Rerender, wiring, and load-time initialization helpers
    renderAll: renderAll,
    wireEvents: wireEvents,
    init: init,
    ensureState: ensureState,
    setState: function (next) {
      state = next;
      app.state = next;
    }
  };

  window.EBV = app;

  // The script tag sits at the end of <body>, so every DOM hook above
  // exists by the time this runs. Wire the controls first so they are
  // live, then initialize: restore state, apply the stored theme, and
  // render saved transactions, balance, monthly spending, warning state,
  // chart, and legend on first paint without a reload.
  wireEvents();
  init();
})();
