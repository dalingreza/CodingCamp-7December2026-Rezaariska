# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly, single-page web application that helps users track their daily spending. It operates entirely in the browser with no backend server, using LocalStorage for persistence. Users can add, view, and delete expense transactions, see their running total balance, and view a pie chart that breaks down spending by category.

The application is built with HTML, CSS, and Vanilla JavaScript only. It must work on modern browsers (Chrome, Firefox, Edge, Safari) and be deployable via GitHub Pages.

## Glossary

| Term | Definition |
|---|---|
| **App** | The Expense & Budget Visualizer single-page web application |
| **Transaction** | A single expense record containing an item name, an amount, and a category |
| **Item Name** | A short text label describing what was purchased (e.g., "Lunch", "Bus fare") |
| **Amount** | A positive numeric monetary value associated with a transaction |
| **Category** | A predefined classification for a transaction; one of: Food, Transport, Fun |
| **Transaction List** | The scrollable display of all stored transactions |
| **Total Balance** | The sum of all transaction amounts, displayed prominently at the top |
| **Pie Chart** | A circular chart showing each category's share of total spending |
| **LocalStorage** | The browser-native key-value storage API used to persist transaction data client-side |
| **Input Form** | The UI section containing fields for Item Name, Amount, and Category, plus a submit button |

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to fill in an expense form with an item name, amount, and category so that I can record what I spent money on.

#### Acceptance Criteria

1.1 THE App SHALL display an Input Form containing a text field for Item Name, a number field for Amount, a dropdown selector for Category, and a submit button.

1.2 THE App SHALL populate the Category dropdown with exactly three options: Food, Transport, and Fun.

1.3 WHEN the user submits the Input Form with all fields filled and a valid positive Amount, THE App SHALL add a new Transaction to the Transaction List and clear the form fields.

1.4 IF the user submits the Input Form with any field left empty, THEN THE App SHALL display a validation error message and SHALL NOT add a Transaction.

1.5 IF the user submits the Input Form with an Amount that is zero or negative, THEN THE App SHALL display a validation error message and SHALL NOT add a Transaction.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my transactions so that I can review my spending history.

#### Acceptance Criteria

2.1 THE App SHALL display a Transaction List that shows every stored Transaction in reverse-chronological order (most recent first).

2.2 THE App SHALL render each Transaction list item showing the Item Name, the Amount formatted as currency, and the Category.

2.3 THE App SHALL display a delete button on each Transaction list item.

2.4 WHEN the user clicks the delete button on a Transaction, THE App SHALL remove that Transaction from the Transaction List and from LocalStorage.

2.5 WHILE the Transaction List contains no Transactions, THE App SHALL display an empty-state message indicating that no expenses have been added yet.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total spending displayed prominently so that I always know how much I have spent overall.

#### Acceptance Criteria

3.1 THE App SHALL display the Total Balance at the top of the page, calculated as the sum of all Transaction amounts.

3.2 WHEN a new Transaction is added, THE App SHALL automatically recalculate and update the Total Balance display without requiring a page reload.

3.3 WHEN a Transaction is deleted, THE App SHALL automatically recalculate and update the Total Balance display without requiring a page reload.

3.4 WHILE the Transaction List contains no Transactions, THE App SHALL display the Total Balance as zero (0.00).

---

### Requirement 4: Visual Pie Chart

**User Story:** As a user, I want to see a pie chart of my spending by category so that I can quickly understand where my money is going.

#### Acceptance Criteria

4.1 THE App SHALL display a Pie Chart that represents the spending distribution across the Food, Transport, and Fun categories.

4.2 WHEN a new Transaction is added, THE App SHALL automatically update the Pie Chart to reflect the new category totals without requiring a page reload.

4.3 WHEN a Transaction is deleted, THE App SHALL automatically update the Pie Chart to reflect the revised category totals without requiring a page reload.

4.4 THE App SHALL render each category segment of the Pie Chart in a visually distinct color.

4.5 WHILE the Transaction List contains no Transactions, THE App SHALL display the Pie Chart in an empty or placeholder state.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between browser sessions so that I do not lose my expense history when I close or refresh the page.

#### Acceptance Criteria

5.1 WHEN the user adds a Transaction, THE App SHALL immediately write the updated Transaction data to LocalStorage.

5.2 WHEN the user deletes a Transaction, THE App SHALL immediately write the updated Transaction data to LocalStorage.

5.3 WHEN the App loads or reloads in the browser, THE App SHALL read all previously stored Transactions from LocalStorage and render them in the Transaction List, Total Balance, and Pie Chart.

---

### Requirement 6: Mobile-Friendly Layout

**User Story:** As a user, I want the app to work well on my phone so that I can record expenses on the go.

#### Acceptance Criteria

6.1 THE App SHALL use a responsive layout that adapts to screen widths from 320 px up to desktop widths without horizontal scrolling.

6.2 THE App SHALL use touch-friendly target sizes for interactive elements (buttons, dropdowns, inputs) of at least 44 px in height on small screens.

6.3 THE App SHALL be contained in exactly one HTML file, one CSS file inside a `css/` directory, and one JavaScript file inside a `js/` directory.

---

### Requirement 7: Technology Constraints

**User Story:** As a developer, I want the app built with plain web technologies so that it can be hosted on GitHub Pages with no build step.

#### Acceptance Criteria

7.1 THE App SHALL be implemented using only HTML, CSS, and Vanilla JavaScript with no JavaScript frameworks or libraries other than Chart.js (or an equivalent charting library) for the Pie Chart.

7.2 THE App SHALL require no backend server and no build process to run.

7.3 THE App SHALL function correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari.
