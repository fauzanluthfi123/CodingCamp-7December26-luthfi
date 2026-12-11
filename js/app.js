(function () {
  let transactions = [];
  let chartInstance = null;

  function saveToStorage() {
    try {
      localStorage.setItem('expense_transactions', JSON.stringify(transactions));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }

  function loadFromStorage() {
    try {
      const parsed = JSON.parse(localStorage.getItem('expense_transactions'));
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function validateForm(name, amount) {
    if (name.trim() === '') {
      return 'Item name is required.';
    }
    if (!isFinite(Number(amount)) || Number(amount) <= 0) {
      return 'Please enter a valid positive amount.';
    }
    return null;
  }

  function renderBalance() {
    var total = transactions.reduce(function (sum, t) {
      return sum + t.amount;
    }, 0);
    var el = document.getElementById('balance-amount');
    if (el) {
      el.textContent = total.toLocaleString();
    }
  }

  function renderTransactionList() {
    var list = document.getElementById('transaction-list');
    if (!list) return;

    list.innerHTML = '';

    transactions.forEach(function (t) {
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
      deleteBtn.setAttribute('data-delete-id', t.id);
      deleteBtn.textContent = '×';

      li.appendChild(nameSpan);
      li.appendChild(badge);
      li.appendChild(amountSpan);
      li.appendChild(deleteBtn);

      list.appendChild(li);
    });
  }

  function getChartData() {
    var CATEGORIES = [
      { name: 'Food',      color: '#f59e0b' },
      { name: 'Transport', color: '#3b82f6' },
      { name: 'Fun',       color: '#10b981' }
    ];

    var totals = { Food: 0, Transport: 0, Fun: 0 };
    transactions.forEach(function (t) {
      if (totals.hasOwnProperty(t.category)) {
        totals[t.category] += t.amount;
      }
    });

    var labels = [];
    var data = [];
    var backgroundColor = [];

    CATEGORIES.forEach(function (cat) {
      if (totals[cat.name] > 0) {
        labels.push(cat.name);
        data.push(totals[cat.name]);
        backgroundColor.push(cat.color);
      }
    });

    return {
      labels: labels,
      datasets: [{ data: data, backgroundColor: backgroundColor }]
    };
  }

  function deleteTransaction(id) {
    transactions = transactions.filter(function (t) { return t.id !== id; });
    saveToStorage();
    renderTransactionList();
    renderBalance();
    renderChart();
  }

  function clearForm() {
    document.getElementById('item-name').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('category').selectedIndex = 0;
    document.getElementById('error-msg').classList.remove('error-visible');
  }

  function renderChart() {
    if (typeof window.Chart === 'undefined') {
      var section = document.getElementById('chart-section');
      if (section) {
        section.classList.add('chart-hidden');
      }
      return;
    }

    var newData = getChartData();

    if (chartInstance !== null) {
      chartInstance.data = newData;
      chartInstance.update();
    } else {
      chartInstance = new window.Chart(document.getElementById('spending-chart'), {
        type: 'pie',
        data: newData,
        options: { responsive: true }
      });
    }
  }

  function addTransaction(name, amount, category) {
    var id = Date.now() + '-' + Math.floor(Math.random() * 10000);
    transactions.push({ id: id, name: name, amount: Number(amount), category: category });
    saveToStorage();
    renderTransactionList();
    renderBalance();
    renderChart();
  }

  document.getElementById('transaction-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var name = document.getElementById('item-name').value;
    var amount = document.getElementById('amount').value;
    var category = document.getElementById('category').value;
    var error = validateForm(name, amount);
    if (error) {
      var errorMsg = document.getElementById('error-msg');
      errorMsg.textContent = error;
      errorMsg.classList.add('error-visible');
    } else {
      addTransaction(name, amount, category);
      clearForm();
    }
  });

  // Task 5.5 – delegated delete listener (Requirement 2.3)
  document.getElementById('transaction-list').addEventListener('click', function (event) {
    var target = event.target.closest('[data-delete-id]');
    if (target) {
      deleteTransaction(target.getAttribute('data-delete-id'));
    }
  });

  // Task 6.1 – initialise app state from storage (Requirements 2.4, 5.3)
  function init() {
    transactions = loadFromStorage();
    renderTransactionList();
    renderBalance();
    renderChart();
  }

  init();
})();
