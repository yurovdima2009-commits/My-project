// Minimal SVG chart renderers for Writing Task 1
import { esc } from './util.js';

const COLORS = ['#2a62e8', '#e8762a', '#1f9d63', '#b043c4', '#d4a017', '#6b7c93'];

export function renderChart(c) {
  if (!c) return '';
  if (c.type === 'line') return lineChart(c);
  if (c.type === 'bar') return barChart(c);
  if (c.type === 'pie') return pieCharts(c);
  if (c.type === 'table') return tableChart(c);
  if (c.type === 'process') return processChart(c);
  return '';
}

function legend(series, y, w) {
  const itemW = Math.min(150, (w - 40) / series.length);
  return series.map((s, i) => `<g transform="translate(${40 + i * itemW},${y})"><rect width="12" height="12" fill="${COLORS[i]}" rx="2"/><text x="17" y="10.5" font-size="12" fill="currentColor">${esc(s.name)}</text></g>`).join('');
}

function axes(W, H, pad, max, steps, unit) {
  let g = '';
  for (let i = 0; i <= steps; i++) {
    const v = max / steps * i;
    const y = H - pad.b - (H - pad.t - pad.b) * i / steps;
    g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".12"/>`;
    g += `<text x="${pad.l - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">${Math.round(v)}${unit === '%' ? '%' : ''}</text>`;
  }
  return g;
}

function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  return Math.ceil(v / p * 2) / 2 * p;
}

function lineChart(c) {
  const W = 620, H = 340, pad = { l: 46, r: 20, t: 36, b: 60 };
  const max = c.unit === '%' ? 100 : niceMax(Math.max(...c.series.flatMap(s => s.data)));
  const x = i => pad.l + (W - pad.l - pad.r) * i / (c.labels.length - 1);
  const y = v => H - pad.b - (H - pad.t - pad.b) * v / max;
  let svg = `<text x="${W / 2}" y="20" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor">${esc(c.title)}</text>`;
  svg += axes(W, H, pad, max, 5, c.unit);
  c.labels.forEach((l, i) => svg += `<text x="${x(i)}" y="${H - pad.b + 18}" font-size="12" text-anchor="middle" fill="currentColor">${esc(l)}</text>`);
  c.series.forEach((s, si) => {
    svg += `<polyline fill="none" stroke="${COLORS[si]}" stroke-width="2.5" points="${s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>`;
    s.data.forEach((v, i) => svg += `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${COLORS[si]}"><title>${esc(s.name)} ${c.labels[i]}: ${v}${c.unit === '%' ? '%' : ''}</title></circle>`);
  });
  svg += legend(c.series, H - 22, W);
  return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}">${svg}</svg></div>`;
}

function barChart(c) {
  const W = 620, H = 340, pad = { l: 46, r: 20, t: 36, b: 60 };
  const max = niceMax(Math.max(...c.series.flatMap(s => s.data)));
  const groupW = (W - pad.l - pad.r) / c.labels.length;
  const barW = Math.min(22, (groupW - 16) / c.series.length);
  const y = v => H - pad.b - (H - pad.t - pad.b) * v / max;
  let svg = `<text x="${W / 2}" y="20" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor">${esc(c.title)}</text>`;
  svg += axes(W, H, pad, max, 5, c.unit);
  c.labels.forEach((l, gi) => {
    const gx = pad.l + groupW * gi + (groupW - barW * c.series.length) / 2;
    c.series.forEach((s, si) => {
      const v = s.data[gi];
      svg += `<rect x="${gx + si * barW}" y="${y(v)}" width="${barW - 2}" height="${H - pad.b - y(v)}" fill="${COLORS[si]}" rx="2"><title>${esc(s.name)}, ${esc(l)}: ${v} ${esc(c.unit)}</title></rect>`;
    });
    svg += `<text x="${pad.l + groupW * gi + groupW / 2}" y="${H - pad.b + 18}" font-size="12" text-anchor="middle" fill="currentColor">${esc(l)}</text>`;
  });
  svg += `<text x="14" y="${(H - pad.b + pad.t) / 2}" font-size="11" fill="currentColor" transform="rotate(-90 14 ${(H - pad.b + pad.t) / 2})" text-anchor="middle">${esc(c.unit)}</text>`;
  svg += legend(c.series, H - 22, W);
  return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}">${svg}</svg></div>`;
}

