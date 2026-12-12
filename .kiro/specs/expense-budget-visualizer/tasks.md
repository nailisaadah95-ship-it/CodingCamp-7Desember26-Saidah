# Implementation Plan

## Overview

This plan completes the Expense & Budget Visualizer as a static three-file app (`index.html`, `css/style.css`, `js/app.js`). The workspace already contains a working skeleton: the full HTML structure, both theme palettes and responsive rules in CSS, and most JavaScript sections including storage, validation, transactions, chart rendering, categories, and the limit evaluation. The remaining implementation work is the theme application/toggle behavior and the page-load initialization that restores and renders saved data; the remaining tasks verify each requirement group end to end against the acceptance criteria in the requirements document.

## Tasks

### 1. Theme application and page-load initialization

- [x] 1.1 Implement `applyTheme(theme)` in `js/app.js` section 3: set `data-theme` on `document.documentElement`, update the `#theme-toggle` button text and `aria-label` for the target theme, assign the theme into shared state, and persist it via `saveState`. Replace the placeholder comment block that currently defers this section. _Requirements: 9.1, 9.2, 9.3_
- [x] 1.2 Add a click listener on `#theme-toggle` inside `wireEvents()` that flips the shared state's theme between `dark` and `light`, calls `applyTheme`, and saves state so the choice survives reload. _Requirements: 9.1, 9.2, 9.3_
- [x] 1.3 Add the load-time initialization path in `js/app.js`: populate the shared state from `loadState()` once at script start, call `renderCategoryOptions()` and `renderAll()` so restored transactions, balance, monthly spending, warning state, chart, legend, and theme are all visible on first paint without a reload; keep the existing `wireEvents()` call. _Requirements: 3.1, 5.1, 6.1, 9.3, 10.2_

### 2. Transaction form and validation

- [x] 2.1 Complete and verify the transaction submit path in `js/app.js`: keep `novalidate` handling, run `validateTransaction`, write each rejection message into `#form-message` while preserving entered field values, and on success append the record and clear the three fields. Confirm empty name, empty amount, non-numeric amount, non-positive amount, and empty category each produce their identifying message. _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 2.4_
- [x] 2.2 Verify the category select renders the placeholder option plus Food, Transport, and Fun by default, and that `renderCategoryOptions` preserves the current selection when it still exists. _Requirements: 1.3_

### 3. Transaction list and deletion

- [x] 3.1 Verify `renderTransactions` renders every stored transaction newest-first with item name, amount (two decimals), and category, shows the styled empty state when the list is empty, and that the list stays vertically scrollable via the existing capped height. _Requirements: 3.1, 3.2_
- [x] 3.2 Verify each row's Delete button removes the transaction from in-memory state and LocalStorage, removes the row from the DOM, and refreshes balance, monthly spending, warning state, and chart in the same interaction without a page reload. _Requirements: 4.1, 4.2_

### 4. Balance and chart rendering

- [x] 4.1 Verify `renderSummary` displays the total balance at the top of the page with two-decimal formatting and updates it on every add and delete without a reload. _Requirements: 5.1, 5.2_
- [x] 4.2 Verify `renderChart`: slices and legend entries derive from `categoryTotals`, slice angles match each category's share of the aggregate total, categories without transactions never appear as slices or legend rows, and the placeholder circle with "No spending yet" renders when there is no spending. Confirm the chart refreshes on every add and delete without a reload. _Requirements: 6.1, 6.2, 6.3_

### 5. Custom categories

- [x] 5.1 Verify the custom category form: submitting a valid name adds it to shared state, persists it, and makes it immediately selectable in the transaction form's Category field through `renderCategoryOptions`. _Requirements: 7.1, 7.2_
- [x] 5.2 Verify `validateCategory` rejections: an empty or whitespace-only name and a case-insensitive duplicate of a default or existing custom category are both refused with a message in `#category-message`, and no option is added. _Requirements: 7.3_

### 6. Monthly spending limit

