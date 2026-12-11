(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────────
  var transactions = [];
  var chartInstance = null;
  var sortOrder = 'default';   // 'default' | 'amount-desc' | 'amount-asc' | 'category-az'

  // Returns today's month string as "YYYY-MM"
  function currentYearMonth() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    return y + '-' + m;
  }

  // ── Storage ────────────────────────────────────────────────────────────────
  function saveToStorage() {
    try {
      localStorage.setItem('expense_transactions', JSON.stringify(transactions));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }

  function loadFromStorage() {
    try {
      var parsed = JSON.parse(localStorage.getItem('expense_transactions'));
      if (!Array.isArray(parsed)) return [];
      // Migration: assign current month to any transaction missing a date field
      var fallback = currentYearMonth();
      return parsed.map(function (t) {
        if (!t.date) {
          return Object.assign({}, t, { date: fallback });
        }
        return t;
      });
    } catch (e) {
      return [];
    }
  }

  // ── Theme ──────────────────────────────────────────────────────────────────
  var THEME_KEY = 'expense_theme';

  function applyTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = isDark ? '☀️' : '🌙';

    // Update Chart.js label/legend colours to stay readable in both modes
    if (chartInstance) {
      var labelColour = isDark ? '#f1f5f9' : '#1e293b';
      chartInstance.options.plugins.legend.labels.color = labelColour;
      chartInstance.update();
    }
  }

  function initTheme() {
    var saved = localStorage.getItem(THEME_KEY);
    var isDark = saved === 'dark';
    applyTheme(isDark);

    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var nowDark = document.body.classList.contains('dark');
      var next = !nowDark;
      try { localStorage.setItem(THEME_KEY, next ? 'dark' : 'light'); } catch (e) { /* silent */ }
      applyTheme(next);
    });
  }

  // ── Validation ─────────────────────────────────────────────────────────────
  function validateForm(name, amount) {
    if (name.trim() === '') return 'Item name is required.';
    if (!isFinite(Number(amount)) || Number(amount) <= 0) {
      return 'Please enter a valid positive amount.';
    }
    return null;
  }

  // ── Sorted view ────────────────────────────────────────────────────────────
  // Returns a copy of transactions sorted per sortOrder. Original array is untouched.
  function getSortedTransactions() {
    var arr = transactions.slice();
    if (sortOrder === 'amount-desc') {
      arr.sort(function (a, b) { return b.amount - a.amount; });
    } else if (sortOrder === 'amount-asc') {
      arr.sort(function (a, b) { return a.amount - b.amount; });
    } else if (sortOrder === 'category-az') {
      arr.sort(function (a, b) { return a.category.localeCompare(b.category); });
    } else {
      // 'default' — newest first (highest Date.now() prefix)
      arr.sort(function (a, b) {
        var aTs = parseInt(a.id.split('-')[0], 10);
        var bTs = parseInt(b.id.split('-')[0], 10);
        return bTs - aTs;
      });
    }
    return arr;
  }

  // ── Render: Balance ────────────────────────────────────────────────────────
  function renderBalance() {
    var total = transactions.reduce(function (sum, t) { return sum + t.amount; }, 0);
    var el = document.getElementById('balance-amount');
    if (el) el.textContent = total.toLocaleString();
  }

  // ── Render: Transaction list ───────────────────────────────────────────────
  function renderTransactionList() {
    var list = document.getElementById('transaction-list');
    if (!list) return;
    list.innerHTML = '';

    getSortedTransactions().forEach(function (t) {
      var li = document.createElement('li');

      var nameSpan = document.createElement('span');
      nameSpan.className = 'item-name';
      nameSpan.textContent = t.name;

      var badge = document.createElement('span');
      badge.className = 'category-badge ' + t.category.toLowerCase();
      badge.textContent = t.category;

      var amountSpan = document.createElement('span');
      amountSpan.className = 'item-amount';
      amountSpan.textContent = t.amount.toLocaleString();

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete';
      deleteBtn.type = 'button';
      // Store the actual transaction id — not the sorted position — so delete always works
      deleteBtn.setAttribute('data-delete-id', t.id);
      deleteBtn.textContent = '×';

      li.appendChild(nameSpan);
      li.appendChild(badge);
      li.appendChild(amountSpan);
      li.appendChild(deleteBtn);

      list.appendChild(li);
    });
  }

  // ── Render: Chart ──────────────────────────────────────────────────────────
  function getChartData() {
    var CATEGORIES = [
      { name: 'Food',      color: '#f59e0b' },
      { name: 'Transport', color: '#3b82f6' },
      { name: 'Fun',       color: '#10b981' }
    ];

    var totals = { Food: 0, Transport: 0, Fun: 0 };
    transactions.forEach(function (t) {
      if (totals.hasOwnProperty(t.category)) totals[t.category] += t.amount;
    });

    var labels = [], data = [], backgroundColor = [];
    CATEGORIES.forEach(function (cat) {
      if (totals[cat.name] > 0) {
        labels.push(cat.name);
        data.push(totals[cat.name]);
        backgroundColor.push(cat.color);
      }
    });

    return { labels: labels, datasets: [{ data: data, backgroundColor: backgroundColor }] };
  }

  function renderChart() {
    if (typeof window.Chart === 'undefined') {
      var section = document.getElementById('chart-section');
      if (section) section.classList.add('chart-hidden');
      return;
    }

    var isDark = document.body.classList.contains('dark');
    var labelColour = isDark ? '#f1f5f9' : '#1e293b';
    var newData = getChartData();

    if (chartInstance !== null) {
      chartInstance.data = newData;
      chartInstance.options.plugins.legend.labels.color = labelColour;
      chartInstance.update();
    } else {
      chartInstance = new window.Chart(document.getElementById('spending-chart'), {
        type: 'pie',
        data: newData,
        options: {
          responsive: true,
          plugins: {
            legend: {
              labels: { color: labelColour }
            }
          }
        }
      });
    }
  }

  // ── Render: Monthly summary ────────────────────────────────────────────────
  function renderMonthlySummary(ym) {
    // ym is a "YYYY-MM" string
    var filtered = transactions.filter(function (t) { return t.date === ym; });

    var total = filtered.reduce(function (sum, t) { return sum + t.amount; }, 0);
    var totalEl = document.getElementById('monthly-total');
    if (totalEl) totalEl.textContent = total.toLocaleString();

    var breakdownList = document.getElementById('monthly-breakdown');
    if (!breakdownList) return;
    breakdownList.innerHTML = '';

    var CATEGORIES = ['Food', 'Transport', 'Fun'];
    var totals = { Food: 0, Transport: 0, Fun: 0 };
    filtered.forEach(function (t) {
      if (totals.hasOwnProperty(t.category)) totals[t.category] += t.amount;
    });

    var hasAny = false;
    CATEGORIES.forEach(function (cat) {
      if (totals[cat] > 0) {
        hasAny = true;
        var li = document.createElement('li');

        var nameSpan = document.createElement('span');
        nameSpan.className = 'cat-name';
        nameSpan.textContent = cat;

        var amtSpan = document.createElement('span');
        amtSpan.className = 'cat-amount';
        amtSpan.textContent = totals[cat].toLocaleString();

        li.appendChild(nameSpan);
        li.appendChild(amtSpan);
        breakdownList.appendChild(li);
      }
    });

    if (!hasAny) {
      var empty = document.createElement('li');
      empty.style.color = 'var(--color-muted)';
      empty.style.fontStyle = 'italic';
      empty.textContent = 'No transactions for this month.';
      breakdownList.appendChild(empty);
    }
  }

  // ── Mutations ──────────────────────────────────────────────────────────────
  function addTransaction(name, amount, category) {
    var id = Date.now() + '-' + Math.floor(Math.random() * 10000);
    transactions.push({
      id: id,
      name: name,
      amount: Number(amount),
      category: category,
      date: currentYearMonth()
    });
    saveToStorage();
    renderTransactionList();
    renderBalance();
    renderChart();
    var monthSel = document.getElementById('month-select');
    renderMonthlySummary(monthSel ? monthSel.value : currentYearMonth());
  }

  function deleteTransaction(id) {
    transactions = transactions.filter(function (t) { return t.id !== id; });
    saveToStorage();
    renderTransactionList();
    renderBalance();
    renderChart();
    var monthSel = document.getElementById('month-select');
    renderMonthlySummary(monthSel ? monthSel.value : currentYearMonth());
  }

  function clearForm() {
    document.getElementById('item-name').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('category').selectedIndex = 0;
    document.getElementById('error-msg').classList.remove('error-visible');
  }

  // ── Event wiring ───────────────────────────────────────────────────────────
  document.getElementById('transaction-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var name     = document.getElementById('item-name').value;
    var amount   = document.getElementById('amount').value;
    var category = document.getElementById('category').value;
    var error    = validateForm(name, amount);
    if (error) {
      var errorMsg = document.getElementById('error-msg');
      errorMsg.textContent = error;
      errorMsg.classList.add('error-visible');
    } else {
      addTransaction(name, amount, category);
      clearForm();
    }
  });

  document.getElementById('transaction-list').addEventListener('click', function (event) {
    var target = event.target.closest('[data-delete-id]');
    if (target) deleteTransaction(target.getAttribute('data-delete-id'));
  });

  document.getElementById('sort-select').addEventListener('change', function () {
    sortOrder = this.value;
    renderTransactionList();
  });

  document.getElementById('month-select').addEventListener('change', function () {
    renderMonthlySummary(this.value);
  });

  // ── Init ───────────────────────────────────────────────────────────────────
  function init() {
    transactions = loadFromStorage();

    // Set the month picker to the current month
    var monthSel = document.getElementById('month-select');
    if (monthSel) monthSel.value = currentYearMonth();

    initTheme();
    renderTransactionList();
    renderBalance();
    renderChart();
    renderMonthlySummary(currentYearMonth());
  }

  init();
})();
