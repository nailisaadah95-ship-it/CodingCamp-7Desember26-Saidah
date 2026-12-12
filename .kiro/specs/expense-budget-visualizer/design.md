# Design Document

## Overview

This document describes the technical design of the Expense & Budget Visualizer, a static, single-page web application built from exactly three files: `index.html`, `css/style.css`, and `js/app.js`. The application runs entirely in the browser with no backend, persists all user data in LocalStorage, and renders a pie chart with hand-written SVG instead of an external chart library.

The workspace already contains a functioning skeleton. `index.html` defines the full UI structure (header with theme toggle, summary strip with balance/monthly/limit cards, form panel, chart panel, transaction list panel), `css/style.css` implements both theme palettes, the responsive grid, the warning state, and empty states, and `js/app.js` implements storage load/save with defensive parsing, validation, transaction add/delete, list rendering, balance and monthly spending calculations, the spending-limit evaluation, category select rendering, and the SVG pie chart renderer. Two areas are intentionally deferred in `app.js` and are the main remaining implementation work: the theme application/toggle behavior (section 3 of the script) and full page-load initialization that restores and renders saved data. The task plan covers completing those areas plus verifying every requirement end to end.

## Key Decisions

1. **Vanilla three-file static app.** One HTML file, one CSS file, one JavaScript file, no build step and no runtime dependencies. This satisfies the performance and simplicity requirement and makes the app publishable as-is on GitHub Pages. (Requirements 12.1, 12.2)
2. **Hand-rolled SVG pie chart.** Category totals are computed in JavaScript and drawn as SVG sector paths with a color legend. Avoiding a charting library keeps the dependency count at zero and keeps rendering synchronous with the mutation that triggered it. (Requirement 6)
3. **Theming through CSS custom properties switched by `data-theme`.** Both palettes are declared on `:root[data-theme='light']` and `:root[data-theme='dark']`. JavaScript only flips the `data-theme` attribute on `<html>`, persists the choice, and updates the toggle button label. This makes theme switching immediate and free of page reloads. (Requirement 9)
4. **Four independent LocalStorage keys.** Transactions, custom categories, spending limit, and theme are stored under separate keys (`ebv.transactions`, `ebv.categories`, `ebv.limit`, `ebv.theme`). Each key is read inside its own try/catch with shape validation, so malformed data for one key degrades to that key's default without breaking the load. (Requirement 10)
5. **Defaults merged at read time.** Only custom categories are persisted. The selectable category list is always `['Food', 'Transport', 'Fun']` plus stored custom names, so default and custom categories can never drift out of order or duplicate in storage. (Requirements 1.3, 7.2)
6. **Single re-render loop after every mutation.** Adding a transaction, deleting a transaction, adding a category, or changing the limit mutates in-memory state, calls `saveState`, then calls `renderAll`, which refreshes the summary strip, the limit warning state, the transaction list, and the chart in the same interaction. No code path reloads the page. (Requirements 3.2, 4.2, 5.2, 6.2, 8.4)
7. **Public test seam via `window.EBV`.** The script exports its pure functions and render helpers on a global object so behavior can be exercised from the browser console without a test runner or module system.

## Architecture

The application is a single IIFE divided into numbered sections that match the responsibilities below. Data flows in one direction: a user event invokes a handler, the handler validates input, mutates the shared `state` object, persists it, and triggers a full re-render.

```mermaid
flowchart TD
  U[User interaction: form submit, delete, category add, limit save, theme toggle] --> H[Event handlers in js/app.js]
  H --> V[Validation: validateTransaction / validateCategory / limit parsing]
  V -- invalid --> M[Inline message elements: form-message, category-message, limit-message]
  V -- valid --> S[Shared state object: transactions, custom categories, limit, theme]
  S --> P[saveState: persist four LocalStorage keys]
  S --> R[renderAll]
  R --> R1[renderSummary: balance + monthly spending + limit warning class]
  R --> R2[renderTransactions: scrollable list, newest first]
  R --> R3[renderChart: categoryTotals to SVG sector paths + legend]
  R --> R4[renderCategoryOptions: defaults + custom categories]
  P --> L[LocalStorage on the user's device]
  L -- page load --> I[Initialization: loadState, apply theme, renderAll, wire events]
```

## Components and Interfaces

### HTML document (`index.html`)

The page contains, in order: a header bar with the app title and the `#theme-toggle` button; a summary strip with three cards (`#balance-card`, `#monthly-card`, `#limit-card` containing the `#limit-form`); and a responsive `main.layout-grid` with the transaction/category form panel, the chart panel holding `<svg id="chart">` and `<ul id="chart-legend">`, and the transaction list panel holding `<ul id="transaction-list">`. The script tag sits at the end of `<body>` so all element hooks exist when it runs. Forms use `novalidate` so validation messages come from the script, not the browser. Every requirement-visible control has a stable id used by the script.