- [x] 6.1 Verify the limit form: only positive finite numbers are accepted, an invalid entry shows the message in `#limit-message`, and an empty submission clears the limit back to unset. _Requirements: 8.1_
- [x] 6.2 Verify limit evaluation: when a limit is set and current-month spending exceeds it, `#monthly-card` gains the `.limit-exceeded` warning presentation; otherwise it shows the normal state; saving a new limit persists it to LocalStorage and re-evaluates the warning immediately. _Requirements: 8.2, 8.3, 8.4_

### 7. Persistence and defensive loading

- [x] 7.1 Verify storage round trips and fallbacks: transactions, custom categories, limit, and theme survive a page reload; seeding each LocalStorage key in turn with malformed JSON, wrong shapes, or out-of-domain values still loads the page with that key's defaults (empty transactions, default categories, unset limit, dark theme) instead of throwing. _Requirements: 10.1, 10.2, 10.3_

### 8. Responsive layout checks

- [x] 8.1 Verify `css/style.css` breakpoints in the browser: at viewport widths down to 375px the summary strip and main grid collapse to a single column with no horizontal scrolling, and at 768px and wider the summary shows three columns and the main grid two columns. Adjust media queries only if a check fails. _Requirements: 11.1, 11.2_

### 9. Static performance checks

- [x] 9.1 Confirm the shipped app consists of exactly `index.html`, `css/style.css`, and `js/app.js` with no backend, no build step, and no runtime dependencies, and that list, balance, and chart updates complete within the originating click/submit interaction. _Requirements: 12.1, 12.2_

### 10. Final acceptance walkthrough

- [x] 10.1 Run the manual walkthrough matrix from the design document end to end, including the console example checks against `window.EBV` (`validateTransaction`, `categoryTotals`, `totalBalance`, `monthlySpending`), and record that every acceptance criterion in `requirements.md` passes. _Requirements: 1.1–12.2_

### 11. Optional documentation

- [x] 11.1 Update `README.md` with run instructions (open `index.html` or serve the folder statically) and a feature summary keyed to the requirements. _Requirements: 12.1_

## Notes

- Tasks in group 1 are new code in `js/app.js`; groups 2 through 9 verify and, where a check fails, correct the existing skeleton so every acceptance criterion passes.
- The optional README task is marked with `- [ ]*` and can be skipped without affecting acceptance.
- Property-based testing is not used; verification follows the example-based console checks and manual walkthrough defined in the design document.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "3.1", "3.2"] },
    { "id": 2, "tasks": ["4.1", "4.2", "5.1", "5.2", "6.1", "6.2"] },
    { "id": 3, "tasks": ["7.1", "8.1", "9.1"] },
    { "id": 4, "tasks": ["10.1", "11.1"] }
  ]
}
```

## Verification Record

Task 10.1 acceptance walkthrough. No browser or JS runtime exists on this machine, so the design's manual walkthrough matrix and console example checks were executed as a rigorous static code trace over `index.html`, `css/style.css`, and `js/app.js`. Every item below was verified against the actual code path; browser-only observations (visual theme restyle, reload persistence, resize behavior) are marked verified-by-code-trace, and live browser confirmation remains available to the user.

### Console example checks against window.EBV (design "Testing Strategy" layer 1)

Traced through `validateTransaction` (js/app.js, section 4):

| Call | Returned result | Verdict |
| --- | --- | --- |
| `EBV.validateTransaction('', '10', 'Food')` | `{ok:false, message:'Item Name is required.'}` | pass |
| `EBV.validateTransaction('Lunch', '', 'Food')` | `{ok:false, message:'Amount is required.'}` | pass |
| `EBV.validateTransaction('Lunch', 'abc', 'Food')` | `{ok:false, message:'Amount must be a number.'}` (`Number('abc')` is NaN, caught by `!isFinite`) | pass |
| `EBV.validateTransaction('Lunch', '-5', 'Food')` | `{ok:false, message:'Amount must be greater than zero.'}` | pass |
| `EBV.validateTransaction('Lunch', '10', '')` | `{ok:false, message:'Category is required.'}` (name/amount checks pass first, so the category branch is reached) | pass |
| `EBV.validateTransaction('Lunch', '10', 'Food')` | `{ok:true, message:null}` | pass |

Traced `EBV.categoryTotals` over the hand-written array `[Food 10, Food 5, Transport 20, Fun 2]` (fictional ids/createdAts omitted): returns `[{name:'Transport', total:20}, {name:'Food', total:15}, {name:'Fun', total:2}]` — per-category sums correct, descending total order correct, and a category with no transactions (e.g. a stored custom category with zero records) produces no key in the `totals` map and therefore no row, slice, or legend entry. `EBV.totalBalance` over the same array returns 37 (plain amount sum). `EBV.monthlySpending` over a mixed array returns the sum of only the entries whose parsed `createdAt` matches the current local year and month; entries with unparsable dates are skipped by the `isNaN(created.getTime())` guard, so a corrupt record cannot throw or pollute the sum.

### Per-criterion verdicts

**Requirement 1 — Transaction Input Form: pass**
- 1.1 pass — `#transaction-form` (index.html) provides `#item-name`, `#item-amount`, `#item-category` fields plus a submit button.
- 1.2 pass — `onTransactionSubmit` validates, then `addTransaction` pushes the record, saves, and calls `renderAll`, so the row appears in `#transaction-list` with no reload (`preventDefault`).
- 1.3 pass — static options plus `renderCategoryOptions` always merge `DEFAULT_CATEGORIES = ['Food','Transport','Fun']` with stored customs (dedupe by lowercased key).

