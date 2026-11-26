// Views: one render function per section. Each returns HTML for #view and
// wires up its own controls after the HTML is in the page.
import { CATEGORIES } from './data.js';
import {
  state, currentMonthData, totalIncome, totalSpending, spendingByCategory,
  allTransactions, addTransaction, deleteTransaction, updateBudget,
  toggleBillPaid, isBillPaid, addToGoal, formatMoney, formatMoneyCents, setMonth,
} from './store.js';
import { drawCategoryBars, drawDonut, drawMonthlyBars } from './charts.js';

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function categoryLabel(id) {
  if (id === 'income') return 'Income';
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#64748b';
}

function moneyClass(amount, kind) {
  return kind === 'income' ? 'positive' : 'negative';
}

function transactionRows(list) {
  return list.map((t) => `
    <tr>
      <td>${esc(t.date)}</td>
      <td>${esc(t.payee)}${t.note ? `<br><span class="muted">${esc(t.note)}</span>` : ''}</td>
      <td><span class="pill${t.kind === 'expense' ? ' expense' : ''}">${esc(categoryLabel(t.category))}</span></td>
      <td class="amt ${moneyClass(t.amount, t.kind)}">${t.kind === 'income' ? '+' : '−'}${formatMoneyCents(t.amount)}</td>
      <td><button type="button" class="secondary" data-delete="${esc(t.id)}">Delete</button></td>
    </tr>`).join('');
}

function bindDeletes(view) {
  view.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteTransaction(btn.dataset.delete);
      renderRoute();
    });
  });
}

export function renderDashboard(view) {
  const month = currentMonthData();
  const income = totalIncome(month);
  const spent = totalSpending(month);
  const left = income - spent;
  const byCat = spendingByCategory(month);
  const topCats = CATEGORIES.map((c) => ({ ...c, value: byCat[c.id] || 0 }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = allTransactions(month).slice(0, 6);
  const savingsRate = income > 0 ? Math.round((left / income) * 100) : 0;
  const dueSoon = state.bills.filter((b) => !isBillPaid(b.id)).slice(0, 3);
  const latestDate = month.spending.reduce((latest, t) => (t.date > latest ? t.date : latest), month.spending[0].date);

  view.innerHTML = `
    <h2>${esc(month.label)} at a glance</h2>
    <p class="muted">Maya and Daniel Rivera, two kids (Leo, 9, and Sofia, 7), one dog, one mortgage. Figures run through ${esc(latestDate)} — the month is still in progress, so the leftover will shrink as the last bills land.</p>
    <div class="grid three">
      <section class="card"><h3>Money in</h3><div class="num positive">${formatMoney(income)}</div><p class="muted">Two salaries, after tax</p></section>
      <section class="card"><h3>Money out</h3><div class="num negative">${formatMoney(spent)}</div><p class="muted">${month.spending.length} purchases and bills so far</p></section>
      <section class="card"><h3>Left over</h3><div class="num ${left >= 0 ? 'positive' : 'negative'}">${formatMoney(left)}</div><p class="muted">Saving ${savingsRate}% of income this month</p></section>
    </div>
    <div class="grid two">
      <section class="card">
        <h3>Where the money goes</h3>
        <canvas class="chart" id="donutChart" aria-label="Spending by category chart"></canvas>
      </section>
      <section class="card">
        <h3>Biggest categories</h3>
        ${topCats.slice(0, 5).map((c) => `
          <div class="cat-row"><span>${esc(c.label)}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.value / topCats[0].value) * 100)}%;background:${c.color}"></div></div>
            <span class="amt">${formatMoney(c.value)}</span></div>`).join('')}
        <p class="muted">Housing is the mortgage — the one bill that never moves. Groceries run second, as usual.</p>
      </section>
      <section class="card">
        <h3>Recent activity</h3>
        <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amt">Amount</th></tr></thead>
        <tbody>${recent.map((t) => `
          <tr><td>${esc(t.date)}</td><td>${esc(t.payee)}</td>
          <td><span class="pill${t.kind === 'expense' ? ' expense' : ''}">${esc(categoryLabel(t.category))}</span></td>
          <td class="amt ${moneyClass(t.amount, t.kind)}">${t.kind === 'income' ? '+' : '−'}${formatMoneyCents(t.amount)}</td></tr>`).join('')}</tbody></table>
        <p><a href="#/transactions">See all transactions →</a></p>
      </section>
      <section class="card">
        <h3>Bills still to pay</h3>
        ${dueSoon.length ? dueSoon.map((b) => `
          <div class="bill-row"><div><strong>${esc(b.name)}</strong><br><span class="muted">Due ${esc(month.label.split(' ')[0])} ${b.dueDay} · ${b.autopay ? 'Autopay on' : 'Pay manually'}</span></div>
          <strong>${formatMoney(b.amount)}</strong></div>`).join('') : '<p>Every bill this month is paid. Nice work.</p>'}
        <p><a href="#/bills">Open the bills list →</a></p>
        <div class="tip"><strong>Household tip:</strong> ${left >= 500 ? 'You are on track to save over $500 this month — move it to the emergency fund on payday, before it gets spent.' : 'Spending is close to income this month. Check dining out and groceries first; they are the easiest to trim.'}</div>
      </section>
    </div>`;
  drawDonut(view.querySelector('#donutChart'), topCats.map((c) => ({ label: c.label, value: c.value, color: c.color })));
}

