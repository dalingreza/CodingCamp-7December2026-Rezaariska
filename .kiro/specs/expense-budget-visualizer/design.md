# Design Document

## Overview

The Expense & Budget Visualizer is a zero-dependency single-page application delivered as three files: `index.html`, `css/style.css`, and `js/app.js`. Chart.js is loaded from a CDN. All state lives in a single in-memory array that is mirrored to `localStorage` after every mutation. The UI is re-rendered synchronously from that array whenever state changes, keeping the Total Balance, Transaction List, and Pie Chart always in sync.

### Key Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Charting library | Chart.js v4 (CDN) | Minimal setup, pie chart support, responsive canvas |
| State management | Single in-memory array + localStorage | No framework needed; simple and fast for this data volume |
| Rendering strategy | Full re-render on every state change | Avoids diffing complexity; transaction count stays small |
| ID generation | `Date.now()` string | Unique enough for client-only data with no concurrency |
| Currency formatting | `Intl.NumberFormat` | Built-in, locale-aware, zero extra code |
| Layout | CSS Flexbox + media query | Native, mobile-first, no grid library required |

---

## Architecture

The app follows a **unidirectional data flow**:

```mermaid
flowchart LR
    User -->|fills form / clicks delete| EventHandlers
    EventHandlers -->|validate & mutate| State["State Array\n(transactions[])"]
    State -->|persist| LocalStorage
    State -->|render| UI["UI\n(Balance · List · Chart)"]
```

On page load, state is hydrated from LocalStorage, then the UI is rendered once. Every user action calls a mutator, which persists the new state and calls the render pipeline.

---

## File Structure

```
index.html          ← single HTML entry point; loads CSS and JS
css/
  style.css         ← all styling; mobile-first responsive
js/
  app.js            ← all application logic
```

---

## Components and Interfaces

### 1. HTML Skeleton (`index.html`)

Five top-level sections inside `<main>`:

| Section | `id` | Purpose |
|---|---|---|
| Header | `#header` | App title |
| Balance card | `#balance-section` | Displays Total Balance |
| Input form | `#expense-form` | Add-transaction form |
| Transaction list | `#transaction-list` | Scrollable expense history |
| Chart container | `#chart-section` | Pie chart canvas |

The `<canvas id="expense-chart">` element lives inside `#chart-section`. Chart.js is loaded via CDN `<script>` tag before `js/app.js`.

### 2. State Module (`app.js` — data layer)

```js
// In-memory state
let transactions = [];          // Transaction[]

// Transaction shape
{
  id: string,                   // Date.now().toString()
  name: string,                 // Item Name
  amount: number,               // positive float
  category: 'Food' | 'Transport' | 'Fun',
  createdAt: number             // Unix timestamp ms
}

// Storage key
const STORAGE_KEY = 'ebv_transactions';
```

**Functions:**

| Function | Signature | Description |
|---|---|---|
| `loadTransactions()` | `() → void` | Reads `localStorage[STORAGE_KEY]`, parses JSON, sets `transactions[]` |
| `saveTransactions()` | `() → void` | Serialises `transactions[]` to `localStorage[STORAGE_KEY]` |
| `addTransaction(name, amount, category)` | `() → void` | Pushes new transaction, saves, re-renders |
| `deleteTransaction(id)` | `(string) → void` | Filters by id, saves, re-renders |
| `getCategoryTotals()` | `() → { Food, Transport, Fun }` | Reduces transactions to per-category sums |
| `getTotalBalance()` | `() → number` | Sums all transaction amounts |

### 3. Validation Module (`app.js` — validation layer)

| Function | Signature | Returns |
|---|---|---|
| `validateForm(name, amount, category)` | `(string, string, string) → string \| null` | Error message string on failure, `null` on success |

Rules checked in order:
1. `name.trim()` is non-empty
2. `category` is one of the three valid values
3. `amount` parses to a finite number
4. `amount > 0`

### 4. Render Module (`app.js` — UI layer)

| Function | Description | Satisfies |
|---|---|---|
| `renderBalance()` | Updates `#balance-amount` text with `Intl.NumberFormat` formatted total | Req 3 |
| `renderTransactionList()` | Clears and rebuilds `#transaction-list` innerHTML; shows empty-state `<p>` when array is empty | Req 2 |
| `renderChart()` | Calls `chart.data.datasets[0].data = [...]` and `chart.update()` on the Chart.js instance; passes `[0,0,0]` and a placeholder label when empty | Req 4 |
| `renderAll()` | Calls `renderBalance()`, `renderTransactionList()`, `renderChart()` in sequence | Req 2–4 |