**Requirement 2 — Input Validation: pass**
- 2.1 pass — empty trimmed name returns "Item Name is required." written to `#form-message` (`role="alert"`), field values preserved on rejection.
- 2.2 pass — empty trimmed amount returns "Amount is required."; amount/name inputs are `type="text" inputmode="decimal"` so the raw text reaches the script.
- 2.3 pass — empty trimmed category returns "Category is required.".
- 2.4 pass — non-numeric ("must be a number") and non-positive including zero and negatives ("must be greater than zero") are both rejected with messages naming the Amount field.

**Requirement 3 — Transaction List: pass**
- 3.1 pass — `renderTransactions`/`transactionEl` render name, category, and two-decimal amount per row; `.transaction-list` has `max-height: 420px; overflow-y: auto` with a styled scrollbar; empty state renders when the list is empty.
- 3.2 pass — every add path funnels through `renderAll`, synchronous, no reload; rows sort newest-first by descending parsed `createdAt`.

**Requirement 4 — Deleting Transactions: pass**
- 4.1 pass — each row's Delete button calls `deleteTransaction(id)`, which filters the record out of state and immediately `saveState`s to `ebv.transactions`, removing it from stored data.
- 4.2 pass — the same call runs `renderAll`, refreshing balance, monthly value, warning state, and chart in the same click with no reload.

**Requirement 5 — Balance Display: pass**
- 5.1 pass — `#balance-card`/`#balance-value` sit in the summary strip at the top of the page, before `main`; `renderSummary` writes `totalBalance(state.transactions).toFixed(2)`.
- 5.2 pass — add and delete both route through `renderAll` → `renderSummary`, so the balance updates automatically without a reload.

**Requirement 6 — Spending Distribution Chart: pass**
- 6.1 pass — `renderChart(categoryTotals(...))` draws one SVG sector path per category row with slice angle `share * 2π` of the aggregate total, plus a colored legend; a single-category 100% share is drawn as a full `<circle>` because a zero-length SVG arc would be omitted.
- 6.2 pass — chart re-renders inside `renderAll` on every add/delete, synchronously.
- 6.3 pass — `categoryTotals` only creates rows for categories present in the transaction array, so empty categories are omitted; when the aggregate is not positive the placeholder circle with the "No spending yet" caption and an empty legend render.

