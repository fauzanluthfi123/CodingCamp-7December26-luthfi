# Design Document

## Overview

The Expense & Budget Visualizer is a single-page, zero-dependency web application. The entire application loads from one `index.html` file, one `css/style.css` file, and one `js/app.js` file. Chart.js is pulled from a CDN via a `<script>` tag. There is no build step, no server, and no installation required — the user opens `index.html` directly in a browser.

The core design principle is a **single source of truth**: an in-memory array called `transactions`. Every user action (add, delete, load) mutates this array, then triggers three derived computations: re-render the transaction list, recalculate the balance display, and update the chart data. Local Storage is kept in sync on every mutation.

## Key Decisions

| Decision | Choice | Reason |
|---|---|---|
| Chart library | Chart.js 4 (CDN) | Widely supported, easy pie chart API, no install |
| Data structure | Array of plain objects | Simple to serialize/deserialize with JSON |
| ID generation | `Date.now()` + random suffix | Unique enough for client-side use, no library needed |
| State management | Single in-memory array + re-render | Avoids complexity of reactive frameworks |
| CSS layout | CSS Grid + Flexbox | Clean two-column layout without a framework |

## Architecture

The application follows a unidirectional data flow:

```mermaid
flowchart TD
    A[User Action\nadd / delete] --> B[Mutate transactions array]
    B --> C[Save to Local Storage]
    B --> D[renderTransactionList]
    B --> E[renderBalance]
    B --> F[renderChart]
    G[Page Load] --> H[Load from Local Storage]
    H --> B
```

All DOM manipulation and state logic lives inside `js/app.js`. There are no modules or imports — the script is a single IIFE (Immediately Invoked Function Expression) to avoid polluting the global scope.

## File Structure

```
index.html          ← page shell, CDN script tag, semantic HTML
css/
  style.css         ← all styles, single file
js/
  app.js            ← all logic, single file (IIFE)
```

## Components and Interfaces

### HTML Structure (`index.html`)

```
<body>
  <header>                       ← app title
  <main>
    <section#balance>            ← total balance display
    <section#form-section>       ← input form
      <form#transaction-form>
        <input#item-name>
        <input#amount>
        <select#category>        ← options: Food, Transport, Fun
        <button[type=submit]>
        <p#error-msg>            ← validation error, hidden by default
    <section#chart-section>      ← pie chart
      <canvas#spending-chart>
    <section#list-section>       ← transaction list
      <ul#transaction-list>      ← each item rendered by JS
```

### JavaScript Module (`js/app.js`)

The script is structured as an IIFE containing the following logical sections:

#### State

```js
let transactions = [];          // Array<Transaction>
let chartInstance = null;       // Chart.js instance, created once
```

#### Data Model

```js
// Transaction object shape
{
  id: string,         // unique identifier, e.g. "1733900000000-4823"
  name: string,       // item name, non-empty
  amount: number,     // positive number
  category: string    // "Food" | "Transport" | "Fun"
}
```

#### Functions

| Function | Signature | Responsibility |
|---|---|---|
| `init` | `() => void` | Load from Local Storage, run all render functions |
| `addTransaction` | `(name, amount, category) => void` | Create Transaction, push to array, save, re-render all |
| `deleteTransaction` | `(id) => void` | Filter array by id, save, re-render all |
| `saveToStorage` | `() => void` | Serialize `transactions` to `localStorage` |
| `loadFromStorage` | `() => Transaction[]` | Deserialize from `localStorage`, return array |
| `renderTransactionList` | `() => void` | Clear and rebuild `<ul>` from `transactions` |
| `renderBalance` | `() => void` | Sum amounts, update balance DOM element |
| `renderChart` | `() => void` | Compute per-category totals, update or create Chart.js instance |
| `getChartData` | `() => ChartData` | Pure function — derive Chart.js data object from `transactions` |
| `validateForm` | `(name, amount) => string \| null` | Return error message string or null if valid |
| `clearForm` | `() => void` | Reset all form fields to default values |

#### Event Listeners

| Event | Target | Handler |
|---|---|---|
| `submit` | `#transaction-form` | Validate → `addTransaction` → `clearForm` |
| `click` (delegated) | `#transaction-list` | If target has `data-delete-id`, call `deleteTransaction` |

### CSS Structure (`css/style.css`)

The stylesheet is organized in four sections with comments:

1. **Reset & variables** — `box-sizing`, CSS custom properties for colors and spacing
2. **Layout** — `<main>` uses CSS Grid; two columns on wide screens, single column on narrow screens
3. **Components** — form, balance card, transaction list items, chart container
4. **Utilities** — error state visibility, responsive breakpoint (`@media max-width: 640px`)

#### Color palette (CSS variables)

```css
--color-primary:   #6366f1;   /* indigo — accents, buttons */
--color-food:      #f59e0b;   /* amber  — Food slice */
--color-transport: #3b82f6;   /* blue   — Transport slice */
--color-fun:       #10b981;   /* emerald— Fun slice */
--color-bg:        #f8fafc;   /* near-white background */
--color-surface:   #ffffff;   /* card/surface white */
--color-text:      #1e293b;   /* dark slate text */
--color-muted:     #94a3b8;   /* muted slate for secondary text */
--color-danger:    #ef4444;   /* red — delete button, errors */
```