### CSS stylesheet (`css/style.css`)

Defines the light and dark palettes as custom properties on `:root[data-theme]` selectors, base typography, the header, the summary strip and its `.limit-exceeded` warning presentation for `#monthly-card`, the single-column layout grid, form controls, inline `.form-message` alerts, the SVG chart and legend, the scrollable transaction list with a capped height and styled scrollbar, empty states, and the responsive breakpoints: single column below 768px, three-column summary and two-column main grid at 768px and wider, with tightened typography below 480px.

### Application script (`js/app.js`)

The script exposes a `window.EBV` object used as both the internal structure and the manual test seam. Its members and their responsibilities:

| Member | Responsibility | Requirements |
| --- | --- | --- |
| `loadState()` | Read the four storage keys defensively; validate shapes; fall back per key to defaults; apply stored theme to `documentElement` | 10.2, 10.3, 9.3 |
| `saveState(state)` | Serialize transactions, custom categories, limit, and theme to their keys; swallow quota/privacy errors so the session stays usable | 10.1 |
| `applyTheme(theme)` | Set `data-theme` on `<html>`, flip the toggle button label and aria-label between dark and light phrasing | 9.1, 9.2 |
| `validateTransaction(name, amountText, category)` | Return `{ok, message}` for empty name, empty or non-numeric or non-positive amount, empty category | 2.1–2.4 |
| `validateCategory(name, state)` | Reject empty names and case-insensitive duplicates of default or existing custom categories | 7.3 |
| `addTransaction(name, amount, category)` | Build a record with generated id and ISO `createdAt`, push, save, re-render | 1.2 |
| `deleteTransaction(id)` | Filter the record out, save, re-render | 4.1, 4.2 |
| `totalBalance(transactions)` | Sum all transaction amounts | 5.1 |
| `monthlySpending(transactions)` | Sum amounts whose `createdAt` falls in the current calendar month, skipping unparsable dates | 8.2 |
| `applyLimitState(state)` | Toggle `.limit-exceeded` on the monthly card exactly when a limit is set and monthly spending exceeds it | 8.2, 8.3 |
| `renderCategoryOptions()` | Rebuild the category select from defaults plus custom categories, preserving the current selection when it still exists | 1.3, 7.2 |
| `categoryTotals(transactions)` | Aggregate amounts per category name, returning rows sorted by descending total | 6.1, 6.3 |
| `renderChart(totals)` | Draw SVG sector paths and legend entries, or the placeholder circle when the aggregate total is not positive | 6.1, 6.3 |
| `renderAll()` | Re-render summary, limit state, list, and chart after any mutation | 3.2, 4.2, 5.2, 6.2 |
| `wireEvents()` / init | Attach submit/click listeners and, on load, restore and render all persisted data | 1.2, 9.2, 10.2 |

### Initialization and theme wiring (remaining work)

An `applyTheme(theme)` function sets `document.documentElement.dataset.theme`, updates `#theme-toggle` text and `aria-label`, and persists the theme. A click listener on `#theme-toggle` flips between the two themes, calls `applyTheme`, and saves state. A single initialization routine runs at script load: it assigns the shared state from `loadState()`, populates the category select, and calls `renderAll()` so restored transactions, balance, monthly spending, limit warning state, chart, and theme all appear without a reload. Event wiring already invoked at the bottom of the script remains in place.

## Data Models

A transaction is persisted as:

```json
{
  "id": "mx1k9a-3f7q2z1w",
  "name": "Lunch",
  "amount": 12.5,
  "category": "Food",
  "createdAt": "2026-12-12T08:30:00.000Z"
}
```

`id` is a generated timestamp-plus-random string used only as a delete key. `amount` is a positive finite number stored unrounded and formatted with two decimals only at display time. `category` is always one of the selectable category names. `createdAt` is the creation timestamp in ISO form and is the sole basis for monthly spending.

The application state held in memory:

```json
{
  "transactions": [],
  "categories": [],
  "limit": null,
  "theme": "dark"
}
```

`categories` holds custom names only; defaults are merged in render paths. `limit` is `null` when unset, otherwise a positive finite number. `theme` is `"dark"` or `"light"`.

Storage layout:

| Key | Payload | Invalid data fallback |
| --- | --- | --- |
| `ebv.transactions` | JSON array of transaction objects | Empty array; individual invalid entries are filtered out |
| `ebv.categories` | JSON array of trimmed non-empty strings | Empty array |
| `ebv.limit` | JSON number, or `null` when unset | `null` (unset) |
| `ebv.theme` | JSON string `"dark"` or `"light"` | `"dark"` |