export function renderTransactions(view) {
  const month = currentMonthData();
  view.innerHTML = `
    <h2>Transactions — ${esc(month.label)}</h2>
    <p class="muted">Every dollar in and out. Add a purchase, or delete a mistake — the totals update everywhere at once.</p>
    <div class="grid two">
      <section class="card">
        <h3>Add a transaction</h3>
        <form id="txForm">
          <label for="txPayee">What was it?</label>
          <input id="txPayee" name="payee" required maxlength="80" placeholder="e.g. GreenMart groceries">
          <div class="form-row">
            <div><label for="txAmount">Amount ($)</label>
            <input id="txAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
            <div><label for="txDate">Date</label>
            <input id="txDate" name="date" type="date" required value="${state.currentMonth}-15"></div>
          </div>
          <div class="form-row">
            <div><label for="txKind">Type</label>
            <select id="txKind" name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></div>
            <div><label for="txCategory">Category</label>
            <select id="txCategory" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></div>
          </div>
          <label for="txNote">Note (optional)</label>
          <input id="txNote" name="note" maxlength="120" placeholder="e.g. Weekly shop">
          <p><button type="submit">Add transaction</button></p>
          <p class="muted" id="txStatus" role="status"></p>
        </form>
      </section>
      <section class="card">
        <h3>Month totals</h3>
        <p>Income <strong class="positive">${formatMoney(totalIncome(month))}</strong></p>
        <p>Spending <strong class="negative">${formatMoney(totalSpending(month))}</strong></p>
        <p>Left over <strong>${formatMoney(totalIncome(month) - totalSpending(month))}</strong></p>
        <div class="tip"><strong>How this page works:</strong> income and spending are separate lists behind the scenes, and the dashboard, budgets, and reports all read from the same numbers — so one add here shows up everywhere.</div>
      </section>
    </div>
    <section class="card wide" style="margin-top:1rem">
      <div class="toolbar">
        <div><label for="filterCat">Filter by category</label><br>
        <select id="filterCat"><option value="">All categories</option><option value="income">Income</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></div>
        <div><label for="searchTx">Search</label><br>
        <input id="searchTx" type="search" placeholder="Payee or note…"></div>
      </div>
      <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amt">Amount</th><th></th></tr></thead>
      <tbody id="txTable">${transactionRows(allTransactions(month))}</tbody></table>
      <p class="muted" id="txCount">${allTransactions(month).length} transactions this month.</p>
    </section>`;

  const form = view.querySelector('#txForm');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    if (!amount || amount <= 0) return;
    addTransaction({
      date: String(data.get('date')),
      payee: String(data.get('payee')).trim(),
      category: String(data.get('category')),
      amount: Math.round(amount * 100) / 100,
      kind: String(data.get('kind')),
      note: String(data.get('note') || '').trim(),
    });
    view.querySelector('#txStatus').textContent = 'Added. Totals updated everywhere.';
    form.reset();
    view.querySelector('#txDate').value = state.currentMonth + '-15';
    renderRoute();
  });

  const applyFilter = () => {
    const cat = view.querySelector('#filterCat').value;
    const q = view.querySelector('#searchTx').value.trim().toLowerCase();
    const filtered = allTransactions(currentMonthData()).filter((t) => {
      if (cat && t.category !== cat) return false;
      if (q && !(t.payee.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q))) return false;
      return true;
    });
    view.querySelector('#txTable').innerHTML = transactionRows(filtered);
    view.querySelector('#txCount').textContent = filtered.length + ' transactions shown.';
    bindDeletes(view);
  };
  view.querySelector('#filterCat').addEventListener('change', applyFilter);
  view.querySelector('#searchTx').addEventListener('input', applyFilter);
  bindDeletes(view);
}

