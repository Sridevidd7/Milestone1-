'use strict';

/**
 * PocketLedger — Income & Expense Tracker
 * Pure vanilla ES6+ JavaScript with localStorage persistence,
 * live currency conversion, trend & category analytics, and CSV export.
 */

const STORAGE_KEY = 'pocketledger_transactions_v1';
const THEME_KEY = 'pocketledger_theme_v1';
const CURRENCY_KEY = 'pocketledger_secondary_currency_v1';
const BASE_CURRENCY = 'INR';
const EXCHANGE_API_URL = 'https://open.er-api.com/v6/latest/INR';

const CATEGORIES = {
  expense: [
    { id: 'food', label: 'Food & Drink', color: '#6C5DD3', icon: 'utensils' },
    { id: 'housing', label: 'Housing & Rent', color: '#F27D24', icon: 'home' },
    { id: 'transport', label: 'Transportation', color: '#F4B41A', icon: 'car' },
    { id: 'utilities', label: 'Utilities & Bills', color: '#0EA5E9', icon: 'bolt' },
    { id: 'shopping', label: 'Shopping', color: '#EA822B', icon: 'bag' },
    { id: 'health', label: 'Health & Wellness', color: '#EC4899', icon: 'heart' },
    { id: 'education', label: 'Education', color: '#3B82F6', icon: 'book' },
    { id: 'entertainment', label: 'Holiday & Leisure', color: '#17B8D4', icon: 'plane' },
    { id: 'other-expense', label: 'Other Expense', color: '#78716C', icon: 'tag' },
  ],
  income: [
    { id: 'salary', label: 'Salary & Wages', color: '#22C55E', icon: 'briefcase' },
    { id: 'freelance', label: 'Freelance & Gig', color: '#10B981', icon: 'laptop' },
    { id: 'allowance', label: 'Allowance & Stipend', color: '#17B8D4', icon: 'wallet' },
    { id: 'investments', label: 'Investments', color: '#6366F1', icon: 'trending' },
    { id: 'gifts', label: 'Gifts & Refunds', color: '#F59E0B', icon: 'gift' },
    { id: 'other-income', label: 'Other Income', color: '#84CC16', icon: 'plus' },
  ],
};

const ALL_CATEGORIES = [...CATEGORIES.expense, ...CATEGORIES.income];

// Crisp inline SVG inner paths (24x24 viewBox) for vibrant circular category badges
const ICON_PATHS = {
  utensils:
    '<path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v7M10 3v7a3 3 0 0 1-3 3M16 3v18M16 3c2.5 0 4 2 4 5s-1.5 5-4 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  home:
    '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>',
  car:
    '<path d="M5 11l2-5h10l2 5M4 11h16v6H4v-6zM7 17v2M17 17v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="7.5" cy="14" r="1" fill="currentColor"/><circle cx="16.5" cy="14" r="1" fill="currentColor"/>',
  bolt:
    '<polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>',
  bag:
    '<path d="M6 7h12l1 13H5L6 7zM9 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  heart:
    '<path d="M12 20s-7-4.5-8.5-9A4.8 4.8 0 0 1 12 6.8 4.8 4.8 0 0 1 20.5 11C19 15.5 12 20 12 20z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>',
  book:
    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>',
  plane:
    '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>',
  tag:
    '<path d="M20 12l-8 8-9-9V3h8l9 9z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="2" fill="none"/>',
  laptop:
    '<rect x="4" y="5" width="16" height="11" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><line x1="2" y1="19" x2="22" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  wallet:
    '<rect x="3" y="6" width="18" height="13" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="16.5" cy="12.5" r="1.3" fill="currentColor"/>',
  trending:
    '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><polyline points="16 7 22 7 22 13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  gift:
    '<rect x="3" y="8" width="18" height="4" rx="1" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5 12v8h14v-8M12 8v12" stroke="currentColor" stroke-width="2" fill="none"/>',
  plus:
    '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/><line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};

/* ==========================================================================
   Pure Helper Functions (ES6+)
   ========================================================================== */

/**
 * Return local ISO date string (YYYY-MM-DD) offset by a given number of days.
 * @param {number} [offsetDays=0]
 * @returns {string}
 */
const getLocalIsoDate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Generate a unique transaction identifier.
 * @returns {string}
 */
const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

/**
 * Format a numeric amount in the specified ISO currency code.
 * @param {number} amount
 * @param {string} [currency='INR']
 * @returns {string}
 */
const formatCurrency = (amount, currency = BASE_CURRENCY) => {
  const maximumFractionDigits = currency === 'JPY' ? 0 : 2;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: maximumFractionDigits,
    maximumFractionDigits,
  }).format(amount);
};