### 5. Event Handlers (`app.js` — controller layer)

| Event | Element | Handler logic |
|---|---|---|
| `submit` | `#expense-form` | Prevent default → read fields → `validateForm` → show/hide error → `addTransaction` → clear fields |
| `click` (delegated) | `#transaction-list` | Check `event.target.dataset.id` → `deleteTransaction(id)` |
| `DOMContentLoaded` | `document` | `loadTransactions()` → `initChart()` → `renderAll()` |

### 6. Chart Initialisation (`app.js`)

```js
function initChart() {
  const ctx = document.getElementById('expense-chart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Food', 'Transport', 'Fun'],
      datasets: [{
        data: [0, 0, 0],
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}
```

Chart.js is updated in place (mutating `data` and calling `.update()`) rather than destroyed and re-created to avoid canvas flickering.

---

## Data Models

```
localStorage key: "ebv_transactions"
value: JSON array of Transaction objects

[
  {
    "id": "1702123456789",
    "name": "Lunch",
    "amount": 45000,
    "category": "Food",
    "createdAt": 1702123456789
  },
  ...
]
```

An empty array `[]` is written on first use. On parse failure (corrupted data), the app falls back to `[]` and overwrites the corrupted entry.

---

## UI Layout

### Mobile (< 600 px) — single column

```
┌─────────────────────────┐
│   Expense & Budget      │  ← header
├─────────────────────────┤
│   Total Spent           │
│   Rp 0.00               │  ← balance card
├─────────────────────────┤
│   Item Name  [________] │
│   Amount     [________] │
│   Category   [▼ Food  ] │
│   [+ Add Expense]       │  ← input form
├─────────────────────────┤
│   History               │
│   ┌─────────────────┐   │
│   │ Lunch   Rp45k 🍔│   │
│   │              [✕]│   │
│   └─────────────────┘   │  ← transaction list
├─────────────────────────┤
│        [Pie Chart]      │  ← chart
└─────────────────────────┘
```

### Desktop (≥ 600 px) — two-column

Left column: Input Form + Transaction List  
Right column: Balance Card + Pie Chart

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Empty field on submit | Inline error message shown below form; form not submitted |
| Non-positive amount | Inline error message shown below form; form not submitted |
| LocalStorage unavailable | `try/catch` around read/write; app works in-memory for the session, silent degradation |
| Corrupted LocalStorage JSON | `JSON.parse` inside `try/catch`; fallback to empty array |
| Chart.js CDN unavailable | Console error; chart section shows a fallback `<p>` message; rest of app functions normally |

---

## Testing Strategy

No test framework is required (NFR-1). The following manual test cases cover the acceptance criteria:

| Test ID | Scenario | Expected Result |
|---|---|---|
| T-01 | Submit form with all valid fields | Transaction appears at top of list; balance updates; chart updates |
| T-02 | Submit form with empty Item Name | Error message shown; list unchanged |
| T-03 | Submit form with Amount = 0 | Error message shown; list unchanged |
| T-04 | Submit form with Amount = -5 | Error message shown; list unchanged |
| T-05 | Delete a transaction | Item removed from list; balance and chart recalculate |
| T-06 | Add transactions across all 3 categories | Pie chart shows 3 distinct segments |
| T-07 | Reload page after adding transactions | All transactions reappear; balance and chart match |
| T-08 | Delete all transactions | Empty-state message shown; balance = 0.00; chart empty |
| T-09 | View on 375 px wide viewport | No horizontal scroll; all elements reachable |
| T-10 | View on 1280 px wide viewport | Two-column layout active; chart visible alongside form |

These tests are exercised manually in Chrome DevTools device toolbar.

---

## Correctness Properties

The app's logic is primarily CRUD with derived display state. Full property-based testing is not warranted; manual example tests (T-01 through T-10) are the primary validation strategy. One invariant is verifiable as a property:

### Property 1: Balance equals sum of transaction amounts

For any sequence of add and delete operations, the displayed Total Balance must always equal the arithmetic sum of the `amount` fields of all transactions currently in state.

**Universal statement:** For all non-empty arrays of transactions `T`, `getTotalBalance(T) === T.reduce((acc, t) => acc + t.amount, 0)`.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

> This property is verified manually via test cases T-01, T-05, T-07, T-08. Because the function is a simple array reduction with no branching, example tests provide equivalent coverage to a property-based run.