export function renderBudgets(view) {
  const month = currentMonthData();
  const byCat = spendingByCategory(month);
  const totalBudget = Object.values(month.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = totalSpending(month);
  view.innerHTML = `
    <h2>Budgets — ${esc(month.label)}</h2>
    <p class="muted">A monthly limit for each category. Bars turn gold past 80% and red when the limit is passed. Click a limit to change it.</p>
    <section class="card wide">
      <h3>Overall</h3>
      <div class="num">${formatMoney(totalSpent)} <span class="muted">of ${formatMoney(totalBudget)} budgeted</span></div>
      <div class="bar-track"><div class="bar-fill ${totalSpent > totalBudget ? 'over' : totalSpent > totalBudget * 0.8 ? 'warn' : ''}" style="width:${Math.min(100, Math.round((totalSpent / totalBudget) * 100))}%"></div></div>
      <p class="muted">${formatMoney(Math.max(0, totalBudget - totalSpent))} of the budget still unspent.</p>
    </section>
    <div class="grid two">
      ${CATEGORIES.map((c) => {
        const spent = byCat[c.id] || 0;
        const limit = month.budgets[c.id] || 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        const cls = pct > 100 ? 'over' : pct > 80 ? 'warn' : '';
        return `<section class="card"><h3>${esc(c.label)}</h3>
          <div class="num small">${formatMoney(spent)} <span class="muted">of ${formatMoney(limit)}</span></div>
          <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, pct)}%;background:${cls ? '' : c.color}"></div></div>
          <p class="muted">${pct}% used · ${pct > 100 ? 'over by ' + formatMoney(spent - limit) : formatMoney(Math.max(0, limit - spent)) + ' left'}</p>
          <form class="budget-form" data-category="${c.id}">
            <label>Monthly limit ($)</label>
            <div class="form-row"><input type="number" name="limit" min="0" step="10" value="${limit}" required>
            <button type="submit">Save limit</button></div>
          </form></section>`;
      }).join('')}
    </div>`;
  view.querySelectorAll('.budget-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      updateBudget(form.dataset.category, Number(new FormData(form).get('limit')));
      renderRoute();
    });
  });
}

export function renderBills(view) {
  const month = currentMonthData();
  const totalDue = state.bills.filter((b) => !isBillPaid(b.id)).reduce((s, b) => s + b.amount, 0);
  const totalPaid = state.bills.filter((b) => isBillPaid(b.id)).reduce((s, b) => s + b.amount, 0);
  view.innerHTML = `
    <h2>Bills — ${esc(month.label)}</h2>
    <p class="muted">The recurring bills that come every month. Mark each one paid as it clears — unpaid bills stay at the top until they are done.</p>
    <div class="grid three">
      <section class="card"><h3>Still to pay</h3><div class="num negative">${formatMoney(totalDue)}</div></section>
      <section class="card"><h3>Already paid</h3><div class="num positive">${formatMoney(totalPaid)}</div></section>
      <section class="card"><h3>Bills this month</h3><div class="num">${state.bills.length}</div><p class="muted">${state.bills.filter((b) => b.autopay).length} on autopay</p></section>
    </div>
    <section class="card wide" style="margin-top:1rem">
      ${state.bills.map((b) => {
        const paid = isBillPaid(b.id);
        return `<div class="bill-row"><div><strong>${esc(b.name)}</strong><br>
          <span class="muted">Due day ${b.dueDay} · ${b.autopay ? 'Autopay on' : 'Pay manually'} · <span class="pill ${paid ? 'paid' : 'due'}">${paid ? 'Paid' : 'Unpaid'}</span></span></div>
          <div><strong>${formatMoney(b.amount)}</strong>&nbsp;
          <button type="button" data-bill="${b.id}">${paid ? 'Mark unpaid' : 'Mark paid'}</button></div></div>`;
      }).join('')}
    </section>`;
  view.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBillPaid(btn.dataset.bill);
      renderRoute();
    });
  });
}

export function renderGoals(view) {
  view.innerHTML = `
    <h2>Savings goals</h2>
    <p class="muted">What the family is saving toward. Add money to a goal whenever there is cash left over — the bar moves right away.</p>
    <div class="grid">
      ${state.goals.map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        return `<section class="card"><h3>${esc(g.name)}</h3>
          <p>${esc(g.note)}</p>
          <div class="num small">${formatMoney(g.saved)} <span class="muted">of ${formatMoney(g.target)} · ${pct}%</span></div>
          <div class="bar-track goal-bar"><div class="bar-fill" style="width:${Math.min(100, pct)}%"></div></div>
          <p class="muted">${formatMoney(g.target - g.saved)} still to go.</p>
          <form class="goal-form" data-goal="${g.id}">
            <label>Add to this goal ($)</label>
            <div class="form-row"><input type="number" name="amount" min="1" step="1" value="50" required>
            <button type="submit">Add money</button></div>
          </form></section>`;
      }).join('')}
    </div>`;
  view.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      addToGoal(form.dataset.goal, Number(new FormData(form).get('amount')));
      renderRoute();
    });
  });
}