/**
 * Format an ISO date string (YYYY-MM-DD) for display.
 * @param {string} isoDate
 * @returns {string}
 */
const formatDate = (isoDate) => {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dateObj);
};

/**
 * Return friendly group header ("Today", "Yesterday", or formatted date).
 * @param {string} isoDate
 * @returns {string}
 */
const getDateGroupLabel = (isoDate) => {
  if (isoDate === getLocalIsoDate(0)) return 'Today';
  if (isoDate === getLocalIsoDate(-1)) return 'Yesterday';
  return formatDate(isoDate);
};

/**
 * Look up category metadata by id, falling back gracefully.
 * @param {string} categoryId
 * @returns {{ id: string, label: string, color: string, icon: string }}
 */
const getCategoryMeta = (categoryId) =>
  ALL_CATEGORIES.find(({ id }) => id === categoryId) ?? {
    id: categoryId,
    label: categoryId,
    color: '#78716C',
    icon: 'tag',
  };

/**
 * Validate transaction form fields and return field-level errors.
 * @param {{ description: string, amount: string|number, type: string, category: string, date: string }} input
 * @returns {{ isValid: boolean, errors: Record<string, string>, parsedAmount: number }}
 */
const validateTransactionInput = ({ description, amount, type, category, date }) => {
  const errors = {};
  const trimmedDesc = String(description ?? '').trim();
  const parsedAmount = Number(amount);

  if (!trimmedDesc) {
    errors.description = 'Please enter a description.';
  } else if (trimmedDesc.length > 80) {
    errors.description = 'Description must be 80 characters or fewer.';
  }

  if (amount === '' || amount === null || amount === undefined) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be a positive number greater than 0.';
  }

  if (type !== 'income' && type !== 'expense') {
    errors.type = 'Please select a valid transaction type.';
  }

  if (!category) {
    errors.category = 'Please select a category.';
  }

  if (!date || Number.isNaN(Date.parse(date))) {
    errors.date = 'Please choose a valid date.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsedAmount: Math.round(parsedAmount * 100) / 100,
  };
};

/**
 * Calculate total income, total expenses, balance, and entry counts.
 * @param {Array<Object>} transactions
 * @returns {{ totalIncome: number, totalExpenses: number, balance: number, incomeCount: number, expenseCount: number }}
 */
const calculateSummary = (transactions) =>
  transactions.reduce(
    (acc, { type, amount }) => {
      if (type === 'income') {
        acc.totalIncome += amount;
        acc.incomeCount += 1;
      } else {
        acc.totalExpenses += amount;
        acc.expenseCount += 1;
      }
      acc.balance = acc.totalIncome - acc.totalExpenses;
      return acc;
    },
    { totalIncome: 0, totalExpenses: 0, balance: 0, incomeCount: 0, expenseCount: 0 }
  );

/**
 * Compute sorted category totals and percentages for a given type ('income' | 'expense').
 * @param {Array<Object>} transactions
 * @param {'income'|'expense'} targetType
 * @returns {{ total: number, items: Array<{ id: string, label: string, color: string, amount: number, percentage: number }> }}
 */
const calculateCategoryBreakdown = (transactions, targetType) => {
  const matching = transactions.filter(({ type }) => type === targetType);
  const total = matching.reduce((sum, { amount }) => sum + amount, 0);

  if (total <= 0) {
    return { total: 0, items: [] };
  }

  const totalsByCategory = matching.reduce((map, { category, amount }) => {
    map[category] = (map[category] ?? 0) + amount;
    return map;
  }, {});

  const items = Object.entries(totalsByCategory)
    .map(([categoryId, amount]) => {
      const { label, color } = getCategoryMeta(categoryId);
      return {
        id: categoryId,
        label,
        color,
        amount,
        percentage: (amount / total) * 100,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  return { total, items };
};

/**
 * Build chronological running-balance points for the trend line chart.
 * @param {Array<Object>} transactions
 * @returns {Array<{ date: string, label: string, balance: number }>}
 */
const buildTrendSeries = (transactions) => {
  if (transactions.length === 0) return [];

  const chronological = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.createdAt ?? 0) - (b.createdAt ?? 0);
  });

  const byDate = chronological.reduce((map, { date, type, amount }) => {
    const delta = type === 'income' ? amount : -amount;
    map[date] = (map[date] ?? 0) + delta;
    return map;
  }, {});

  let running = 0;
  return Object.entries(byDate).map(([date, net]) => {
    running += net;
    const [, month, day] = date.split('-').map(Number);
    const shortLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(Number(date.slice(0, 4)), month - 1, day));

    return { date, label: shortLabel, balance: running };
  });
};

