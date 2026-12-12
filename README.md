# CodingCamp-7Desember26-Saidah

Expense & Budget Visualizer — a mobile-friendly, single-page web app for tracking daily spending. The user records expenses through a form, reviews them in a scrollable list, sees the total balance at the top of the page, and views a pie chart of spending by category. Built with plain HTML, CSS, and vanilla JavaScript; all data is stored client-side in LocalStorage.

## How to Run

No backend, no build step, and no runtime dependencies. Two options:

1. **Open directly**: double-click `index.html` (or open it in any modern browser: Chrome, Firefox, Edge, Safari).
2. **Serve statically** (optional):
   - `python -m http.server` from this folder, then visit `http://localhost:8000`
   - Or host the folder on any static host such as GitHub Pages.

## Features

- **Transaction input form** — fields for Item Name, Amount, and Category, with the default categories Food, Transport, and Fun. *(Requirement 1)*
- **Input validation** — empty Item Name / Amount / Category and non-positive amounts are rejected with inline validation messages. *(Requirement 2)*
- **Transaction list** — a scrollable list showing item name, amount (two decimals), and category of every stored transaction; newest entries first, with an empty-state message. New entries appear without a page reload. *(Requirement 3)*
- **Delete transactions** — each row has a delete control; removing a transaction updates the balance and chart without a reload. *(Requirement 4)*
- **Balance display** — the total of all transaction amounts is shown at the top of the page and updates automatically as transactions are added or deleted. *(Requirement 5)*
- **Spending distribution chart** — a hand-drawn SVG pie chart of spending per category with a legend and a "No spending yet" placeholder; categories with no spending are omitted. *(Requirement 6)*
- **Custom categories** — users can add categories by name; empty and duplicate names are rejected. Custom categories are persisted. *(Requirement 7)*
- **Monthly spending limit** — a positive numeric limit for the current month; when monthly spending exceeds it, the monthly spending display switches to a highlighted warning state. The limit is persisted. *(Requirement 8)*
- **Theme toggle** — dark/light mode switch applied immediately and restored on the next load. *(Requirement 9)*
- **LocalStorage persistence** — transactions, custom categories, spending limit, and theme survive closing the browser; corrupt saved data falls back to empty transactions and defaults instead of failing. *(Requirement 10)*
- **Responsive layout** — single-column layout on narrow screens down to 375px, multi-column layout from 768px and up, with no horizontal scrolling. *(Requirement 11)*
- **Static and fast** — exactly one HTML file, one CSS file, and one JavaScript file, with no backend; balance, chart, and list updates happen within the same interaction. *(Requirement 12)*

## File Structure

```
index.html      # page structure and app layout
css/style.css   # all styling, themes, and responsive rules
js/app.js       # application logic (validation, rendering, chart, persistence)
```

## Data Storage

All data is stored in the browser's LocalStorage under these keys:

- `ebv.transactions` — the transaction list
- `ebv.categories` — custom categories
- `ebv.limit` — the monthly spending limit
- `ebv.theme` — the selected theme (`dark` or `light`)

To reset the app, clear the site data for the page (for example via browser settings, "Clear site data") or remove the four `ebv.*` keys from LocalStorage.
