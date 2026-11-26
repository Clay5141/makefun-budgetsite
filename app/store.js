// Store: owns all budget state — loading, saving, month switching, and
// every add / edit / delete / toggle the UI can do.
import { MONTHS_SEED, MONTH_BUDGETS, GOALS_SEED, BILLS_SEED, MONTH_KEYS } from './data.js';

const STORAGE_KEY = 'maple-house-budget-v1';

function freshState() {
  const months = {};
  for (const key of MONTH_KEYS) {
    months[key] = {
      label: MONTHS_SEED[key].label,
      income: MONTHS_SEED[key].income.map((t) => ({ ...t })),
      spending: MONTHS_SEED[key].spending.map((t) => ({ ...t })),
      budgets: { ...MONTH_BUDGETS },
    };
  }
  return {
    months,
    goals: GOALS_SEED.map((g) => ({ ...g })),
    bills: BILLS_SEED.map((b) => ({ ...b })),
    paidBills: {}, // "2026-11:b1" -> true
    currentMonth: '2026-11',
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.months || !parsed.months['2026-11']) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: keep working in memory only.
  }
}

export function resetState() {
  const fresh = freshState();
  state.months = fresh.months;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  state.paidBills = fresh.paidBills;
  state.currentMonth = fresh.currentMonth;
  saveState();
}

export function currentMonthData() {
  return state.months[state.currentMonth];
}

export function setMonth(key) {
  if (state.months[key]) {
    state.currentMonth = key;
    saveState();
    return true;
  }
  return false;
}

export function stepMonth(direction) {
  const index = MONTH_KEYS.indexOf(state.currentMonth);
  const next = MONTH_KEYS[index + direction];
  if (next) return setMonth(next);
  return false;
}

export function totalIncome(month) {
  return month.income.reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpending(month) {
  return month.spending.reduce((sum, t) => sum + t.amount, 0);
}

export function spendingByCategory(month) {
  const totals = {};
  for (const t of month.spending) totals[t.category] = (totals[t.category] || 0) + t.amount;
  return totals;
}

export function allTransactions(month) {
  return [...month.income, ...month.spending].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function addTransaction(tx) {
  const month = currentMonthData();
  const list = tx.kind === 'income' ? month.income : month.spending;
  list.push({ ...tx, id: 'u' + Date.now().toString(36) });
  saveState();
}

export function deleteTransaction(id) {
  const month = currentMonthData();
  month.income = month.income.filter((t) => t.id !== id);
  month.spending = month.spending.filter((t) => t.id !== id);
  saveState();
}

export function updateBudget(category, amount) {
  currentMonthData().budgets[category] = Math.max(0, Math.round(amount));
  saveState();
}

export function toggleBillPaid(billId) {
  const key = state.currentMonth + ':' + billId;
  if (state.paidBills[key]) delete state.paidBills[key];
  else state.paidBills[key] = true;
  saveState();
}

export function isBillPaid(billId) {
  return Boolean(state.paidBills[state.currentMonth + ':' + billId]);
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, Math.max(0, goal.saved + amount));
  saveState();
}

export function formatMoney(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function formatMoneyCents(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
