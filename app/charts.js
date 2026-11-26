// Charts: small canvas helpers — a horizontal bar chart and a donut chart.
// No libraries; plain canvas 2D, drawn at device pixel ratio so text stays crisp.
import { formatMoney } from './store.js';

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  return { ctx, width, height };
}

export function drawCategoryBars(canvas, rows) {
  // rows: [{ label, value, color, max }]
  const height = Math.max(160, rows.length * 34 + 16);
  const { ctx, width } = setupCanvas(canvas, height);
  const labelWidth = 118;
  const valueWidth = 64;
  const barX = labelWidth;
  const barWidth = width - labelWidth - valueWidth - 8;
  const max = Math.max(...rows.map((r) => r.value), 1);
  ctx.clearRect(0, 0, width, height);
  rows.forEach((row, i) => {
    const y = 14 + i * 34;
    ctx.fillStyle = '#1d2b22';
    ctx.textAlign = 'right';
    ctx.fillText(row.label, labelWidth - 10, y + 11);
    ctx.fillStyle = '#e8ede7';
    ctx.fillRect(barX, y, barWidth, 16);
    ctx.fillStyle = row.color;
    ctx.fillRect(barX, y, Math.max(2, (row.value / max) * barWidth), 16);
    ctx.fillStyle = '#1d2b22';
    ctx.textAlign = 'left';
    ctx.fillText(formatMoney(row.value), barX + barWidth + 8, y + 12);
  });
}

export function drawDonut(canvas, slices) {
  // slices: [{ label, value, color }] — draws a donut plus a legend.
  const height = 240;
  const { ctx, width } = setupCanvas(canvas, height);
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = 110;
  const cy = height / 2;
  const outer = 92;
  const inner = 58;
  let angle = -Math.PI / 2;
  ctx.clearRect(0, 0, width, height);
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1d2b22';
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(formatMoney(total), cx, cy - 2);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#5d6b60';
  ctx.fillText('spent', cx, cy + 16);
  // Legend, right of the donut.
  let ly = 26;
  ctx.textAlign = 'left';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  for (const slice of slices) {
    ctx.fillStyle = slice.color;
    ctx.fillRect(218, ly - 10, 12, 12);
    ctx.fillStyle = '#1d2b22';
    const pct = Math.round((slice.value / total) * 100);
    ctx.fillText(slice.label + ' — ' + pct + '%', 238, ly + 1);
    ly += 24;
  }
}

export function drawMonthlyBars(canvas, months) {
  // months: [{ label, income, spending }]
  const height = 260;
  const { ctx, width } = setupCanvas(canvas, height);
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const chartTop = 18;
  const chartBottom = height - 30;
  const chartHeight = chartBottom - chartTop;
  const groupWidth = Math.min(160, (width - 40) / months.length);
  const barW = 34;
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = '#dfe6dc';
  ctx.beginPath();
  ctx.moveTo(10, chartBottom);
  ctx.lineTo(width - 10, chartBottom);
  ctx.stroke();
  months.forEach((m, i) => {
    const gx = 30 + i * groupWidth + groupWidth / 2;
    const incomeH = (m.income / max) * chartHeight;
    const spendH = (m.spending / max) * chartHeight;
    ctx.fillStyle = '#1e7a46';
    ctx.fillRect(gx - barW - 4, chartBottom - incomeH, barW, incomeH);
    ctx.fillStyle = '#c98a1b';
    ctx.fillRect(gx + 4, chartBottom - spendH, barW, spendH);
    ctx.fillStyle = '#1d2b22';
    ctx.textAlign = 'center';
    ctx.fillText(m.label, gx, height - 10);
    ctx.fillStyle = '#5d6b60';
    ctx.font = '11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(formatMoney(m.income), gx - barW / 2 - 4, chartBottom - incomeH - 5);
    ctx.fillText(formatMoney(m.spending), gx + barW / 2 + 4, chartBottom - spendH - 5);
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  });
  // Legend
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e7a46';
  ctx.fillRect(14, 2, 12, 12);
  ctx.fillStyle = '#1d2b22';
  ctx.fillText('Income', 30, 12);
  ctx.fillStyle = '#c98a1b';
  ctx.fillRect(96, 2, 12, 12);
  ctx.fillStyle = '#1d2b22';
  ctx.fillText('Spending', 112, 12);
}
