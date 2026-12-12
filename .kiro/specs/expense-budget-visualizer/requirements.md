# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly, single-page web application that helps users track their daily spending. The user adds expense transactions through a form, reviews them in a scrollable transaction list, sees the total spending balance at the top of the page, and views a pie chart of spending distribution by category. The app is built with plain HTML, CSS, and vanilla JavaScript, stores all data client-side in LocalStorage, and is intended to be published as a static site (for example via GitHub Pages).

## Glossary

- **Expense & Budget Visualizer**: The web application defined by this document; the system named in the requirements below.
- **Transaction**: A single expense record consisting of an item name, an amount, and a category.
- **Transaction List**: The scrollable on-page list that shows all stored transactions.
- **Category**: A label used to group transactions. Default categories are Food, Transport, and Fun. Users may create additional custom categories.
- **Balance**: The sum of the amounts of all stored transactions, displayed at the top of the page. Because the app tracks expenses only, this value represents total spending.
- **Monthly Spending**: The sum of the amounts of all transactions recorded in the current calendar month.
- **Spending Limit**: A user-configurable maximum for Monthly Spending. When Monthly Spending exceeds the Spending Limit, the Highlighted Warning State is shown.
- **Highlighted Warning State**: A visually distinct presentation (for example a warning color) used to draw attention to a value that exceeds the Spending Limit.
- **Theme**: The visual mode of the interface, either dark mode or light mode.
- **LocalStorage**: The browser API used to persist transactions, custom categories, the Spending Limit, and the selected Theme on the user's device.
- **Chart**: The on-page pie chart that shows spending distribution by category.

## Requirements

### Requirement 1: Transaction Input Form

The Expense & Budget Visualizer SHALL provide an input form where the user records an expense.

**User Story:** As a user, I want to record an expense with a name, amount, and category, so that my spending is captured in the app.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL provide an input form containing fields for Item Name, Amount, and Category.
2. WHEN the user submits the input form with valid values in all fields, THE Expense & Budget Visualizer SHALL add a new Transaction to the Transaction List.
3. THE Expense & Budget Visualizer SHALL offer the default categories Food, Transport, and Fun in the Category field.

### Requirement 2: Input Validation

The Expense & Budget Visualizer SHALL validate the input form before accepting a transaction.

**User Story:** As a user, I want to be prevented from saving incomplete or invalid expenses, so that my data stays clean.

#### Acceptance Criteria

1. IF the user submits the form with an empty Item Name field, THEN THE Expense & Budget Visualizer SHALL reject the submission and display a validation message identifying the Item Name field.
2. IF the user submits the form with an empty Amount field, THEN THE Expense & Budget Visualizer SHALL reject the submission and display a validation message identifying the Amount field.
3. IF the user submits the form with an empty Category field, THEN THE Expense & Budget Visualizer SHALL reject the submission and display a validation message identifying the Category field.
4. IF the user submits an Amount that is not a positive number, THEN THE Expense & Budget Visualizer SHALL reject the submission and display a validation message for the Amount field.

### Requirement 3: Transaction List

The Expense & Budget Visualizer SHALL display all stored transactions in a scrollable list.

**User Story:** As a user, I want to review all my recorded expenses in one place, so that I can see what I have spent money on.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL display a scrollable Transaction List of all stored transactions showing each transaction's item name, amount, and category.
2. WHEN a new transaction is added, THE Expense & Budget Visualizer SHALL show it in the Transaction List without reloading the page.

### Requirement 4: Deleting Transactions

The Expense & Budget Visualizer SHALL let the user delete a transaction from the list.

**User Story:** As a user, I want to remove a mistakenly recorded expense, so that my Balance and Chart stay accurate.

#### Acceptance Criteria

1. WHEN the user activates the delete control for a transaction in the Transaction List, THE Expense & Budget Visualizer SHALL remove that transaction from the list and from stored data.
2. WHEN a transaction is deleted, THE Expense & Budget Visualizer SHALL update the Balance and the Chart without reloading the page.

### Requirement 5: Balance Display

The Expense & Budget Visualizer SHALL display the total Balance at the top of the page.

**User Story:** As a user, I want to see my total spending at a glance, so that I know how much I have spent overall.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL display the Balance, the sum of the amounts of all stored transactions, at the top of the page.
2. WHEN a transaction is added or deleted, THE Expense & Budget Visualizer SHALL update the displayed Balance automatically without a page reload.

