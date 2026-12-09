import { state, save } from '../store.js';
import { esc, overallBand, fmtDate, bandColor, confirmDialog } from '../util.js';
import { SKILLS, skillBand } from './dashboard.js';

const COLORS = { listening: '#2a62e8', reading: '#1f9d63', writing: '#e8762a', speaking: '#b043c4' };

function trendChart() {
  const pts = state.attempts.filter(a => typeof a.band === 'number' && COLORS[a.skill]);
  if (pts.length < 2) return '<div class="empty">График появится после 2+ оценённых попыток.</div>';
  const W = 640, H = 240, pad = { l: 34, r: 12, t: 12, b: 28 };
  const t0 = new Date(pts[0].date).getTime(), t1 = new Date(pts[pts.length - 1].date).getTime() || t0 + 1;
  const x = d => pad.l + (W - pad.l - pad.r) * ((new Date(d).getTime() - t0) / Math.max(1, t1 - t0));
  const y = b => H - pad.b - (H - pad.t - pad.b) * (b - 3) / 6;
  let svg = '';
  for (let b = 3; b <= 9; b++) svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(b)}" y2="${y(b)}" stroke="currentColor" stroke-opacity=".1"/><text x="${pad.l - 6}" y="${y(b) + 4}" font-size="11" text-anchor="end" fill="currentColor" opacity=".6">${b}</text>`;
  const tgt = state.profile.target;
  svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(tgt)}" y2="${y(tgt)}" stroke="var(--ok)" stroke-dasharray="5 4"/><text x="${W - pad.r}" y="${y(tgt) - 4}" font-size="11" text-anchor="end" fill="var(--ok)">цель ${tgt}</text>`;
  SKILLS.forEach(s => {
    const p = pts.filter(a => a.skill === s.key);
    if (!p.length) return;
    svg += `<polyline fill="none" stroke="${COLORS[s.key]}" stroke-width="2" points="${p.map(a => `${x(a.date)},${y(Math.max(3, a.band))}`).join(' ')}"/>`;
    svg += p.map(a => `<circle cx="${x(a.date)}" cy="${y(Math.max(3, a.band))}" r="3.5" fill="${COLORS[s.key]}"><title>${esc(a.title)}: ${a.band}</title></circle>`).join('');
  });
  const leg = SKILLS.map((s, i) => `<span class="row" style="gap:4px"><i style="width:10px;height:10px;border-radius:2px;background:${COLORS[s.key]};display:inline-block"></i><small>${s.name}</small></span>`).join('');
  return `<div class="mini-chart"><svg viewBox="0 0 ${W} ${H}">${svg}</svg></div><div class="row">${leg}</div>`;
}

export function render(el) {
  const bands = SKILLS.map(s => skillBand(s.key));
  const est = overallBand(bands);
  const list = [...state.attempts].reverse();
  el.innerHTML = `
  <div class="page-head"><div><h1>📈 Прогресс</h1><p>Баллы по навыкам (среднее последних 3 попыток), динамика и полная история.</p></div></div>
  <div class="grid grid-4">${SKILLS.map((s, i) => `<div class="card"><div class="stat-label">${s.icon} ${s.name}</div><div class="stat">${bands[i] ?? '—'}</div></div>`).join('')}</div>
  <div class="grid grid-2 mt">
    <div class="card"><h3>Динамика</h3>${trendChart()}</div>
    <div class="card"><h3>🧮 Калькулятор Overall Band</h3>
      <p class="muted">Overall — среднее 4 навыков, округлённое до 0.5 (x.25 → x.5, x.75 → x+1).</p>
      <div class="grid grid-4" id="calc">${SKILLS.map((s, i) => `<label class="field">${s.name}<input type="number" min="0" max="9" step="0.5" value="${bands[i] ?? ''}" data-s="${i}"></label>`).join('')}</div>
      <div class="row mt"><span>Overall:</span><span class="band-badge" id="ov">${est ?? '—'}</span></div>
    </div>
  </div>
  <div class="card mt"><h3>История (${list.length})</h3>
    ${list.length ? `<table class="simple"><tr><th>Дата</th><th>Навык</th><th>Задание</th><th>Результат</th><th>Band</th><th></th></tr>
    ${list.map(a => `<tr><td>${fmtDate(a.date)}</td><td>${esc(a.skill)}</td><td>${esc(a.title)}</td><td>${a.total ? `${a.score}/${a.total}` : a.details?.words ? a.details.words + ' слов' : ''}</td><td>${a.band != null ? `<span class="tag ${bandColor(a.band)}">${a.band}</span>` : '—'}</td><td><button class="btn sm ghost" data-del="${a.id}" title="Удалить">🗑</button></td></tr>`).join('')}</table>` : '<div class="empty">Пока нет попыток.</div>'}
  </div>`;
  const inputs = el.querySelectorAll('#calc input');
  inputs.forEach(i => i.oninput = () => { el.querySelector('#ov').textContent = overallBand([...inputs].map(x => x.value === '' ? NaN : +x.value)) ?? '—'; });
  el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!(await confirmDialog('Удалить попытку из истории?', 'Удалить'))) return;
    state.attempts = state.attempts.filter(a => a.id !== b.dataset.del); save(); render(el);
  });
}
