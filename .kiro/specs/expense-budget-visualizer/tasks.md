# Implementation Plan: Expense & Budget Visualizer

## Overview

Build the entire client-side application in seven ordered waves. Waves 0–1 establish the file skeleton and open the two parallel implementation tracks (HTML/CSS and JS). Waves 2–5 fill in CSS components, all JS logic layers, and wire up event listeners. Wave 6 is a manual browser verification pass across all four required browsers.

## Tasks

- [x] 1. Scaffold project file structure
  - [x] 1.1. Create `index.html` at the workspace root with the full HTML skeleton: `<header>`, `<main>` containing `#balance`, `#form-section` (with `#transaction-form`, `#item-name`, `#amount`, `#category`, submit button, and `#error-msg`), `#chart-section` (with `<canvas id="spending-chart">`), and `#list-section` (with `<ul id="transaction-list">`)
    _Requirements: 1.1, 2.1, 3.1, 4.1_
  - [x] 1.2. Add a `<link>` tag in `<head>` pointing to `css/style.css` and a `<script defer src="js/app.js">` tag at the end of `<body>`
    _Requirements: 6.1, 6.3_
  - [x] 1.3. Add the Chart.js 4 CDN `<script>` tag in `<head>` before `app.js` so `window.Chart` is available when `app.js` executes
    _Requirements: 6.4_
  - [x] 1.4. Create the `css/` directory and an empty `css/style.css` file; create the `js/` directory and an empty `js/app.js` file
    _Requirements: 6.3_

- [x] 2. Implement CSS — reset, variables, and layout
  - [x] 2.1. Write the Reset & Variables section in `css/style.css`: universal `box-sizing: border-box`, `margin: 0`, `padding: 0`, and all nine CSS custom properties (`--color-primary`, `--color-food`, `--color-transport`, `--color-fun`, `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-danger`) on `:root`
    _Requirements: 7.1_
  - [x] 2.2. Write the Layout section: style `body` with `--color-bg` background and the chosen font; style `<main>` as a CSS Grid with two columns on screens wider than 640 px and a single column below; style `<header>` with centered title text
    _Requirements: 7.1, 7.3_
  - [x] 2.3. Write the Components section: balance card (large bold amount, surface background, shadow, rounded corners), form card (input/select/button styles, error paragraph hidden by default via `display: none`), transaction list (scrollable container with `max-height` and `overflow-y: auto`, each list item with flex row showing name + category badge + amount + delete button), chart container (centered canvas with constrained `max-width`)
    _Requirements: 2.2, 3.1, 7.1_
  - [x] 2.4. Write the Utilities & Responsive section: `.error-visible` utility class that sets `display: block` and `color: var(--color-danger)` on `#error-msg`; `@media (max-width: 640px)` block that collapses the grid to one column; `.chart-hidden` utility class that sets `display: none` on `#chart-section`
    _Requirements: 1.3, 7.1_

- [x] 3. Implement JavaScript — state, storage, and pure logic
  - [x] 3.1. Open `js/app.js` and wrap all code in an IIFE `(function () { ... })();`; declare `let transactions = []` and `let chartInstance = null` inside it
    _Requirements: 6.1_
  - [x] 3.2. Implement `saveToStorage()`: wrap `localStorage.setItem('expense_transactions', JSON.stringify(transactions))` in a try/catch that logs a console warning on failure
    _Requirements: 5.1, 5.2_
  - [x] 3.3. Implement `loadFromStorage()`: wrap `JSON.parse(localStorage.getItem('expense_transactions'))` in a try/catch; return the parsed array if it is a valid array, otherwise return `[]`
    _Requirements: 5.3, 2.4_
  - [x] 3.4. Implement `validateForm(name, amount)`: return `"Item name is required."` if `name.trim()` is empty; return `"Please enter a valid positive amount."` if `Number(amount)` is not finite or not greater than zero; return `null` if both are valid
    _Requirements: 1.3_
  - [x] 3.5. Implement `getChartData()`: reduce `transactions` into per-category totals for Food, Transport, and Fun; build `labels` and `data` arrays that only include categories with a total greater than zero; return the Chart.js data object with the matching `backgroundColor` array drawn from the CSS palette constants
    _Requirements: 4.1, 4.4_

