// Main entry: wires the month switcher, the reset button, and the hash
// router, then renders the current section.
import { state, stepMonth, resetState } from './store.js';
import { renderRoute, updateMonthLabel } from './views.js';

function refresh() {
  updateMonthLabel();
  renderRoute();
}

document.getElementById('prevMonth').addEventListener('click', () => {
  if (stepMonth(-1)) refresh();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  if (stepMonth(1)) refresh();
});

document.getElementById('resetDemo').addEventListener('click', () => {
  if (window.confirm('Reset all Maple House demo data back to the original figures?')) {
    resetState();
    refresh();
  }
});

window.addEventListener('hashchange', renderRoute);
window.addEventListener('resize', () => {
  // Redraw canvas charts at the new width.
  renderRoute();
});

if (!window.location.hash) window.location.hash = '#/dashboard';
refresh();