## Data Models

### Transaction (stored in Local Storage)

```json
{
  "id": "1733900412345-7291",
  "name": "Lunch",
  "amount": 35000,
  "category": "Food"
}
```

Local Storage key: `"expense_transactions"`. Value: JSON array of Transaction objects.

### Chart Data (derived, never stored)

```js
// Output of getChartData()
{
  labels: ["Food", "Transport", "Fun"],   // only categories with amount > 0
  datasets: [{
    data: [120000, 45000, 80000],          // totals matching labels order
    backgroundColor: ["#f59e0b", "#3b82f6", "#10b981"]
  }]
}
```

## Error Handling

| Scenario | Handling |
|---|---|
| Empty item name on submit | `validateForm` returns `"Item name is required."` — shown in `#error-msg`, form not submitted |
| Amount ≤ 0 or non-numeric | `validateForm` returns `"Please enter a valid positive amount."` |
| `localStorage` read fails (e.g. private mode quota) | `loadFromStorage` wraps in try/catch; returns `[]` on failure — app starts empty |
| `localStorage` write fails | `saveToStorage` wraps in try/catch; logs warning to console — UI remains usable |
| Chart.js CDN unavailable | The chart section is hidden via CSS when `window.Chart` is undefined; rest of app functions normally |

## Testing Strategy

This project has no test framework (NFR-1). Tests are verified through **manual browser testing** using the following checklist:

- Open `index.html` directly in Chrome, Firefox, Edge, and Safari
- Add transactions in each category and verify list, balance, and chart all update
- Submit the form with missing fields and confirm the error message appears
- Delete a transaction and confirm it is removed from the list, balance recalculates, and chart updates
- Reload the page and confirm all data is restored from Local Storage
- Open DevTools → Application → Local Storage and confirm the key `expense_transactions` holds valid JSON

## Correctness Properties

These properties verify pure logic functions that can be tested independently of the DOM. Each property should be run with at least 100 generated inputs.

> **Library:** These properties are written as plain assertions suitable for any lightweight property-testing harness (e.g. fast-check for JS, or manual loop-based generation).

---

### Property 1: Balance invariant

**Statement:** For any non-empty array of transactions, the balance equals the sum of all `amount` values.

```
∀ transactions[]: balance(transactions) = Σ t.amount for t in transactions
```

**Test approach:** Generate arrays of 1–50 random transactions with positive `amount` values. Assert that `renderBalance`'s computed sum equals the independently calculated sum of the same array.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

---

### Property 2: Valid transaction always added

**Statement:** For any valid input (non-empty name, positive amount, valid category), `addTransaction` increases the `transactions` array length by exactly 1 and the new entry matches the inputs.

```
∀ valid (name, amount, category): |transactions| after = |transactions| before + 1
  AND last(transactions).name = name
  AND last(transactions).amount = amount
  AND last(transactions).category = category
```

**Test approach:** Generate valid input triples and call `addTransaction`. Assert the array grows by one and the new item's fields match.

**Validates: Requirements 1.2, 5.1**

---

### Property 3: Invalid input always rejected

**Statement:** For any input where name is empty or amount is not a positive number, `validateForm` returns a non-null, non-empty string and the `transactions` array is not modified.

```
∀ invalid (name, amount): validateForm(name, amount) ≠ null
  AND |transactions| after = |transactions| before
```

**Test approach:** Generate invalid inputs (empty name, zero, negative amounts, NaN). Assert `validateForm` returns a string and array length is unchanged.

**Validates: Requirements 1.3**

---

### Property 4: Delete removes exactly the target transaction

**Statement:** For any existing transaction id, `deleteTransaction(id)` removes exactly that one entry and leaves all other entries unchanged.

```
∀ id ∈ transactions: |transactions| after = |transactions| before - 1
  AND transactions after does not contain entry with id
  AND all other entries remain in original order
```

**Test approach:** Generate arrays of 2–20 transactions; pick a random id; call `deleteTransaction`; assert length decreases by one, the deleted id is absent, and remaining items are in their original order.

**Validates: Requirements 2.3, 5.2**

---

### Property 5: Local Storage round-trip

**Statement:** Saving `transactions` to Local Storage and then loading it back produces an array that is deeply equal to the original.

```
∀ transactions[]: loadFromStorage(saveToStorage(transactions)) = transactions
```

**Test approach:** Generate arrays of 0–30 random transactions; call `saveToStorage`; call `loadFromStorage`; assert deep equality of every field on every item.

**Validates: Requirements 5.1, 5.2, 5.3, 2.4**

---

### Property 6: Chart data matches per-category sums

**Statement:** The data array returned by `getChartData` for each label equals the sum of `amount` for all transactions in that category.

```
∀ transactions[], ∀ category c:
  chartData.datasets[0].data[indexOf(c)] = Σ t.amount for t where t.category = c
```

**Test approach:** Generate arrays of transactions with random distributions across the three categories. Call `getChartData` and assert each data value equals the independently computed category sum.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**