### Requirement 6: Spending Distribution Chart

The Expense & Budget Visualizer SHALL show spending distribution by category as a pie chart.

**User Story:** As a user, I want to see how my spending is distributed across categories, so that I can understand where my money goes.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL display a pie Chart of spending distribution by category, where each slice represents the total amount spent in one category.
2. WHEN a transaction is added or deleted, THE Expense & Budget Visualizer SHALL update the Chart automatically without a page reload.
3. WHEN a category has no transactions, THE Expense & Budget Visualizer SHALL omit that category from the Chart.

### Requirement 7: Custom Categories

The Expense & Budget Visualizer SHALL let the user add custom categories.

**User Story:** As a user, I want categories beyond Food, Transport, and Fun, so that I can group spending the way I think about it.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL provide a control for the user to add a new custom category by name.
2. WHEN the user adds a custom category, THE Expense & Budget Visualizer SHALL make it selectable in the Category field of the input form and persist it in LocalStorage.
3. IF the user submits a new custom category with an empty name, THEN THE Expense & Budget Visualizer SHALL reject the category and display a validation message.

### Requirement 8: Monthly Spending Limit

The Expense & Budget Visualizer SHALL let the user set a monthly Spending Limit and highlight spending above it.

**User Story:** As a user, I want to set a monthly budget limit, so that I am warned when I have spent too much in the current month.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL provide a control for the user to set the Spending Limit as a positive numeric value for the current month.
2. WHEN Monthly Spending exceeds the Spending Limit, THE Expense & Budget Visualizer SHALL present the monthly spending display in the Highlighted Warning State.
3. WHEN Monthly Spending does not exceed the Spending Limit, THE Expense & Budget Visualizer SHALL present the monthly spending display in the normal state.
4. WHEN the user sets or changes the Spending Limit, THE Expense & Budget Visualizer SHALL persist the limit in LocalStorage and re-evaluate the Highlighted Warning State immediately.

### Requirement 9: Theme Toggle

The Expense & Budget Visualizer SHALL provide a dark/light mode toggle.

**User Story:** As a user, I want to switch between dark and light appearance, so that the app is comfortable to view in any environment.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL provide a toggle control that switches the Theme between dark mode and light mode.
2. WHEN the user activates the Theme toggle, THE Expense & Budget Visualizer SHALL apply the selected Theme to the whole interface immediately without a page reload.
3. WHEN the user changes the Theme, THE Expense & Budget Visualizer SHALL persist the selected Theme in LocalStorage and restore it on the next page load.

### Requirement 10: LocalStorage Persistence

The Expense & Budget Visualizer SHALL store all user data client-side using LocalStorage.

**User Story:** As a user, I want my recorded expenses to survive closing the browser, so that I do not lose my data.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL persist transactions, custom categories, the Spending Limit, and the selected Theme in LocalStorage.
2. WHEN the page is loaded, THE Expense & Budget Visualizer SHALL restore transactions, custom categories, the Spending Limit, and the selected Theme from LocalStorage.
3. IF LocalStorage contains malformed or unreadable saved data, THEN THE Expense & Budget Visualizer SHALL start with empty transactions and default settings rather than failing to load.

### Requirement 11: Responsive Mobile-Friendly Layout

The Expense & Budget Visualizer SHALL present a layout that works well on phones and desktops.

**User Story:** As a user on my phone, I want the dashboard to fit my screen, so that I can record and review expenses comfortably.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL present a layout that remains usable without horizontal scrolling on narrow phone screens.
2. THE Expense & Budget Visualizer SHALL render the input form, Transaction List, Balance, and Chart at viewport widths down to 375px using a single-column layout, and at viewport widths of 768px and above using a multi-column layout, in modern browsers, namely Chrome, Firefox, Edge, and Safari.

### Requirement 12: Performance and Simplicity

The Expense & Budget Visualizer SHALL load and respond quickly as a static page.

**User Story:** As a user, I want a fast, no-setup app, so that I can start tracking expenses immediately.

#### Acceptance Criteria

1. THE Expense & Budget Visualizer SHALL operate as a static page using one HTML file, one CSS file, and one JavaScript file with no backend server.
2. THE Expense & Budget Visualizer SHALL render Chart updates, Balance updates, and Transaction List updates within the same user interaction without noticeable lag.
