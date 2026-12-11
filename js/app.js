// Expense & Budget Visualizer App Logic

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'ebv_transactions';
let transactions = [];

// ---------------------------------------------------------------------------
// Storage functions (Tasks 13 & 14)
// ---------------------------------------------------------------------------

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    transactions = raw ? JSON.parse(raw) : [];
  } catch (e) {
    transactions = [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    // localStorage unavailable — continue in-memory only
  }
}

// ---------------------------------------------------------------------------
// Derived state helpers (Tasks 15 & 16)
// ---------------------------------------------------------------------------

function getTotalBalance() {
  return transactions.reduce((acc, t) => acc + t.amount, 0);
}

function getCategoryTotals() {
  return transactions.reduce(
    (acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    },
    { Food: 0, Transport: 0, Fun: 0 }
  );
}

// ---------------------------------------------------------------------------
// Mutators (Tasks 17 & 18)
// ---------------------------------------------------------------------------

/**
 * deleteTransaction — removes a transaction by id from the in-memory array,
 * persists the updated array to localStorage, and re-renders the UI.
 *
 * @param {string} id - The transaction id to remove
 *
 * Requirements: 2.4, 5.2
 */
function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  renderAll();
}

/**
 * addTransaction — builds a new transaction object, appends it to the
 * in-memory array, persists to localStorage, and re-renders the UI.
 *
 * @param {string} name      - Item name (non-empty, pre-validated)
 * @param {number} amount    - Positive monetary amount (pre-validated)
 * @param {string} category  - One of 'Food' | 'Transport' | 'Fun'
 */
function addTransaction(name, amount, category) {
  const now = Date.now();
  const transaction = {
    id: now.toString(),
    name: name,
    amount: amount,
    category: category,
    createdAt: now,
  };

  transactions.push(transaction);
  saveTransactions();
  renderAll();
}

// ---------------------------------------------------------------------------
// Render functions (Tasks 20–23)
// ---------------------------------------------------------------------------

// chart holds the Chart.js instance created by initChart() (Task 24).
// Declared here so renderChart() can reference it; assigned later.
let chart = null;

/**
 * renderBalance — reads getTotalBalance() and writes the formatted value
 * into #balance-amount using Intl.NumberFormat.
 *
 * When no transactions exist the total is 0, displayed as "0.00"
 * (Requirement 3.4).
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4
 */
function renderBalance() {
  const total = getTotalBalance();
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(total);
  document.getElementById('balance-amount').textContent = formatted;
}

/**
 * renderTransactionList — clears and rebuilds #transaction-list.
 *
 * When transactions[] is empty, inserts a single empty-state <p> element
 * (Requirement 2.5).  Otherwise renders one .transaction-item <div> per
 * transaction in reverse-chronological order (most recent first) with:
 *   - .transaction-name  : the item name
 *   - .transaction-category[data-category] : category badge
 *   - .transaction-amount : Intl-formatted amount
 *   - .delete-btn[data-id] : delete button
 *
 * The delete button carries a data-id attribute read by the delegated click
 * handler on #transaction-list (Task 26).
 *
 * Requirements: 2.1, 2.2, 2.3, 2.5
 */
function renderTransactionList() {
  const listEl = document.getElementById('transaction-list');
  listEl.innerHTML = '';

  if (transactions.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No expenses added yet.';
    listEl.appendChild(empty);
    return;
  }

  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Reverse a shallow copy so the original array order (oldest→newest) is
  // preserved for getTotalBalance() / getCategoryTotals() while the UI shows
  // newest first (Requirement 2.1).
  const reversed = transactions.slice().reverse();

  reversed.forEach(function (t) {
    const item = document.createElement('div');
    item.className = 'transaction-item';

    const name = document.createElement('span');
    name.className = 'transaction-name';
    name.textContent = t.name;

    const badge = document.createElement('span');
    badge.className = 'transaction-category';
    badge.dataset.category = t.category;
    badge.textContent = t.category;

    const amount = document.createElement('span');
    amount.className = 'transaction-amount';
    amount.textContent = formatter.format(t.amount);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.dataset.id = t.id;
    deleteBtn.setAttribute('aria-label', 'Delete ' + t.name);
    deleteBtn.textContent = '✕';

    item.appendChild(name);
    item.appendChild(badge);
    item.appendChild(amount);
    item.appendChild(deleteBtn);
    listEl.appendChild(item);
  });
}

/**
 * renderChart — updates the pie chart with current category totals.
 *
 * Reads getCategoryTotals() and pushes [Food, Transport, Fun] into the
 * Chart.js dataset, then calls chart.update() to repaint.  When no
 * transactions exist all values are 0, which Chart.js renders as a neutral
 * placeholder (Requirement 4.5).
 *
 * Requirements: 4.2, 4.3, 4.5
 */