/**
 * Filter and sort transactions (newest date first, then most recently created).
 * @param {Array<Object>} transactions
 * @param {{ search: string, type: string, category: string }} filters
 * @returns {Array<Object>}
 */
const filterTransactions = (transactions, { search = '', type = 'all', category = 'all' }) => {
  const query = search.trim().toLowerCase();

  return transactions
    .filter((tx) => {
      const matchesType = type === 'all' || tx.type === type;
      const matchesCategory = category === 'all' || tx.category === category;
      const categoryLabel = getCategoryMeta(tx.category).label.toLowerCase();
      const matchesSearch =
        !query ||
        tx.description.toLowerCase().includes(query) ||
        categoryLabel.includes(query);

      return matchesType && matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.createdAt ?? 0) - (a.createdAt ?? 0);
    });
};

/**
 * Escape a field for safe RFC-4180 CSV export.
 * @param {string|number} value
 * @returns {string}
 */
const escapeCsvValue = (value) => {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Build CSV content string from transactions.
 * @param {Array<Object>} transactions
 * @returns {string}
 */
const buildTransactionsCsv = (transactions) => {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount (INR)'];
  const rows = transactions.map(({ date, type, category, description, amount }) => [
    date,
    type,
    getCategoryMeta(category).label,
    description,
    amount.toFixed(2),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(','))
    .join('\r\n');
};

/* ==========================================================================
   Browser Application Controller
   ========================================================================== */

if (typeof document !== 'undefined') {
  const state = {
    transactions: [],
    editingId: null,
    breakdownType: 'expense',
    filters: {
      search: '',
      type: 'all',
      category: 'all',
    },
    theme: 'dark',
    secondaryCurrency: 'USD',
    exchangeRates: null,
    rateError: null,
    isFetchingRates: false,
    confirmClearAll: false,
    confirmClearTimer: null,
  };

  const dom = {
    html: document.documentElement,
    announcer: document.getElementById('status-announcer'),
    themeToggle: document.getElementById('theme-toggle'),
    themeIconSun: document.getElementById('theme-icon-sun'),
    themeIconMoon: document.getElementById('theme-icon-moon'),
    themeLabel: document.getElementById('theme-label'),
    secondaryCurrency: document.getElementById('secondary-currency'),
    exportCsvBtn: document.getElementById('export-csv-btn'),
    refreshRateBtn: document.getElementById('refresh-rate-btn'),
    mobileAddFab: document.getElementById('mobile-add-fab'),

    balanceAmount: document.getElementById('balance-amount'),
    balanceBadge: document.getElementById('balance-badge'),
    convertedBalance: document.getElementById('converted-balance'),
    totalIncome: document.getElementById('total-income'),
    incomeCount: document.getElementById('income-count'),
    totalExpenses: document.getElementById('total-expenses'),
    expenseCount: document.getElementById('expense-count'),

    formHeading: document.getElementById('form-heading'),
    formModeBadge: document.getElementById('form-mode-badge'),
    form: document.getElementById('transaction-form'),
    typeExpense: document.getElementById('type-expense'),
    typeIncome: document.getElementById('type-income'),
    descriptionInput: document.getElementById('description'),
    amountInput: document.getElementById('amount'),
    dateInput: document.getElementById('date'),
    categorySelect: document.getElementById('category'),
    submitBtn: document.getElementById('submit-btn'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),

    descriptionError: document.getElementById('description-error'),
    amountError: document.getElementById('amount-error'),
    dateError: document.getElementById('date-error'),
    categoryError: document.getElementById('category-error'),

    breakdownTabs: document.querySelectorAll('[data-breakdown]'),
    chartNetValue: document.getElementById('chart-net-value'),
    trendLinePath: document.getElementById('trend-line-path'),
    trendAreaPath: document.getElementById('trend-area-path'),
    trendAxisLabels: document.getElementById('trend-axis-labels'),
    trendEmptyNote: document.getElementById('trend-empty-note'),

    breakdownSubtitle: document.getElementById('breakdown-subtitle'),
    breakdownTotalPill: document.getElementById('breakdown-total-pill'),
    breakdownEmpty: document.getElementById('breakdown-empty'),
    breakdownBars: document.getElementById('breakdown-bars'),

    transactionsCountBadge: document.getElementById('transactions-count-badge'),
    clearAllBtn: document.getElementById('clear-all-btn'),
    searchInput: document.getElementById('search-input'),
    filterType: document.getElementById('filter-type'),
    filterCategory: document.getElementById('filter-category'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyMessage: document.getElementById('empty-message'),
    transactionList: document.getElementById('transaction-list'),
  };

  /* ---------- Storage Helpers ---------- */

  const loadTransactions = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveTransactions = (transactions) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore quota errors gracefully
    }
  };

  const loadInitialTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage error
    }
    return 'dark';
  };

  const loadSecondaryCurrency = () => {
    try {
      const saved = localStorage.getItem(CURRENCY_KEY);
      return saved && saved !== BASE_CURRENCY ? saved : 'USD';
    } catch {
      return 'USD';
    }
  };

  /* ---------- UI Helpers ---------- */

  const announce = (message) => {
    dom.announcer.textContent = '';
    requestAnimationFrame(() => {
      dom.announcer.textContent = message;
    });
  };

  const applyTheme = (theme) => {
    state.theme = theme;
    dom.html.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    dom.themeToggle.setAttribute('aria-pressed', String(isDark));
    dom.themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
    dom.themeIconSun.classList.toggle('hidden', !isDark);
    dom.themeIconMoon.classList.toggle('hidden', isDark);
    dom.themeLabel.textContent = isDark ? 'Light' : 'Dark';

    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage error
    }
  };

  const populateCategorySelect = (type, selectedValue = '') => {
    const options = CATEGORIES[type] ?? [];
    dom.categorySelect.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select a category';
    dom.categorySelect.appendChild(placeholder);

    options.forEach(({ id, label }) => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = label;
      if (id === selectedValue) opt.selected = true;
      dom.categorySelect.appendChild(opt);
    });
  };

  const populateFilterCategories = () => {
    const current = state.filters.category;
    dom.filterCategory.innerHTML = '';

    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Categories';
    dom.filterCategory.appendChild(allOption);

    const sourceCategories =
      state.filters.type === 'all' ? ALL_CATEGORIES : CATEGORIES[state.filters.type] ?? [];

    sourceCategories.forEach(({ id, label }) => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = label;
      if (id === current) opt.selected = true;
      dom.filterCategory.appendChild(opt);
    });
  };

  const clearFieldErrors = () => {
    [
      [dom.descriptionInput, dom.descriptionError],
      [dom.amountInput, dom.amountError],
      [dom.dateInput, dom.dateError],
      [dom.categorySelect, dom.categoryError],
    ].forEach(([input, errorEl]) => {
      input.classList.remove('input-invalid');
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    });
  };

  const showFieldErrors = (errors) => {
    const fieldMap = {
      description: [dom.descriptionInput, dom.descriptionError],
      amount: [dom.amountInput, dom.amountError],
      date: [dom.dateInput, dom.dateError],
      category: [dom.categorySelect, dom.categoryError],
    };

    Object.entries(errors).forEach(([field, message]) => {
      const entry = fieldMap[field];
      if (!entry) return;
      const [input, errorEl] = entry;
      input.classList.add('input-invalid');
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
    });
  };

  /* ---------- Currency Exchange API (async/await + fetch) ---------- */

  const fetchExchangeRates = async () => {
    state.isFetchingRates = true;
    state.rateError = null;
    renderConvertedBalance(calculateSummary(state.transactions).balance);

    try {
      const response = await fetch(EXCHANGE_API_URL);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data?.result !== 'success' || !data?.rates) {
        throw new Error('Unexpected API payload');
      }
      state.exchangeRates = data.rates;
    } catch {
      state.rateError = 'Live rate unavailable (offline)';
    } finally {
      state.isFetchingRates = false;
      renderConvertedBalance(calculateSummary(state.transactions).balance);
    }
  };

  const renderConvertedBalance = (balanceInr) => {
    if (state.isFetchingRates) {
      dom.convertedBalance.textContent = 'Fetching live exchange rate…';
      return;
    }

    if (state.rateError || !state.exchangeRates) {
      dom.convertedBalance.textContent = state.rateError ?? 'Live rate unavailable';
      return;
    }

    const targetCode = state.secondaryCurrency;
    const rate = state.exchangeRates[targetCode];
    if (!rate) {
      dom.convertedBalance.textContent = `Rate unavailable for ${targetCode}`;
      return;
    }

    const converted = balanceInr * rate;
    const formattedConverted = formatCurrency(converted, targetCode);
    const formattedRate = rate < 1 ? rate.toFixed(4) : rate.toFixed(2);
    dom.convertedBalance.textContent = `≈ ${formattedConverted} (1 INR = ${formattedRate} ${targetCode})`;
  };

  /* ---------- Render Functions ---------- */

  const renderSummary = () => {
    const { totalIncome, totalExpenses, balance, incomeCount, expenseCount } = calculateSummary(
      state.transactions
    );

    dom.balanceAmount.textContent = formatCurrency(balance);
    dom.balanceAmount.classList.toggle('summary-value--negative', balance < 0);
    dom.chartNetValue.textContent = formatCurrency(balance);

    dom.balanceBadge.className = 'status-pill';
    if (balance > 0) {
      dom.balanceBadge.textContent = 'Surplus';
      dom.balanceBadge.classList.add('status-pill--positive');
    } else if (balance < 0) {
      dom.balanceBadge.textContent = 'Deficit';
      dom.balanceBadge.classList.add('status-pill--negative');
    } else {
      dom.balanceBadge.textContent = 'Even';
      dom.balanceBadge.classList.add('status-pill--neutral');
    }

    dom.totalIncome.textContent = formatCurrency(totalIncome);
    dom.incomeCount.textContent = `${incomeCount} ${incomeCount === 1 ? 'entry' : 'entries'} recorded`;

    dom.totalExpenses.textContent = formatCurrency(totalExpenses);
    dom.expenseCount.textContent = `${expenseCount} ${expenseCount === 1 ? 'entry' : 'entries'} recorded`;

    renderConvertedBalance(balance);
  };

  const renderTrendChart = () => {
    const series = buildTrendSeries(state.transactions);
    const width = 360;
    const height = 135;
    const padY = 16;

    dom.trendAxisLabels.innerHTML = '';

    if (series.length === 0) {
      dom.trendEmptyNote.classList.remove('hidden');
      // Subtle baseline curve when empty
      dom.trendLinePath.setAttribute('d', 'M 0 112 Q 90 112 180 112 T 360 112');
      dom.trendAreaPath.setAttribute('d', 'M 0 112 Q 90 112 180 112 T 360 112 L 360 140 L 0 140 Z');
      return;
    }

    dom.trendEmptyNote.classList.add('hidden');

    // Duplicate single point so a horizontal trend line draws smoothly
    const plotted = series.length === 1
      ? [{ ...series[0], label: 'Start' }, series[0]]
      : series;

    const values = plotted.map((p) => p.balance);
    const minVal = Math.min(...values, 0);
    const maxVal = Math.max(...values, 1);
    const range = maxVal - minVal || 1;

    const coords = plotted.map((point, index) => {
      const x = (index / (plotted.length - 1)) * width;
      const normalized = (point.balance - minVal) / range;
      const y = height - padY - normalized * (height - padY * 2);
      return { x, y, label: point.label };
    });

    // Smooth midpoint quadratic path
    let lineD = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i += 1) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const midX = ((prev.x + curr.x) / 2).toFixed(1);
      const midY = ((prev.y + curr.y) / 2).toFixed(1);
      lineD += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${midX} ${midY}`;
    }
    const last = coords[coords.length - 1];
    lineD += ` T ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

    const areaD = `${lineD} L ${width} ${height + 10} L 0 ${height + 10} Z`;
    dom.trendLinePath.setAttribute('d', lineD);
    dom.trendAreaPath.setAttribute('d', areaD);

    // Pick up to 5 evenly spaced date axis labels
    const labelCount = Math.min(plotted.length, 5);
    for (let i = 0; i < labelCount; i += 1) {
      const idx = Math.round((i / Math.max(labelCount - 1, 1)) * (plotted.length - 1));
      const span = document.createElement('span');
      span.textContent = plotted[idx].label;
      dom.trendAxisLabels.appendChild(span);
    }
  };

  const renderCategoryBreakdown = () => {
    const { total, items } = calculateCategoryBreakdown(state.transactions, state.breakdownType);
    const typeLabel = state.breakdownType === 'income' ? 'Income' : 'Expenses';

    dom.breakdownTabs.forEach((btn) => {
      const isActive = btn.dataset.breakdown === state.breakdownType;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    dom.breakdownSubtitle.textContent = `${typeLabel} by Category`;
    dom.breakdownTotalPill.textContent = formatCurrency(total);

    if (items.length === 0) {
      dom.breakdownEmpty.classList.remove('hidden');
      dom.breakdownBars.classList.add('hidden');
      dom.breakdownEmpty.querySelector('p').textContent = `No ${typeLabel.toLowerCase()} recorded yet.`;
      return;
    }

    dom.breakdownEmpty.classList.add('hidden');
    dom.breakdownBars.classList.remove('hidden');
    dom.breakdownBars.innerHTML = '';

    items.slice(0, 5).forEach(({ label, color, amount, percentage }) => {
      const li = document.createElement('li');
      li.className = 'breakdown-item';

      const row = document.createElement('div');
      row.className = 'breakdown-row';

      const nameWrap = document.createElement('span');
      nameWrap.className = 'breakdown-name';

      const dot = document.createElement('span');
      dot.className = 'category-dot';
      dot.style.backgroundColor = color;
      dot.setAttribute('aria-hidden', 'true');

      nameWrap.append(dot, document.createTextNode(label));

      const amountSpan = document.createElement('span');
      amountSpan.className = 'breakdown-amount';
      amountSpan.textContent = `${formatCurrency(amount)} (${percentage.toFixed(0)}%)`;

      row.append(nameWrap, amountSpan);

      const track = document.createElement('div');
      track.className = 'progress-track';
      const fill = document.createElement('div');
      fill.className = 'progress-fill';
      fill.style.width = `${Math.max(percentage, 3).toFixed(1)}%`;
      fill.style.backgroundColor = color;
      track.appendChild(fill);

      li.append(row, track);
      dom.breakdownBars.appendChild(li);
    });
  };

  const createCategoryIconSvg = (iconKey) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ICON_PATHS[iconKey] ?? ICON_PATHS.tag;
    return svg;
  };

  const createActionIconSvg = (kind) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      kind === 'edit'
        ? '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke-linecap="round"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke-linejoin="round"/>'
        : '<polyline points="3 6 5 6 21 6" stroke-linecap="round"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke-linecap="round" stroke-linejoin="round"/>';
    return svg;
  };

  const renderTransactionList = () => {
    const filtered = filterTransactions(state.transactions, state.filters);
    const hasTransactions = state.transactions.length > 0;
    const hasActiveFilter =
      state.filters.search.trim() !== '' ||
      state.filters.type !== 'all' ||
      state.filters.category !== 'all';

    dom.transactionsCountBadge.textContent = String(filtered.length);
    dom.clearAllBtn.classList.toggle('hidden', !hasTransactions);
    dom.resetFiltersBtn.classList.toggle('hidden', !hasActiveFilter);
    dom.exportCsvBtn.disabled = !hasTransactions;

    dom.transactionList.innerHTML = '';

    if (filtered.length === 0) {
      dom.emptyState.classList.remove('hidden');
      if (!hasTransactions) {
        dom.emptyTitle.textContent = 'No transactions yet';
        dom.emptyMessage.textContent =
          'Tap Add Transaction to record your first income or expense.';
      } else {
        dom.emptyTitle.textContent = 'No matching transactions';
        dom.emptyMessage.textContent =
          'Try adjusting your search query or clearing active filters.';
      }
      return;
    }

    dom.emptyState.classList.add('hidden');

    // Group sorted transactions by date (Today, Yesterday, or formatted date)
    const groupedByDate = filtered.reduce((groups, tx) => {
      if (!groups[tx.date]) groups[tx.date] = [];
      groups[tx.date].push(tx);
      return groups;
    }, {});

    const fragment = document.createDocumentFragment();

    Object.entries(groupedByDate).forEach(([dateKey, items]) => {
      const groupSection = document.createElement('div');
      groupSection.className = 'date-group';

      const groupHeading = document.createElement('h3');
      groupHeading.className = 'date-group-heading';
      groupHeading.textContent = getDateGroupLabel(dateKey);

      const ul = document.createElement('ul');
      ul.className = 'transaction-list';

      items.forEach(({ id, description, amount, type, category, date }) => {
        const { label: categoryLabel, color: categoryColor, icon } = getCategoryMeta(category);

        const li = document.createElement('li');
        li.className = `transaction-item transaction-item--${type}`;
        li.dataset.id = id;

        const leftDiv = document.createElement('div');
        leftDiv.className = 'transaction-left';

        const iconBadge = document.createElement('span');
        iconBadge.className = 'category-circle';
        iconBadge.style.backgroundColor = categoryColor;
        iconBadge.appendChild(createCategoryIconSvg(icon));

        const infoDiv = document.createElement('div');
        infoDiv.className = 'transaction-info';

        const descEl = document.createElement('p');
        descEl.className = 'transaction-desc';
        descEl.textContent = description;

        const catSubEl = document.createElement('span');
        catSubEl.className = 'transaction-category-text';
        catSubEl.textContent = categoryLabel;

        infoDiv.append(descEl, catSubEl);
        leftDiv.append(iconBadge, infoDiv);

        const rightDiv = document.createElement('div');
        rightDiv.className = 'transaction-right';

        const amountCol = document.createElement('div');
        amountCol.className = 'transaction-amount-col';

        const amountEl = document.createElement('span');
        amountEl.className = `transaction-amount transaction-amount--${type}`;
        const prefix = type === 'income' ? '+' : '-';
        amountEl.textContent = `${prefix}${formatCurrency(amount)}`;

        const dateSub = document.createElement('time');
        dateSub.className = 'transaction-date-sub';
        dateSub.dateTime = date;
        dateSub.textContent = getDateGroupLabel(date);

        amountCol.append(amountEl, dateSub);

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'transaction-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'icon-action-btn';
        editBtn.dataset.action = 'edit';
        editBtn.dataset.id = id;
        editBtn.title = `Edit ${description}`;
        editBtn.setAttribute('aria-label', `Edit ${description}`);
        editBtn.appendChild(createActionIconSvg('edit'));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'icon-action-btn icon-action-btn--delete';
        deleteBtn.dataset.action = 'delete';
        deleteBtn.dataset.id = id;
        deleteBtn.title = `Delete ${description}`;
        deleteBtn.setAttribute('aria-label', `Delete ${description}`);
        deleteBtn.appendChild(createActionIconSvg('delete'));

        actionsDiv.append(editBtn, deleteBtn);
        rightDiv.append(amountCol, actionsDiv);

        li.append(leftDiv, rightDiv);
        ul.appendChild(li);
      });

      groupSection.append(groupHeading, ul);
      fragment.appendChild(groupSection);
    });

    dom.transactionList.appendChild(fragment);
  };

  const renderAll = () => {
    renderSummary();
    renderTrendChart();
    renderCategoryBreakdown();
    renderTransactionList();
  };

  /* ---------- Form & CRUD Actions ---------- */

  const resetFormToCreateMode = () => {
    state.editingId = null;
    dom.formHeading.textContent = 'Add Transaction';
    dom.formModeBadge.classList.add('hidden');
    dom.submitBtn.textContent = 'Add Transaction';
    dom.cancelEditBtn.classList.add('hidden');

    dom.form.reset();
    dom.typeExpense.checked = true;
    dom.dateInput.value = getLocalIsoDate(0);
    populateCategorySelect('expense');
    clearFieldErrors();
  };

  const startEditingTransaction = (id) => {
    const tx = state.transactions.find((item) => item.id === id);
    if (!tx) return;

    state.editingId = id;
    clearFieldErrors();

    dom.formHeading.textContent = 'Edit Transaction';
    dom.formModeBadge.classList.remove('hidden');
    dom.submitBtn.textContent = 'Save Changes';
    dom.cancelEditBtn.classList.remove('hidden');

    if (tx.type === 'income') {
      dom.typeIncome.checked = true;
    } else {
      dom.typeExpense.checked = true;
    }

    populateCategorySelect(tx.type, tx.category);
    dom.descriptionInput.value = tx.description;
    dom.amountInput.value = String(tx.amount);
    dom.dateInput.value = tx.date;

    dom.descriptionInput.focus();
    dom.descriptionInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    announce(`Editing transaction: ${tx.description}`);
  };

  const deleteTransaction = (id) => {
    const target = state.transactions.find((item) => item.id === id);
    if (!target) return;

    state.transactions = state.transactions.filter((item) => item.id !== id);
    saveTransactions(state.transactions);

    if (state.editingId === id) {
      resetFormToCreateMode();
    }

    renderAll();
    announce(`Deleted ${target.description}`);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    clearFieldErrors();

    const type = dom.typeIncome.checked ? 'income' : 'expense';
    const rawValues = {
      description: dom.descriptionInput.value,
      amount: dom.amountInput.value,
      type,
      category: dom.categorySelect.value,
      date: dom.dateInput.value,
    };

    const { isValid, errors, parsedAmount } = validateTransactionInput(rawValues);
    if (!isValid) {
      showFieldErrors(errors);
      const firstInvalidField = dom.form.querySelector('.input-invalid');
      firstInvalidField?.focus();
      announce('Please fix the highlighted form errors.');
      return;
    }

    const trimmedDescription = rawValues.description.trim();

    if (state.editingId) {
      state.transactions = state.transactions.map((tx) =>
        tx.id === state.editingId
          ? {
              ...tx,
              description: trimmedDescription,
              amount: parsedAmount,
              type,
              category: rawValues.category,
              date: rawValues.date,
            }
          : tx
      );
      saveTransactions(state.transactions);
      resetFormToCreateMode();
      renderAll();
      announce(`Updated transaction: ${trimmedDescription}`);
      return;
    }

    const newTransaction = {
      id: generateId(),
      description: trimmedDescription,
      amount: parsedAmount,
      type,
      category: rawValues.category,
      date: rawValues.date,
      createdAt: Date.now(),
    };

    state.transactions = [newTransaction, ...state.transactions];
    saveTransactions(state.transactions);
    state.breakdownType = type;

    resetFormToCreateMode();
    renderAll();
    announce(`Added ${type} transaction: ${trimmedDescription}`);
  };

  const handleExportCsv = () => {
    if (state.transactions.length === 0) return;
    const csvContent = buildTransactionsCsv(state.transactions);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `pocketledger-transactions-${getLocalIsoDate(0)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    announce('Exported transactions as CSV.');
  };

  const handleClearAllClick = () => {
    if (!state.confirmClearAll) {
      state.confirmClearAll = true;
      dom.clearAllBtn.textContent = 'Confirm Clear All?';
      clearTimeout(state.confirmClearTimer);
      state.confirmClearTimer = setTimeout(() => {
        state.confirmClearAll = false;
        dom.clearAllBtn.textContent = 'Clear All';
      }, 4000);
      return;
    }

    clearTimeout(state.confirmClearTimer);
    state.confirmClearAll = false;
    dom.clearAllBtn.textContent = 'Clear All';
    state.transactions = [];
    saveTransactions([]);
    resetFormToCreateMode();
    renderAll();
    announce('Cleared all transactions.');
  };

  /* ---------- Event Binding & Initialization ---------- */

  const bindEvents = () => {
    dom.themeToggle.addEventListener('click', () => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });

    dom.secondaryCurrency.addEventListener('change', (event) => {
      state.secondaryCurrency = event.target.value;
      try {
        localStorage.setItem(CURRENCY_KEY, state.secondaryCurrency);
      } catch {
        // Ignore storage error
      }
      renderSummary();
    });

    dom.refreshRateBtn.addEventListener('click', () => {
      fetchExchangeRates();
    });

    dom.exportCsvBtn.addEventListener('click', handleExportCsv);

    dom.mobileAddFab?.addEventListener('click', () => {
      dom.descriptionInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => dom.descriptionInput.focus(), 200);
    });

    [dom.typeExpense, dom.typeIncome].forEach((radio) => {
      radio.addEventListener('change', () => {
        const selectedType = dom.typeIncome.checked ? 'income' : 'expense';
        populateCategorySelect(selectedType);
        dom.categoryError.textContent = '';
        dom.categorySelect.classList.remove('input-invalid');
      });
    });

    [
      [dom.descriptionInput, dom.descriptionError],
      [dom.amountInput, dom.amountError],
      [dom.dateInput, dom.dateError],
      [dom.categorySelect, dom.categoryError],
    ].forEach(([input, errorEl]) => {
      const eventName = input.tagName === 'SELECT' || input.type === 'date' ? 'change' : 'input';
      input.addEventListener(eventName, () => {
        input.classList.remove('input-invalid');
        input.removeAttribute('aria-invalid');
        errorEl.textContent = '';
      });
    });

    dom.form.addEventListener('submit', handleFormSubmit);
    dom.cancelEditBtn.addEventListener('click', () => {
      resetFormToCreateMode();
      announce('Cancelled editing.');
    });

    dom.breakdownTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.breakdownType = tab.dataset.breakdown;
        renderCategoryBreakdown();
      });
    });

    dom.searchInput.addEventListener('input', (event) => {
      state.filters.search = event.target.value;
      renderTransactionList();
    });

    dom.filterType.addEventListener('change', (event) => {
      state.filters.type = event.target.value;
      state.filters.category = 'all';
      populateFilterCategories();
      renderTransactionList();
    });

    dom.filterCategory.addEventListener('change', (event) => {
      state.filters.category = event.target.value;
      renderTransactionList();
    });

    dom.resetFiltersBtn.addEventListener('click', () => {
      state.filters = { search: '', type: 'all', category: 'all' };
      dom.searchInput.value = '';
      dom.filterType.value = 'all';
      populateFilterCategories();
      dom.filterCategory.value = 'all';
      renderTransactionList();
    });

    dom.transactionList.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const { action, id } = button.dataset;
      if (action === 'edit') {
        startEditingTransaction(id);
      } else if (action === 'delete') {
        deleteTransaction(id);
      }
    });

    dom.clearAllBtn.addEventListener('click', handleClearAllClick);
  };

  const init = () => {
    state.transactions = loadTransactions();
    state.secondaryCurrency = loadSecondaryCurrency();
    dom.secondaryCurrency.value = state.secondaryCurrency;

    applyTheme(loadInitialTheme());
    populateCategorySelect('expense');
    populateFilterCategories();
    dom.dateInput.value = getLocalIsoDate(0);

    bindEvents();
    renderAll();
    fetchExchangeRates();
  };

  init();
}

// Export pure helpers for automated testing in Node.js environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CATEGORIES,
    validateTransactionInput,
    calculateSummary,
    calculateCategoryBreakdown,
    buildTrendSeries,
    filterTransactions,
    buildTransactionsCsv,
    formatCurrency,
    formatDate,
    getDateGroupLabel,
  };
}
