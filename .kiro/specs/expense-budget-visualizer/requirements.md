# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that lets users record personal transactions, track their total balance, and see a visual breakdown of spending by category. All data persists in the browser's Local Storage so no server or account setup is required. The application is built with plain HTML, CSS, and Vanilla JavaScript — no frameworks — and must run correctly in all modern browsers.

## Glossary

| Term | Definition |
|---|---|
| **System** | The Expense & Budget Visualizer web application |
| **Transaction** | A single expense entry with a name, monetary amount, and category |
| **Category** | A predefined classification for a transaction: Food, Transport, or Fun |
| **Balance** | The running total computed by summing all transaction amounts (expenses are stored as positive numbers and subtracted from zero) |
| **Chart** | The pie chart that shows the proportional distribution of spending across categories |
| **Local Storage** | The browser's built-in key-value storage API used to persist transaction data |
| **Input Form** | The on-screen form with fields for Item Name, Amount, and Category |
| **Transaction List** | The scrollable display of all recorded transactions |

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to fill in a transaction form with an item name, amount, and category so that I can record a new expense quickly.

#### Acceptance Criteria

1.1 THE System SHALL render an Input Form containing a text field for Item Name, a numeric field for Amount, and a dropdown selector with the options Food, Transport, and Fun.

1.2 WHEN the user submits the Input Form with all fields filled and a valid positive Amount, THE System SHALL add the Transaction to the Transaction List and persist it to Local Storage.

1.3 WHEN the user submits the Input Form with any field empty or the Amount is not a positive number, THE System SHALL display a validation error message and SHALL NOT add the Transaction.

1.4 WHEN a Transaction is successfully added, THE System SHALL clear the Input Form fields so it is ready for the next entry.

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my recorded transactions so that I can review my spending history.

#### Acceptance Criteria

2.1 THE System SHALL display a Transaction List that shows, for each Transaction, the Item Name, Amount, and Category.

2.2 WHILE the Transaction List contains more entries than the visible area can display, THE System SHALL make the list scrollable without hiding or clipping any entries.

2.3 WHEN the user clicks the delete control on a Transaction, THE System SHALL remove that Transaction from the Transaction List and from Local Storage.

2.4 WHEN the page loads, THE System SHALL populate the Transaction List from any Transactions previously saved in Local Storage.

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total balance prominently displayed so that I always know my current spending total at a glance.

#### Acceptance Criteria

3.1 THE System SHALL display the total Balance at the top of the page, calculated as the sum of all Transaction amounts.

3.2 WHEN a Transaction is added, THE System SHALL recalculate and update the displayed Balance immediately without requiring a page reload.

3.3 WHEN a Transaction is deleted, THE System SHALL recalculate and update the displayed Balance immediately without requiring a page reload.

3.4 WHEN no Transactions exist, THE System SHALL display a Balance of zero.

### Requirement 4: Visual Chart

**User Story:** As a user, I want to see a pie chart of my spending by category so that I can understand where my money goes visually.

#### Acceptance Criteria

4.1 THE System SHALL render a pie chart that displays each Category (Food, Transport, Fun) as a proportional slice based on the total amount spent in that Category.

4.2 WHEN a Transaction is added, THE System SHALL update the Chart immediately to reflect the new spending distribution.

4.3 WHEN a Transaction is deleted, THE System SHALL update the Chart immediately to reflect the revised spending distribution.

4.4 WHEN a Category has no Transactions, THE System SHALL omit that Category's slice from the Chart.

4.5 WHEN no Transactions exist, THE System SHALL display the Chart in an empty or placeholder state.

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between browser sessions so that I do not lose my data when I close and reopen the page.

#### Acceptance Criteria

5.1 WHEN a Transaction is added, THE System SHALL write the updated Transaction dataset to Local Storage.

5.2 WHEN a Transaction is deleted, THE System SHALL write the updated Transaction dataset to Local Storage.

5.3 WHEN the page loads, THE System SHALL read the Transaction dataset from Local Storage and restore the Transaction List, Balance, and Chart to their last-saved state.

### Requirement 6: Technical Constraints

**User Story:** As a developer, I want the codebase to follow strict structural and technology rules so that it stays maintainable and dependency-free.

#### Acceptance Criteria

6.1 THE System SHALL be implemented using only HTML, CSS, and Vanilla JavaScript with no JavaScript frameworks or build tools required.

6.2 THE System SHALL load and function correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari without polyfills or transpilation.

6.3 THE System SHALL contain exactly one CSS file located in the `css/` directory and exactly one JavaScript file located in the `js/` directory.

6.4 THE System SHALL use a CDN-hosted chart library (such as Chart.js) loaded via a `<script>` tag so that no package manager or build step is required.

### Requirement 7: Non-Functional Quality

**User Story:** As a user, I want the application to load quickly and respond instantly so that it feels smooth and professional.

#### Acceptance Criteria

7.1 THE System SHALL present a clean, minimal interface with clear visual hierarchy and readable typography.

7.2 WHEN the user interacts with the Input Form, Transaction List, or Chart, THE System SHALL update the UI without any noticeable lag.

7.3 THE System SHALL be usable as a standalone web page opened directly in a browser without any server-side configuration.

### Requirement 8: Monthly Summary View

**User Story:** As a user, I want to see a summary of my spending for a specific month so that I can review my finances month by month.

#### Acceptance Criteria

8.1 WHEN a Transaction is added, THE System SHALL record the current calendar month (YYYY-MM) as the Transaction's date.

8.2 WHEN the page loads and existing Transactions in Local Storage have no date field, THE System SHALL assign the current calendar month to those Transactions as a migration fallback.

8.3 THE System SHALL display a Monthly Summary section containing a month selector input, a total spending figure, and a per-category spending breakdown for the selected month.

8.4 WHEN the user changes the month selector, THE System SHALL update the total spending figure and category breakdown to reflect only Transactions whose date matches the selected month.

8.5 WHEN no Transactions exist for the selected month, THE System SHALL display a message indicating there are no transactions for that month.

### Requirement 9: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount or category so that I can find and analyse entries more easily.

#### Acceptance Criteria

9.1 THE System SHALL display a sort control above the Transaction List with the options: Default (Newest), Amount High → Low, Amount Low → High, and Category A → Z.

9.2 WHEN the user selects a sort option, THE System SHALL reorder the Transaction List immediately according to the selected option without modifying the underlying data or storage.

9.3 WHEN the user deletes a Transaction while a non-default sort order is active, THE System SHALL remove the correct Transaction and re-render the list in the currently selected sort order.

### Requirement 10: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light colour themes so that I can use the application comfortably in different lighting conditions.

#### Acceptance Criteria

10.1 THE System SHALL display a toggle button in the header that switches between dark mode and light mode.

10.2 WHEN the user activates the toggle, THE System SHALL apply the selected theme to all visible elements including text, cards, form inputs, the Chart legend, and Chart labels.

10.3 WHEN the user activates the toggle, THE System SHALL save the selected theme preference to Local Storage so it persists on page reload.

10.4 WHEN the page loads, THE System SHALL read the saved theme preference from Local Storage and apply it before rendering any other content.