function renderChart() {
  if (!chart) return; // guard: chart not yet initialised

  const totals = getCategoryTotals();
  chart.data.datasets[0].data = [totals.Food, totals.Transport, totals.Fun];
  chart.update();
}

/**
 * renderAll — single entry point for re-rendering the full UI after any
 * state mutation (add or delete transaction) or on initial page load.
 *
 * Calls the three render functions in order:
 *   1. renderBalance()         — updates Total Balance display (Req 3.2, 3.3)
 *   2. renderTransactionList() — rebuilds the transaction list (Req 2.1–2.5)
 *   3. renderChart()           — updates pie chart segments (Req 4.2, 4.3)
 *
 * Requirements: 3.2, 3.3, 4.2, 4.3
 */
function renderAll() {
  renderBalance();
  renderTransactionList();
  renderChart();
}

// ---------------------------------------------------------------------------
// Validation (Task 19)
// ---------------------------------------------------------------------------

/**
 * validateForm — validates the three form field values before a transaction
 * is created.  Rules are checked in order; the first failing rule returns its
 * error message.  Returns null when all checks pass.
 *
 * @param {string} name       - Raw value from the Item Name text input
 * @param {string} amountStr  - Raw value from the Amount number input
 * @param {string} category   - Raw value from the Category select
 * @returns {string|null}     - Error message, or null on success
 *
 * Requirements: 1.4, 1.5
 */
function validateForm(name, amountStr, category) {
  if (!name.trim()) {
    return 'Item name is required';
  }

  const VALID_CATEGORIES = ['Food', 'Transport', 'Fun'];
  if (!VALID_CATEGORIES.includes(category)) {
    return 'Please select a valid category';
  }

  const amount = parseFloat(amountStr);
  if (!isFinite(amount)) {
    return 'Amount must be a number';
  }

  if (amount <= 0) {
    return 'Amount must be greater than zero';
  }

  return null;
}

// ---------------------------------------------------------------------------
// Chart initialisation (Task 24)
// ---------------------------------------------------------------------------

/**
 * initChart — creates the Chart.js pie chart on #expense-chart.
 *
 * Guards against a missing Chart.js CDN: when the global `Chart` constructor
 * is not defined (CDN failed to load), the function reveals #chart-fallback
 * and returns without attempting to create a chart instance.
 *
 * Requirements: 4.1, 4.4, 4.5
 */
function initChart() {
  if (typeof Chart === 'undefined') {
    const fallback = document.getElementById('chart-fallback');
    if (fallback) fallback.hidden = false;
    return;
  }

  const ctx = document.getElementById('expense-chart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Food', 'Transport', 'Fun'],
      datasets: [
        {
          data: [0, 0, 0],
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Event Handlers (Tasks 25, 26, 27)
// ---------------------------------------------------------------------------

/**
 * Submit handler for #expense-form (Task 25).
 *
 * 1. Prevents default form submission.
 * 2. Reads Item Name, Amount, and Category from their fields.
 * 3. Passes them to validateForm().
 * 4. On failure: populates #form-error and makes it visible.
 * 5. On success: hides #form-error, calls addTransaction(), resets the form.
 *
 * Requirements: 1.3, 1.4, 1.5
 */
document.addEventListener('DOMContentLoaded', function () {
  // Task 27 — bootstrap sequence: hydrate state, initialise chart, render UI
  loadTransactions();
  initChart();
  renderAll();

  const form = document.getElementById('expense-form');
  const formError = document.getElementById('form-error');

  /**
   * Delegated click handler for #transaction-list (Task 26).
   *
   * Uses event.target.closest('[data-id]') so clicks anywhere inside a delete
   * button (or its children) are caught reliably.  When a matching element is
   * found its data-id value is passed to deleteTransaction().
   *
   * Requirements: 2.4
   */
  const transactionList = document.getElementById('transaction-list');
  transactionList.addEventListener('click', function (event) {
    const target = event.target.closest('[data-id]');
    if (target) {
      deleteTransaction(target.dataset.id);
    }
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const name = document.getElementById('item-name').value;
    const amountStr = document.getElementById('amount').value;
    const category = document.getElementById('category').value;

    const error = validateForm(name, amountStr, category);

    if (error) {
      formError.textContent = error;
      formError.hidden = false;
      return;
    }

    formError.hidden = true;
    formError.textContent = '';

    addTransaction(name.trim(), parseFloat(amountStr), category);
    form.reset();
  });
});