- [x] 4. Implement JavaScript — render functions
  - [x] 4.1. Implement `renderBalance()`: sum all `transaction.amount` values; format the result as a locale currency string; set the text content of the balance DOM element; display `0` when `transactions` is empty
    _Requirements: 3.1, 3.2, 3.3, 3.4_
  - [x] 4.2. Implement `renderTransactionList()`: clear `#transaction-list` innerHTML; iterate `transactions` and for each one create an `<li>` containing the item name, a category badge, the formatted amount, and a delete `<button>` with `data-delete-id` set to the transaction id; append each `<li>` to the list
    _Requirements: 2.1, 2.3_
  - [x] 4.3. Implement `renderChart()`: call `getChartData()`; if `chartInstance` already exists call `chartInstance.data = newData; chartInstance.update()`; otherwise create a new `Chart` instance on `#spending-chart` with type `'pie'` and store it in `chartInstance`; if `window.Chart` is undefined add the `.chart-hidden` class to `#chart-section` and return early
    _Requirements: 4.1, 4.2, 4.3, 4.5_

- [x] 5. Implement JavaScript — mutation actions and event wiring
  - [x] 5.1. Implement `addTransaction(name, amount, category)`: generate an id as `` `${Date.now()}-${Math.floor(Math.random()*10000)}` ``; push the new Transaction object to `transactions`; call `saveToStorage`, `renderTransactionList`, `renderBalance`, and `renderChart` in that order
    _Requirements: 1.2, 5.1_
  - [x] 5.2. Implement `deleteTransaction(id)`: reassign `transactions` to `transactions.filter(t => t.id !== id)`; call `saveToStorage`, `renderTransactionList`, `renderBalance`, and `renderChart` in that order
    _Requirements: 2.3, 5.2_
  - [x] 5.3. Implement `clearForm()`: reset `#item-name` value to `''`, `#amount` value to `''`, `#category` selectedIndex to `0`, and remove the `.error-visible` class from `#error-msg`
    _Requirements: 1.4_
  - [x] 5.4. Attach a `submit` event listener to `#transaction-form`: call `event.preventDefault()`; read the three field values; call `validateForm`; if validation fails set `#error-msg` textContent and add `.error-visible`; if valid call `addTransaction` then `clearForm`
    _Requirements: 1.2, 1.3, 1.4_
  - [x] 5.5. Attach a delegated `click` listener on `#transaction-list`: check if `event.target` or its closest ancestor has a `data-delete-id` attribute; if so call `deleteTransaction` with that value
    _Requirements: 2.3_

- [x] 6. Implement JavaScript — initialisation
  - [x] 6.1. Implement `init()`: assign `transactions = loadFromStorage()`; call `renderTransactionList`, `renderBalance`, and `renderChart`
    _Requirements: 2.4, 5.3_
  - [x] 6.2. Call `init()` as the last statement inside the IIFE so the application bootstraps immediately when the script loads
    _Requirements: 2.4, 5.3_

- [x] 7. Manual browser verification
  - [x] 7.1. Open `index.html` in Chrome, Firefox, Edge, and Safari; confirm the page renders without console errors and all sections (balance, form, chart, list) are visible
    _Requirements: 6.2, 7.3_
  - [x] 7.2. Add at least one transaction per category; verify the balance updates, each transaction appears in the list with correct name/amount/category, and the pie chart shows the correct proportional slices
    _Requirements: 1.2, 2.1, 3.2, 4.1, 4.2_
  - [x] 7.3. Submit the form with an empty name and then with a non-positive amount; confirm the error message appears and no transaction is added to the list
    _Requirements: 1.3_
  - [x] 7.4. Delete a transaction; confirm it is removed from the list, the balance recalculates, and the chart updates; then delete all transactions of one category and confirm that category's slice disappears from the chart
    _Requirements: 2.3, 3.3, 4.3, 4.4_
  - [x] 7.5. Reload the page; confirm all previously added transactions are restored in the list, the balance is correct, and the chart reflects the saved data
    _Requirements: 2.4, 5.3_
  - [x] 7.6. Open DevTools → Application → Local Storage; confirm the key `expense_transactions` holds a valid JSON array matching the current transaction list
    _Requirements: 5.1, 5.2_

