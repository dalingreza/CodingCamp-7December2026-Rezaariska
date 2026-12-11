# Implementation Plan: Expense & Budget Visualizer

## Overview

Build the app in ordered steps moving from scaffolding through HTML structure, CSS styling, JavaScript logic, and manual verification. Each task maps to one or more acceptance criteria. The dependency graph enforces the correct build order.

## Tasks

- [x] 1. Create project files — `index.html`, `css/style.css`, and `js/app.js` with HTML5 boilerplate, viewport meta tag, CDN `<script>` for Chart.js v4, and a deferred `<script>` for `js/app.js`.
  - _Requirements: 6.3, 7.1, 7.2_

- [x] 2. Add HTML header element with the app title.
  - _Requirements: 1.1_

- [x] 3. Add `#balance-section` card with a label and `<span id="balance-amount">` placeholder.
  - _Requirements: 3.1_

- [x] 4. Add `<form id="expense-form">` with text input for Item Name, number input for Amount, `<select>` with Food / Transport / Fun options, submit button, and hidden `<p id="form-error">`.
  - _Requirements: 1.1, 1.2_

- [x] 5. Add `<section id="transaction-list">` for dynamically rendered transaction items.
  - _Requirements: 2.1, 2.5_

- [x] 6. Add `<section id="chart-section">` with `<canvas id="expense-chart">` and hidden `<p id="chart-fallback">`.
  - _Requirements: 4.1, 4.5_

- [x] 7. Write CSS reset and base rules — `box-sizing: border-box`, body font, background colour, and CSS custom properties for category colours and primary accent.
  - _Requirements: NFR-3_

- [x] 8. Write mobile single-column layout styles for header, balance card, form, transaction list, and chart section (screens < 600 px, no horizontal scroll).
  - _Requirements: 6.1_

- [x] 9. Set minimum height of 44 px on all interactive elements (inputs, select, buttons).
  - _Requirements: 6.2_

- [x] 10. Style transaction list items as flex rows with name, category badge, amount, and delete button; add `max-height` and `overflow-y: auto` on the list container.
  - _Requirements: 2.2, 2.3_

- [x] 11. Style the error message element with red text and a `.hidden` utility class.
  - _Requirements: 1.4, 1.5_

- [x] 12. Add `@media (min-width: 600px)` block for two-column desktop layout — form and list on the left; balance card and chart on the right.
  - _Requirements: 6.1_

- [x] 13. Implement `loadTransactions()` — parse `localStorage[STORAGE_KEY]`, fall back to `[]` on any error, store result in `transactions[]`.
  - _Requirements: 5.3_

- [x] 14. Implement `saveTransactions()` — serialise `transactions[]` to `localStorage[STORAGE_KEY]` inside a `try/catch`.
  - _Requirements: 5.1, 5.2_

- [x] 15. Implement `getTotalBalance()` — reduce `transactions[]` summing `amount` fields; return `0` for empty array.
  - _Requirements: 3.1, 3.4_

- [x] 16. Implement `getCategoryTotals()` — reduce `transactions[]` into `{ Food: 0, Transport: 0, Fun: 0 }`.
  - _Requirements: 4.1_

- [x] 17. Implement `addTransaction(name, amount, category)` — build transaction object with `id: Date.now().toString()`, push to `transactions[]`, call `saveTransactions()`, call `renderAll()`.
  - _Requirements: 1.3, 5.1_

- [x] 18. Implement `deleteTransaction(id)` — filter `transactions[]` by id, call `saveTransactions()`, call `renderAll()`.
  - _Requirements: 2.4, 5.2_

- [x] 19. Implement `validateForm(name, amountStr, category)` — check non-empty trimmed name, valid category, finite parsed amount, and amount > 0; return error string on first failing check or `null` on success.
  - _Requirements: 1.4, 1.5_

- [x] 20. Implement `renderBalance()` — call `getTotalBalance()`, format with `Intl.NumberFormat`, update `#balance-amount` text content.
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 21. Implement `renderTransactionList()` — clear `#transaction-list`; show empty-state `<p>` when empty; otherwise build a `<div>` per transaction in reverse order with name, category badge, formatted amount, and `<button data-id="...">`.
  - _Requirements: 2.1, 2.2, 2.3, 2.5_

- [x] 22. Implement `renderChart()` — call `getCategoryTotals()`, update `chart.data.datasets[0].data` with `[Food, Transport, Fun]` totals, call `chart.update()`.
  - _Requirements: 4.2, 4.3, 4.5_

- [x] 23. Implement `renderAll()` — call `renderBalance()`, `renderTransactionList()`, and `renderChart()` in sequence.
  - _Requirements: 3.2, 3.3, 4.2, 4.3_

- [x] 24. Implement `initChart()` — initialise Chart.js pie chart on `#expense-chart` with labels `['Food', 'Transport', 'Fun']`, initial data `[0, 0, 0]`, background colours `['#FF6384', '#36A2EB', '#FFCE56']`, `responsive: true`, legend at bottom. Guard with `typeof Chart === 'undefined'` check to show `#chart-fallback` when CDN is unavailable.
  - _Requirements: 4.1, 4.4, 4.5_

- [x] 25. Wire `submit` event on `#expense-form` — prevent default, read fields, call `validateForm`, toggle `#form-error`, on success call `addTransaction` and reset form.
  - _Requirements: 1.3, 1.4, 1.5_

- [x] 26. Wire delegated `click` event on `#transaction-list` — read `event.target.closest('[data-id]')`, call `deleteTransaction(id)` when found.
  - _Requirements: 2.4_

- [x] 27. Wire `DOMContentLoaded` event — call `loadTransactions()`, `initChart()`, then `renderAll()`.
  - _Requirements: 5.3_

- [x] 28. Manual browser verification — open `index.html` in Chrome, Firefox, Edge, and Safari; confirm no console errors on load.
  - _Requirements: 7.3_

- [x] 29. Execute manual test cases T-01 through T-10 from the design Testing Strategy; confirm all pass.
  - _Requirements: 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 6.1, 6.2_

## Notes

- Task 1 must complete before all other tasks.
- HTML tasks (2–6) must complete before CSS and JavaScript tasks can be properly tested.
- CSS tasks (7–12) and JavaScript state tasks (13–19) can proceed in parallel once HTML is in place.
- Render functions (20–23) depend on state functions (13–19) and validation (19).
- Chart init and event wiring (24–27) depend on the render functions.
- Manual verification (28–29) is the final wave.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2", "3", "4", "5", "6"] },
    { "id": 2, "tasks": ["7", "13", "14"] },
    { "id": 3, "tasks": ["8", "9", "10", "11", "15", "16"] },
    { "id": 4, "tasks": ["12", "17", "18", "19"] },
    { "id": 5, "tasks": ["20", "21", "22"] },
    { "id": 6, "tasks": ["23"] },
    { "id": 7, "tasks": ["24", "25", "26", "27"] },
    { "id": 8, "tasks": ["28", "29"] }
  ]
}
```