**Requirement 7 — Custom Categories: pass**
- 7.1 pass — `#category-form` with `#category-name` input and Add category submit button.
- 7.2 pass — `onCategorySubmit` pushes the trimmed name into `state.categories`, `saveState` persists it under `ebv.categories`, and `renderCategoryOptions` rebuilds the select making it immediately selectable while preserving the current selection.
- 7.3 pass — `validateCategory` rejects empty or whitespace-only names ("Category name is required.") with the message shown in `#category-message` and no option added; case-insensitive duplicates of defaults or existing customs are also refused.

**Requirement 8 — Monthly Spending Limit: pass**
- 8.1 pass — `#limit-form` with `#limit-input`; `onLimitSubmit` accepts only finite numbers greater than zero, rejects anything else with a message in `#limit-message`, and treats an empty field as clearing the limit to unset.
- 8.2 pass — `applyLimitState` adds `.limit-exceeded` to `#monthly-card` exactly when a limit is set (non-null) and `monthlySpending` strictly exceeds it; the stylesheet defines the warning border/background/text palette for that class.
- 8.3 pass — otherwise the class is removed, restoring the normal card presentation, including when the limit is unset.
- 8.4 pass — saving a limit persists it via `saveState` (`ebv.limit`, with the literal string `null` when unset handled on load) and re-evaluates `applyLimitState` immediately in the same handler.

**Requirement 9 — Theme Toggle: pass**
- 9.1 pass — `#theme-toggle` button wired in `wireEvents`; `onThemeToggle` flips the state theme between dark and light.
- 9.2 pass — `applyTheme` sets `document.documentElement.dataset.theme`, and both palettes are CSS custom properties on `:root[data-theme='dark'/'light']`, so the restyle applies instantly with no reload; the button label and `aria-label` are refreshed to name the theme a click would switch to.
- 9.3 pass — `applyTheme` saves state including `ebv.theme`; `loadState` reads that key (falling back to dark) and stamps it on `<html>`, and `init` re-applies it on the next page load. Verified-by-code-trace; visual confirmation remains available in a live browser.

**Requirement 10 — LocalStorage Persistence: pass**
- 10.1 pass — `saveState` writes all four keys: `ebv.transactions`, `ebv.categories`, `ebv.limit`, `ebv.theme`, swallowing quota/privacy errors so the session stays usable.
- 10.2 pass — `loadState` reads each key and the `init` path renders restored transactions, categories, balance, monthly spending, warning state, chart, legend, and theme on first paint.
- 10.3 pass — each key is read in its own try/catch and shape-checked (`readTransactions` filters invalid entries, `readCategories` keeps only non-empty trimmed strings, `readLimit` keeps only positive finite numbers, `readTheme` keeps only dark/light), so malformed JSON, wrong shapes, out-of-domain values, or an unavailable localStorage each degrade to that key's default and the page still loads.

**Requirement 11 — Responsive Mobile-Friendly Layout: pass**
- 11.1 pass — below 768px the summary strip and `main.layout-grid` are `grid-template-columns: 1fr` (single column); `box-sizing: border-box`, `min-width: 0` panels, and `overflow-wrap: anywhere` on summary values, transaction names, and legend labels prevent horizontal overflow down to 375px (body `min-width: 320px` sits below the 375px floor). Verified-by-code-trace.
- 11.2 pass — the `min-width: 768px` media query switches the summary strip to three columns and the main grid to two columns (list panel spanning full width), using only CSS Grid and custom properties supported in Chrome, Firefox, Edge, and Safari. Verified-by-code-trace.

**Requirement 12 — Performance and Simplicity: pass**
- 12.1 pass — the shipped app is exactly `index.html`, `css/style.css`, and `js/app.js`; no backend, no build step, no runtime dependencies, no network calls.
- 12.2 pass — list, balance, and chart updates all run synchronously inside the originating submit/click handler through `renderAll`, so they complete within the same interaction with no asynchronous lag.

### Outcome

All acceptance criteria 1.1 through 12.2 pass the static walkthrough; no code changes were required for task 10.1. Browser-only observations (9.2/9.3 visual confirmation, 10.2 reload confirmation, 11.1/11.2 resize behavior) were verified by code trace and can be confirmed live by the user by opening `index.html`.