function pieCharts(c) {
  const R = 115, W = 680, H = 320;
  const names = c.pies[0].data.map(d => d[0]);
  let svg = '';
  c.pies.forEach((p, pi) => {
    const cx = 150 + pi * 290, cy = 175;
    const total = p.data.reduce((s, d) => s + d[1], 0);
    let a0 = -Math.PI / 2;
    svg += `<text x="${cx}" y="34" text-anchor="middle" font-size="18" font-weight="600" fill="currentColor">${esc(p.title)}</text>`;
    p.data.forEach(([name, v]) => {
      const a1 = a0 + v / total * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const ci = names.indexOf(name);
      svg += `<path d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="${COLORS[ci]}" stroke="var(--surface)" stroke-width="2"><title>${esc(name)}: ${v}%</title></path>`;
      const am = (a0 + a1) / 2;
      if (v >= 5) svg += `<text x="${cx + R * 0.66 * Math.cos(am)}" y="${cy + R * 0.66 * Math.sin(am) + 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${v}%</text>`;
      else svg += `<text x="${cx + (R + 14) * Math.cos(am)}" y="${cy + (R + 14) * Math.sin(am) + 4}" text-anchor="middle" font-size="11" fill="currentColor">${v}%</text>`;
      a0 = a1;
    });
  });
  svg += names.map((n, i) => `<g transform="translate(${600},${100 + i * 28})"><rect width="14" height="14" fill="${COLORS[i]}" rx="2"/><text x="20" y="12" font-size="15" fill="currentColor">${esc(n)}</text></g>`).join('');
  return `<div class="chart-wrap"><svg viewBox="0 0 ${W + 50} ${H}" role="img" aria-label="Pie charts">${svg}</svg></div>`;
}

function tableChart(c) {
  return `<div class="chart-wrap"><table><tr>${c.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${c.rows.map(r => `<tr>${r.map((v, i) => i ? `<td>${esc(v)}</td>` : `<th style="text-align:left">${esc(v)}</th>`).join('')}</tr>`).join('')}</table></div>`;
}

function processChart(c) {
  const cols = 4, bw = 140, bh = 78, gx = 26, gy = 44;
  const rows = Math.ceil(c.steps.length / cols);
  const W = cols * bw + (cols - 1) * gx + 20, H = rows * bh + (rows - 1) * gy + 20;
  let svg = `<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>`;
  const pos = i => {
    const r = Math.floor(i / cols); let col = i % cols;
    if (r % 2 === 1) col = cols - 1 - col; // snake layout
    return { x: 10 + col * (bw + gx), y: 10 + r * (bh + gy) };
  };
  c.steps.forEach((s, i) => {
    const p = pos(i);
    svg += `<rect x="${p.x}" y="${p.y}" width="${bw}" height="${bh}" rx="10" fill="var(--primary-soft)" stroke="var(--primary)"/>`;
    svg += `<text x="${p.x + 10}" y="${p.y + 18}" font-size="11" font-weight="700" fill="var(--primary)">${i + 1}</text>`;
    const words = s.split(' '); const lines = []; let cur = '';
    words.forEach(w => { if ((cur + ' ' + w).trim().length > 18) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; });
    lines.push(cur.trim());
    lines.slice(0, 3).forEach((l, li) => svg += `<text x="${p.x + bw / 2}" y="${p.y + 36 + li * 16 - (lines.length - 1) * 6}" font-size="13" text-anchor="middle" fill="currentColor">${esc(l)}</text>`);
    if (i < c.steps.length - 1) {
      const q = pos(i + 1);
      let x1, y1, x2, y2;
      if (q.y === p.y) { y1 = y2 = p.y + bh / 2; if (q.x > p.x) { x1 = p.x + bw; x2 = q.x; } else { x1 = p.x; x2 = q.x + bw; } }
      else { x1 = x2 = p.x + bw / 2; y1 = p.y + bh; y2 = q.y; }
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2 + (x2 > x1 ? -2 : x2 < x1 ? 2 : 0)}" y2="${y2 - (y2 > y1 ? 2 : 0)}" stroke="currentColor" stroke-width="1.8" marker-end="url(#arr)"/>`;
    }
  });
  return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Process diagram">${svg}</svg></div>`;
}