Chart input rows produced by `categoryTotals` have the shape `{ name: string, total: number }`, one row per category that has at least one transaction, sorted by descending total. Categories with no transactions produce no row, so they never appear as a slice or legend entry.

## Error Handling

- **Form validation rejections.** A rejected transaction submission leaves the entered field values intact and writes a plain-language message naming the offending field into `#form-message`, which carries `role="alert"`. The same pattern applies to the category form (`#category-message`) and the limit form (`#limit-message`). (Requirements 2.1–2.4, 7.3)
- **Amount edge cases.** Whitespace is trimmed before parsing; amounts that are empty, non-numeric, non-finite, zero, or negative are rejected before a record is created. A submitted limit undergoes the same positive-number check, and an empty limit field clears the limit back to unset. (Requirements 2.4, 8.1)
- **Corrupt or unreadable storage.** Each storage key is parsed inside its own try/catch and shape-checked (`readTransactions`, `readCategories`, `readLimit`, `readTheme`). Malformed JSON, wrong shapes, or an unavailable localStorage always yield that key's default, so the page loads with empty transactions and default settings instead of failing. (Requirement 10.3)
- **Storage write failures.** `saveState` wraps all writes in one try/catch and returns false on quota or privacy-mode errors; the in-memory state and the current render remain usable for the session.
- **Date robustness.** Transactions with unparsable `createdAt` values are skipped by the monthly spending sum rather than throwing.
- **Chart degenerate cases.** When there are no transactions or the aggregate total is not positive, the chart renders the neutral placeholder circle with the "No spending yet" caption and an empty legend. (Requirement 6.3)
- **Missing DOM hooks.** Render functions bail out early when their element id is absent, so partial markup can never throw during rendering.

## Testing Strategy

Property-based testing is intentionally omitted for this feature. The behavior under test is DOM rendering, client-side CRUD, configuration, and LocalStorage side effects delivered as static files with no test runner or generated-input harness, which is outside the reach of meaningful property tests. Correctness is covered instead by the two verification layers below, and the acceptance walkthrough in task 10.1 of the task plan records the result against every acceptance criterion.

Verification proceeds in two layers:

1. **Example checks against the `window.EBV` seam.** With the page open, exercise the exported pure functions from the browser console: call `EBV.validateTransaction('', '10', 'Food')`, `('Lunch', '', 'Food')`, `('Lunch', 'abc', 'Food')`, `('Lunch', '-5', 'Food')`, `('Lunch', '10', '')` and confirm each returns the matching rejection message, and a fully valid call returns `ok: true`; call `EBV.categoryTotals` on a hand-written transaction array and confirm per-category sums, descending order, and omission of empty categories; call `EBV.totalBalance` and `EBV.monthlySpending` on the same array and confirm the sums and month filtering.
2. **Manual walkthrough matrix in the browser.** For each requirement group, run a scripted scenario and observe the result: submit valid and invalid transactions and read the inline messages; add and delete transactions and watch the list, balance, monthly card, and chart update in the same interaction without a reload; add an empty and a duplicate custom category and read the rejections; set a limit below and above current monthly spending and watch the warning card toggle; toggle the theme, confirm instant restyle, reload, and confirm the theme and all data return; preload a storage key with malformed JSON, reload, and confirm the app still loads with defaults; finally resize the viewport across 375px, 480px, and 768px widths and confirm single-column then multi-column layouts with no horizontal scrolling.

## Requirement Coverage

| Requirement | Covered by |
| --- | --- |
| 1 Transaction Input Form | HTML form panel; `renderCategoryOptions`; `addTransaction` |
| 2 Input Validation | `validateTransaction`; `#form-message` alerts |
| 3 Transaction List | `renderTransactions` scrollable list; `renderAll` |
| 4 Deleting Transactions | per-row delete button; `deleteTransaction`; `renderAll` |
| 5 Balance Display | `totalBalance`; `renderSummary` |
| 6 Spending Distribution Chart | `categoryTotals`; `renderChart`; placeholder handling |
| 7 Custom Categories | category form; `validateCategory`; persistence and select rebuild |
| 8 Monthly Spending Limit | limit form; `monthlySpending`; `applyLimitState` |
| 9 Theme Toggle | CSS custom property palettes; `applyTheme`; toggle listener |
| 10 LocalStorage Persistence | `loadState` / `saveState`; defensive readers; initialization |
| 11 Responsive Layout | stylesheet grid and media queries |
| 12 Performance and Simplicity | three-file static design; synchronous single-pass rendering |
