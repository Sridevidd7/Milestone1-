# PocketLedger — Income & Expense Tracker

A responsive, accessible, browser-based personal income and expense tracker built strictly with **semantic HTML5**, **CSS3**, and **vanilla ES6+ JavaScript**.

## Live Demo

- **Live Link:** _Add your GitHub Pages / Netlify / Vercel deployment URL here after deploying._

## Screenshots

_Add screenshots of the desktop, tablet, and mobile views (light and dark mode) here before final submission._

## Features

### Core Features
- **Add Transactions:** Record Income or Expense entries with description, positive amount, dynamic category selection, and date.
- **Instant Summary Cards:** Displays **Current Balance**, **Total Income**, and **Total Expenses** with entry counts and surplus/deficit status badges.
- **Visual Transaction List:** Clearly distinguishes Income (`+`, emerald green) and Expenses (`-`, rose red), sorted newest-first.
- **Edit & Delete:** Inline editing loads any entry back into the form; deleting updates summaries and charts immediately.
- **Accessible Form Validation:** Prevents empty fields, non-positive amounts, missing categories, and invalid dates with clear inline error messages and ARIA live announcements.
- **Filter & Search:** Search by description/category and filter by transaction type or category.
- **Empty State:** Friendly contextual guidance when no transactions exist or when filters return zero matches.
- **Local Persistence:** Automatically saves and restores transactions via `localStorage`.

### Stretch / Bonus Features
- **Dark / Light Mode Toggle:** Persisted theme preference with system `prefers-color-scheme` support.
- **Category Breakdown Chart:** Pure CSS conic-gradient donut chart and horizontal progress bars showing category totals and percentages for both Expenses and Income.
- **CSV Export:** One-click download of all recorded transactions as an RFC-4180 compliant `.csv` file.
- **Live Currency Conversion:** Uses `fetch` with `async/await` against the free [ExchangeRate-API](https://open.er-api.com/v6/latest/INR) endpoint to convert the Indian Rupee (`INR ₹`) balance into a secondary currency (`USD`, `EUR`, `GBP`, `JPY`, `CAD`, `AUD`) with graceful offline fallback.

## Project Structure

```text
milestone1/
├── index.html      # Semantic HTML5 layout and accessible form controls
├── style.css       # Responsive CSS Grid/Flexbox layout, breakpoints, and light/dark themes
├── script.js       # Vanilla ES6+ state, validation, DOM updates, localStorage, CSV, & fetch API
├── .gitignore      # Ignored OS, editor, and temporary files
└── README.md       # Project documentation and AI usage note
```

## How to Run Locally

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser, or serve the folder with a static server:
   ```bash
   npx serve .
   ```
   *(Or use the VS Code Live Server extension.)*

## Technical Highlights & ES6+ Usage

- `const` / `let`, arrow functions, template literals, destructuring, spread syntax, and default parameters.
- Array higher-order methods: `.reduce()`, `.filter()`, `.map()`, `.find()`, and `.sort()`.
- Internationalized formatting via `Intl.NumberFormat` and `Intl.DateTimeFormat`.
- `async` / `await` with `fetch()` and `try` / `catch` error handling for exchange rate retrieval.
- Safe DOM manipulation using `document.createElement()` and `textContent` (preventing HTML injection).

## AI Assistance Disclosure

AI assistance was used during development to help structure the semantic HTML5 layout, design the responsive CSS Grid/Flexbox breakpoints and dark/light theme tokens, review ES6+ helper functions (validation, summary calculations, CSV escaping, and `async/await` currency fetching), and organize this documentation. All code has been reviewed and verified locally.