- [ ]* 8. Monthly Summary View (optional)
  - [ ]* 8.1. Add a "Monthly Summary" section in `index.html` with a `<input type="month">` selector and two container elements: one for displaying total spending, another for the per-category breakdown
    _Requirements: 8.3_
  - [ ]* 8.2. Extend the Transaction data structure in `js/app.js` to include a `date` field; in `addTransaction` assign the current month as "YYYY-MM" to new Transactions; in `loadFromStorage` apply a migration step that assigns the current month to any Transaction missing a date field
    _Requirements: 8.1, 8.2_
  - [ ]* 8.3. Implement `renderMonthlySummary(yearMonth)` in `js/app.js`: filter Transactions whose date matches the given "YYYY-MM" string, compute the total spending and per-category totals, update the DOM; if no Transactions exist for the month, display "No transactions for this month."
    _Requirements: 8.3, 8.4, 8.5_
  - [ ]* 8.4. Attach a `change` event listener to the month selector that calls `renderMonthlySummary` with the new value; set the month selector's value to the current month on init; call `renderMonthlySummary` after every add or delete operation
    _Requirements: 8.4_
  - [ ]* 8.5. Add CSS styles in `css/style.css` for the monthly summary section: match the card styling used by other sections, style the breakdown list with per-category rows, ensure text colour and backgrounds adapt to dark mode
    _Requirements: 8.3_

- [ ]* 9. Sort Transactions (optional)
  - [ ]* 9.1. Add a sort control in `index.html` above the transaction list: a `<select>` with options Default (Newest), Amount High → Low, Amount Low → High, and Category A → Z
    _Requirements: 9.1_
  - [ ]* 9.2. Add a module-level `sortOrder` variable in `js/app.js` initialised to 'default'; implement `getSortedTransactions()` that returns a copy of `transactions` sorted according to `sortOrder` without mutating the original array
    _Requirements: 9.2_
  - [ ]* 9.3. Update `renderTransactionList()` to call `getSortedTransactions()` instead of iterating `transactions` directly; ensure each delete button's `data-delete-id` holds the original transaction id so deletions work correctly regardless of sort order
    _Requirements: 9.2, 9.3_
  - [ ]* 9.4. Attach a `change` event listener to the sort control that updates `sortOrder` and calls `renderTransactionList()`
    _Requirements: 9.2_
  - [ ]* 9.5. Add CSS styles in `css/style.css` for the sort control: match the form input styling, ensure the control is readable in both light and dark modes
    _Requirements: 9.1_

- [ ]* 10. Dark/Light Mode Toggle (optional)
  - [ ]* 10.1. Add a theme toggle button in the `<header>` of `index.html` positioned absolutely to the right; use emoji "🌙" for light mode and "☀️" for dark mode
    _Requirements: 10.1_
  - [ ]* 10.2. Add dark theme variable overrides in `css/style.css` on `body.dark`: override `--color-bg`, `--color-surface`, `--color-text`, and `--color-muted` with darker palette values; add additional rules to ensure form inputs, selects, transaction list items, and chart labels remain readable in dark mode
    _Requirements: 10.2_
  - [ ]* 10.3. Implement `initTheme()` in `js/app.js`: read the saved theme preference from Local Storage (key: 'expense_theme'); apply the dark class to `<body>` if the preference is 'dark'; attach a click listener to the toggle button that flips the theme, saves the new preference, and updates the button emoji
    _Requirements: 10.1, 10.3, 10.4_
  - [ ]* 10.4. Implement `applyTheme(isDark)` in `js/app.js`: toggle the 'dark' class on `<body>`, update the toggle button emoji, and update the Chart.js legend and label colours to remain readable; call `applyTheme` from `initTheme` on page load and from the toggle button click handler
    _Requirements: 10.2, 10.4_
  - [ ]* 10.5. Update `renderChart()` to set Chart.js `options.plugins.legend.labels.color` to a light colour in dark mode and a dark colour in light mode so the legend remains readable when the theme changes
    _Requirements: 10.2_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 1, "tasks": ["2.1", "3.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "3.2", "3.3", "3.4", "3.5"] },
    { "id": 3, "tasks": ["4.1", "4.2", "4.3"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5"] },
    { "id": 5, "tasks": ["6.1", "6.2"] },
    { "id": 6, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5", "7.6"] },
    { "id": 7, "tasks": ["8.1", "8.2", "9.1", "10.1"] },
    { "id": 8, "tasks": ["8.3", "8.5", "9.2", "9.5", "10.2"] },
    { "id": 9, "tasks": ["8.4", "9.3", "9.4", "10.3", "10.4"] },
    { "id": 10, "tasks": ["10.5"] }
  ]
}
```

## Notes

- All tasks assume no build tool or package manager. Every file is authored directly.
- Tasks 2.x (CSS) and 3.x (JS foundations) are independent and can be worked in parallel within their wave.
- The CDN script tag (task 1.3) must be loaded before `app.js` — the `defer` attribute on `app.js` guarantees this when both are in `<head>`.
- Manual verification (wave 6) must be run after all implementation waves are complete.