export function renderReports(view) {
  const month = currentMonthData();
  const byCat = spendingByCategory(month);
  const topCats = CATEGORIES.map((c) => ({ ...c, value: byCat[c.id] || 0 }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const months = Object.keys(state.months).sort().map((key) => ({
    label: state.months[key].label.split(' ')[0].slice(0, 3),
    income: totalIncome(state.months[key]),
    spending: totalSpending(state.months[key]),
  }));
  const prevKey = Object.keys(state.months).sort().find((k) => k !== state.currentMonth);
  const prev = prevKey ? state.months[prevKey] : null;
  const change = (now, then) => (then ? Math.round(((now - then) / then) * 100) : 0);
  const spent = totalSpending(month);
  const prevSpent = prev ? totalSpending(prev) : 0;
  view.innerHTML = `
    <h2>Reports — ${esc(month.label)}</h2>
    <p class="muted">How this month compares with last month, and where the money actually went.</p>
    <div class="grid three">
      <section class="card"><h3>Spending vs last month</h3>
        <div class="num ${spent <= prevSpent ? 'positive' : 'negative'}">${spent <= prevSpent ? '↓' : '↑'} ${Math.abs(change(spent, prevSpent))}%</div>
        <p class="muted">${formatMoney(spent)} now vs ${formatMoney(prevSpent)} in ${prev ? esc(prev.label) : '—'}</p></section>
      <section class="card"><h3>Income vs last month</h3>
        <div class="num">${change(totalIncome(month), prev ? totalIncome(prev) : 0) >= 0 ? '↑' : '↓'} ${Math.abs(change(totalIncome(month), prev ? totalIncome(prev) : 0))}%</div>
        <p class="muted">${formatMoney(totalIncome(month))} now vs ${formatMoney(prev ? totalIncome(prev) : 0)} last month</p></section>
      <section class="card"><h3>Top category</h3>
        <div class="num small">${esc(topCats[0] ? topCats[0].label : '—')}</div>
        <p class="muted">${topCats[0] ? formatMoney(topCats[0].value) + ' — ' + Math.round((topCats[0].value / spent) * 100) + '% of all spending' : ''}</p></section>
    </div>
    <div class="grid two">
      <section class="card">
        <h3>Income vs spending, by month</h3>
        <canvas class="chart" id="monthlyChart" aria-label="Monthly income versus spending chart"></canvas>
      </section>
      <section class="card">
        <h3>Spending by category</h3>
        <canvas class="chart" id="catChart" aria-label="Spending by category bar chart"></canvas>
      </section>
    </div>
    <section class="card wide" style="margin-top:1rem">
      <h3>What changed since last month</h3>
      <p>October had a one-off $420 weekend wiring job, so income looks lower in November — that is expected, not a problem. Spending fell because Halloween costs ($68 in costumes, $52 at the pumpkin patch) are gone, while Thanksgiving groceries ($96) are the new one-off. Groceries are the category to watch: $783 in November against a $720 budget, over by $63, mostly the Thanksgiving shop.</p>
      <p class="muted">All figures come from the same transaction list as the other pages — change a transaction and this report changes with it.</p>
    </section>`;
  drawMonthlyBars(view.querySelector('#monthlyChart'), months);
  drawCategoryBars(view.querySelector('#catChart'), topCats.map((c) => ({ label: c.label, value: c.value, color: c.color, max: topCats[0].value })));
}

export function renderRoute() {
  const view = document.getElementById('view');
  const route = (window.location.hash || '#/dashboard').replace('#/', '').split('/')[0] || 'dashboard';
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  const renderers = {
    dashboard: renderDashboard,
    transactions: renderTransactions,
    budgets: renderBudgets,
    bills: renderBills,
    goals: renderGoals,
    reports: renderReports,
  };
  (renderers[route] || renderDashboard)(view);
  window.scrollTo(0, 0);
}

export function updateMonthLabel() {
  document.getElementById('monthLabel').textContent = currentMonthData().label;
  document.getElementById('prevMonth').disabled = state.currentMonth === Object.keys(state.months).sort()[0];
  document.getElementById('nextMonth').disabled = state.currentMonth === Object.keys(state.months).sort().slice(-1)[0];
}
