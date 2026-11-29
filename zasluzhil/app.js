// «Заслужил» — трекер дня. Закрой ключевые задачи → откроется сейф с наградами (TikTok, YouTube, игры…).
// Все данные хранятся только в этом браузере/иконке (localStorage, ключ zs_v1).
(() => {
'use strict';

// ============ Утилиты ============
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dparse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (k, n) => { const d = dparse(k); d.setDate(d.getDate() + n); return dkey(d); };
const mkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
function wkey(k) { const d = dparse(k); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const y = d.getFullYear(); const first = new Date(y, 0, 4, 12); const w = 1 + Math.round(((d - first) / 864e5 - 3 + ((first.getDay() + 6) % 7)) / 7); return `${y}-W${pad(w)}`; }
const weekStart = k => { const d = dparse(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dkey(d); };
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const fmtDay = k => dparse(k).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = k => dparse(k).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
let toastT;
function toast(m, ms = 2400) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
const today = () => dkey();

// ============ Данные ============
const KEY = 'zs_v1';
const DEFAULT_REWARDS = [
  { id: 'r1', emoji: '🎵', title: 'TikTok', minutes: 30, url: 'https://www.tiktok.com/' },
  { id: 'r2', emoji: '▶️', title: 'YouTube', minutes: 30, url: 'https://m.youtube.com/' },
  { id: 'r3', emoji: '🎮', title: 'Игры', minutes: 45, url: '' },
  { id: 'r4', emoji: '🍿', title: 'Сериал', minutes: 45, url: '' },
  { id: 'r5', emoji: '💬', title: 'Соцсети', minutes: 20, url: 'https://www.instagram.com/' },
  { id: 'r6', emoji: '🛋', title: 'Просто отдых', minutes: 30, url: '' },
];
const fresh = () => ({
  tasks: [], habits: [], habitLog: {}, goals: [], promises: [],
  rewards: JSON.parse(JSON.stringify(DEFAULT_REWARDS)), sessions: [], active: null, celebrated: {},
  settings: { name: '', base: 60, perTask: 5 },
  ui: { tab: 'today', plan: 'day', planDate: today(), weekOf: today(), monthOf: mkey(), horizon: 'all', archive: false },
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
S.settings = Object.assign(fresh().settings, S.settings); S.ui = Object.assign(fresh().ui, S.ui);
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Не удалось сохранить: память переполнена'); } }, 150); };

// ============ Логика дня ============
function habitOn(h, k) { const wd = dparse(k).getDay(); return h.days.includes(wd) && (!h.from || k >= h.from) && !h.archived; }
function dayItems(k) {
  const items = S.tasks.filter(t => t.scope === 'day' && t.date === k).map(t => ({ kind: 'task', id: t.id, title: t.title, done: !!t.done, key: t.key !== false, time: t.time, goalId: t.goalId }));
  S.habits.filter(h => habitOn(h, k)).forEach(h => items.push({ kind: 'habit', id: h.id, title: h.title, done: !!S.habitLog[k]?.[h.id], key: h.key !== false, time: h.time }));
  return items.sort((a, b) => (a.done - b.done) || (a.time || '99').localeCompare(b.time || '99'));
}
function dayStats(k) {
  const items = dayItems(k); const keys = items.filter(i => i.key);
  const done = keys.filter(i => i.done).length;
  return { items, total: keys.length, done, pct: keys.length ? Math.round(done / keys.length * 100) : 0, open: keys.length > 0 && done === keys.length, bonusDone: items.filter(i => !i.key && i.done).length };
}
function streak() {
  let n = 0; let k = today();
  if (!dayStats(k).open) k = addDays(k, -1);
  for (let i = 0; i < 3650; i++) { const s = dayStats(k); if (!s.open) break; n++; k = addDays(k, -1); }
  return n;
}
function xp() {
  let x = S.tasks.filter(t => t.done).length * 10;
  Object.values(S.habitLog).forEach(d => x += Object.values(d).filter(Boolean).length * 10);
  S.goals.forEach(g => { x += g.steps.filter(s => s.done).length * 20; if (g.doneAt) x += 150; });
  x += S.promises.filter(p => p.status === 'kept').length * 30;
  x += Object.keys(S.celebrated).length * 50;
  return x;
}
const LEVELS = ['Новичок', 'Ученик', 'Практик', 'Упорный', 'Мастер дня', 'Хозяин времени', 'Легенда'];
function level() { const x = xp(); const lv = Math.floor(x / 300) + 1; return { lv, name: LEVELS[Math.min(LEVELS.length - 1, lv - 1)], cur: x % 300, need: 300, x }; }
function bank(k = today()) {
  const st = dayStats(k);
  const stepsToday = S.goals.reduce((n, g) => n + g.steps.filter(s => s.doneAt && dkey(new Date(s.doneAt)) === k).length, 0);
  const earned = st.open ? S.settings.base + st.bonusDone * S.settings.perTask + stepsToday * 10 : 0;
  const spent = S.sessions.filter(s => s.date === k).reduce((a, s) => a + s.used, 0) + (S.active && S.active.date === k ? Math.min(S.active.minutes, Math.ceil((Date.now() - S.active.start) / 6e4)) : 0);
  return { earned, spent, left: Math.max(0, earned - spent), open: st.open, st };
}
const honesty = () => { const k = S.promises.filter(p => p.status === 'kept').length, b = S.promises.filter(p => p.status === 'broken').length; return k + b ? Math.round(k / (k + b) * 100) : null; };

function toggleItem(kind, id, k) {
  let nowDone;
  if (kind === 'habit') { S.habitLog[k] ||= {}; nowDone = !S.habitLog[k][id]; S.habitLog[k][id] = nowDone; if (!nowDone) delete S.habitLog[k][id]; }
  else {
    const t = S.tasks.find(x => x.id === id); if (!t) return;
    t.done = !t.done; t.doneAt = t.done ? Date.now() : null; nowDone = t.done;
    if (t.stepRef) { const g = S.goals.find(x => x.id === t.stepRef.goalId); const s = g?.steps.find(x => x.id === t.stepRef.stepId); if (s) { s.done = t.done; s.doneAt = t.doneAt; } }
  }
  save();
  if (nowDone && k === today()) {
    const st = dayStats(k);
    if (st.open && !S.celebrated[k]) { S.celebrated[k] = Date.now(); save(); setTimeout(() => { confetti(); toast('🔓 Сейф открыт! Выбирай награду', 3500); }, 250); }
    else if (navigator.vibrate) navigator.vibrate(15);
  }
  if (!nowDone && k === today() && S.celebrated[k] && !dayStats(k).open) { delete S.celebrated[k]; save(); }
}

// ============ Отрисовка ============
const app = $('#app');
function render() {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === S.ui.tab));
  ({ today: vToday, plan: vPlan, goals: vGoals, promises: vPromises, rewards: vRewards }[S.ui.tab] || vToday)();
  renderTimer();
}
function head(title, sub) {
  return `<div class="head"><div class="hi"><div class="date">${esc(sub)}</div><h1>${esc(title)}</h1></div><button class="icon-btn" data-act="settings" aria-label="Настройки">⚙️</button></div>`;
}
function itemRow(i, k) {
  return `<div class="task ${i.done ? 'done' : ''}" data-kind="${i.kind}" data-id="${esc(i.id)}" data-day="${k}">
    <button class="chk" data-act="toggle" aria-label="${i.done ? 'Отменить' : 'Выполнено'}">✓</button>
    <div class="body"><div class="t">${esc(i.title)}</div>
      <div class="s">${i.key ? '<span class="key" title="Нужна для открытия сейфа">🔑</span>' : '<span>✨ бонус</span>'}${i.kind === 'habit' ? '<span>🔁 привычка</span>' : ''}${i.time ? `<span>🕐 ${esc(i.time)}</span>` : ''}${i.goalId ? `<span>🎯 ${esc(S.goals.find(g => g.id === i.goalId)?.title || 'цель')}</span>` : ''}</div></div>
    <button class="more" data-act="editItem" aria-label="Изменить">⋯</button></div>`;
}
function vaultSvg(pct, open) {
  const R = 96, C = 2 * Math.PI * R;
  const ticks = Array.from({ length: 60 }, (_, i) => { const big = i % 5 === 0; return `<line x1="120" y1="${big ? 6 : 10}" x2="120" y2="${big ? 20 : 17}" stroke="${big ? 'var(--muted)' : 'var(--faint)'}" stroke-width="${big ? 2.4 : 1.4}" stroke-linecap="round" transform="rotate(${i * 6} 120 120)" opacity="${big ? .9 : .6}"/>`; }).join('');
  return `<svg viewBox="0 0 240 240" aria-hidden="true">
    <defs><linearGradient id="sun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset=".5" stop-color="#ff7a85"/><stop offset="1" stop-color="#b56bff"/></linearGradient>
    <radialGradient id="face" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="1" stop-color="rgba(255,255,255,.02)"/></radialGradient></defs>
    <g class="ticks" style="transform: rotate(${pct * 3.6}deg)">${ticks}</g>
    <circle cx="120" cy="120" r="${R}" fill="none" stroke="var(--card-2)" stroke-width="14"/>
    <circle class="arc" cx="120" cy="120" r="${R}" fill="none" stroke="${open ? 'var(--mint)' : 'url(#sun)'}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" transform="rotate(-90 120 120)"/>
    <circle cx="120" cy="120" r="78" fill="url(#face)" stroke="var(--line)"/>
  </svg>`;
}
function rewardsGrid(b) {
  return `<div class="rewards">${S.rewards.map(r => `<button class="reward ${b.open && b.left > 0 ? '' : 'locked'}" data-act="useReward" data-id="${r.id}"><span class="em">${esc(r.emoji)}</span><span class="n">${esc(r.title)}</span><span class="m">${r.minutes} мин</span></button>`).join('')}</div>`;
}
const QUOTES = ['Дисциплина — это выбор между тем, чего хочешь сейчас, и тем, чего хочешь больше всего.', 'Маленький шаг каждый день сильнее большого рывка раз в месяц.', 'Сначала дело — потом TikTok. Он никуда не убежит.', 'Ты не обязан чувствовать мотивацию. Достаточно начать.', 'Сдержанное обещание себе — самый дорогой подарок.', 'Скучные дела делают интересную жизнь.'];

function vToday() {
  const k = today(); const st = dayStats(k); const b = bank(k); const sk = streak(); const lv = level(); const hon = honesty();
  const keys = st.items.filter(i => i.key), bonus = st.items.filter(i => !i.key);
  const duePromises = S.promises.filter(p => p.status === 'active' && p.due && p.due <= k);
  const weekT = S.tasks.filter(t => t.scope === 'week' && t.period === wkey(k) && !t.done).length;
  const monthT = S.tasks.filter(t => t.scope === 'month' && t.period === mkey() && !t.done).length;
  const left = st.total - st.done;
  app.innerHTML = `
  ${head(S.settings.name ? `Привет, ${S.settings.name}` : 'Твой день', fmtDay(k))}
  <div class="chips">
    <span class="pill">🔥 <b class="num">${sk}</b> ${plural(sk, 'день', 'дня', 'дней')} подряд</span>
    <span class="pill">⭐ ${lv.lv} · ${esc(lv.name)}</span>
    ${hon !== null ? `<span class="pill">🤝 слово: <b class="num">${hon}%</b></span>` : ''}
  </div>
  <div class="vault-wrap"><div class="vault ${st.open ? 'open' : ''}">${vaultSvg(st.pct, st.open)}
    <div class="center"><div><span class="lock">${st.open ? '🔓' : '🔒'}</span><div class="pct num">${st.pct}%</div>
    <div class="lbl">${!st.total ? 'Добавь задачи на сегодня' : st.open ? 'Сейф открыт' : `осталось ${left} ${plural(left, 'задача', 'задачи', 'задач')}`}</div></div></div></div></div>
  ${st.open ? `<button class="btn sun block" data-act="tab" data-v="rewards">🎁 Выбрать награду · ${b.left} мин</button>` : ''}
  <div class="section"><div class="sec-h"><h2>🔑 Ключевые на сегодня</h2><span class="meta num">${st.done}/${st.total}</span></div>
    <div class="list">${keys.map(i => itemRow(i, k)).join('') || `<div class="card empty"><b>Пока пусто</b>Запиши, что обязательно сделать сегодня. Когда всё будет отмечено — откроется сейф с наградами.</div>`}</div>
    <form class="add" data-form="quick"><input id="quick" placeholder="Что нужно сделать сегодня?" autocomplete="off" enterkeyhint="done"><button class="btn sun" type="submit" aria-label="Добавить">＋</button></form>
    <div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="newTask">⚙️ Подробнее: время, повтор, бонус</button></div>
  </div>
  ${bonus.length ? `<div class="section"><div class="sec-h"><h2>✨ Бонусные</h2><span class="meta">+${S.settings.perTask} мин за каждую</span></div><div class="list">${bonus.map(i => itemRow(i, k)).join('')}</div></div>` : ''}
  ${duePromises.length ? `<div class="section"><div class="sec-h"><h2>🤝 Обещания на сегодня</h2></div><div class="list">${duePromises.map(promiseCard).join('')}</div></div>` : ''}
  ${weekT || monthT ? `<div class="section"><button class="card" data-act="tab" data-v="plan" style="width:100%;text-align:left;display:flex;gap:10px;align-items:center"><span style="font-size:22px">🗓</span><span style="flex:1">${weekT ? `На этой неделе ещё ${weekT} ${plural(weekT, 'дело', 'дела', 'дел')}` : ''}${weekT && monthT ? ' · ' : ''}${monthT ? `в этом месяце ${monthT}` : ''}</span><span>›</span></button></div>` : ''}
  <div class="section"><div class="sec-h"><h2>🎁 Награды</h2><span class="meta">${b.open ? `осталось ${b.left} мин` : 'закрыты'}</span></div>${rewardsGrid(b)}</div>
  <div class="section quote">«${QUOTES[dparse(k).getDate() % QUOTES.length]}»</div>`;
}

function vPlan() {
  const m = S.ui.plan;
  let body = '';
  if (m === 'day') {
    const sel = S.ui.planDate; const start = addDays(today(), -3);
    const days = Array.from({ length: 21 }, (_, i) => addDays(start, i));
    const st = dayStats(sel);
    body = `<div class="days" id="days">${days.map(k => { const s = dayStats(k); return `<button class="day ${k === sel ? 'on' : ''} ${k === today() ? 'today' : ''}" data-act="pickDay" data-v="${k}"><small>${WD[dparse(k).getDay()]}</small><b>${dparse(k).getDate()}</b><i class="${s.open ? 'full' : s.done ? 'part' : ''}"></i></button>`; }).join('')}</div>
      <div class="sec-h" style="margin-top:12px"><h2 style="text-transform:capitalize">${esc(fmtDay(sel))}</h2><span class="meta num">${st.done}/${st.total} 🔑</span></div>
      <div class="list">${st.items.map(i => itemRow(i, sel)).join('') || `<div class="card empty">На этот день ничего не запланировано</div>`}</div>
      <form class="add" data-form="planDay"><input id="planIn" placeholder="Добавить дело на ${esc(fmtShort(sel))}" autocomplete="off"><button class="btn sun" type="submit">＋</button></form>`;
  } else if (m === 'week') {
    const wk = wkey(S.ui.weekOf); const ws = weekStart(S.ui.weekOf);
    const list = S.tasks.filter(t => t.scope === 'week' && t.period === wk);
    body = `<div class="row" style="justify-content:space-between;margin:4px 0 12px"><button class="btn sm" data-act="weekNav" data-v="-7">‹</button><b>${esc(fmtShort(ws))} — ${esc(fmtShort(addDays(ws, 6)))}</b><button class="btn sm" data-act="weekNav" data-v="7">›</button></div>
      <div class="card" style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:110px">${Array.from({ length: 7 }, (_, i) => { const k = addDays(ws, i); const s = dayStats(k); return `<button data-act="openDay" data-v="${k}" style="border:0;background:transparent;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><div style="width:100%;max-width:26px;border-radius:8px;height:${Math.max(6, s.pct * .62)}px;background:${s.open ? 'var(--mint)' : s.done ? 'var(--sunset)' : 'var(--card-2)'}"></div><small style="color:var(--muted);font-weight:700;font-size:11px">${WD[dparse(k).getDay()]}</small></button>`; }).join('')}</div>
      <div class="section"><div class="sec-h"><h2>Дела на неделю</h2><span class="meta num">${list.filter(t => t.done).length}/${list.length}</span></div>
      <div class="list">${list.map(t => itemRow({ kind: 'task', id: t.id, title: t.title, done: t.done, key: true }, '')).join('') || `<div class="card empty">Что важно успеть за эту неделю?</div>`}</div>
      <form class="add" data-form="planWeek"><input id="planIn" placeholder="Дело на неделю" autocomplete="off"><button class="btn sun" type="submit">＋</button></form></div>`;
  } else {
    const mk = S.ui.monthOf; const [y, mo] = mk.split('-').map(Number);
    const first = new Date(y, mo - 1, 1, 12); const lead = (first.getDay() + 6) % 7; const n = new Date(y, mo, 0).getDate();
    const list = S.tasks.filter(t => t.scope === 'month' && t.period === mk);
    let full = 0;
    const cells = Array.from({ length: lead }, () => '<div class="c blank"></div>').join('') + Array.from({ length: n }, (_, i) => { const k = `${mk}-${pad(i + 1)}`; const s = dayStats(k); if (s.open) full++; const l = s.open ? 'l3' : s.pct >= 50 ? 'l2' : s.done ? 'l1' : ''; return `<button class="c ${l} ${k === today() ? 'today' : ''}" data-act="openDay" data-v="${k}">${i + 1}</button>`; }).join('');
    body = `<div class="row" style="justify-content:space-between;margin:4px 0 12px"><button class="btn sm" data-act="monthNav" data-v="-1">‹</button><b style="text-transform:capitalize">${MONTHS[mo - 1]} ${y}</b><button class="btn sm" data-act="monthNav" data-v="1">›</button></div>
      <div class="card"><div class="cal">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(d => `<div class="wd">${d}</div>`).join('')}${cells}</div>
      <div class="row" style="margin-top:12px;font-size:13px;color:var(--muted)">🔓 Сейф открыт <b style="color:var(--text)">${full}</b> ${plural(full, 'день', 'дня', 'дней')} из ${n}</div></div>
      <div class="section"><div class="sec-h"><h2>Цели месяца</h2><span class="meta num">${list.filter(t => t.done).length}/${list.length}</span></div>
      <div class="list">${list.map(t => itemRow({ kind: 'task', id: t.id, title: t.title, done: t.done, key: true }, '')).join('') || `<div class="card empty">Что хочешь сделать в этом месяце?</div>`}</div>
      <form class="add" data-form="planMonth"><input id="planIn" placeholder="Дело на месяц" autocomplete="off"><button class="btn sun" type="submit">＋</button></form></div>`;
  }
  app.innerHTML = `${head('План', 'день · неделя · месяц')}
    <div class="seg">${[['day', 'День'], ['week', 'Неделя'], ['month', 'Месяц']].map(([v, n]) => `<button class="${m === v ? 'on' : ''}" data-act="planMode" data-v="${v}">${n}</button>`).join('')}</div>
    <div style="margin-top:12px">${body}</div>
    <div class="section"><div class="sec-h"><h2>🔁 Привычки</h2><span class="meta">повторяются сами</span></div>
    <div class="list">${S.habits.filter(h => !h.archived).map(h => `<div class="task" data-kind="habit" data-id="${h.id}"><span style="font-size:20px;width:30px;text-align:center">🔁</span><div class="body"><div class="t">${esc(h.title)}</div><div class="s"><span>${h.days.length === 7 ? 'каждый день' : h.days.map(d => WD[d]).join(', ')}</span>${h.key !== false ? '<span>🔑</span>' : '<span>✨ бонус</span>'}</div></div><button class="more" data-act="editHabit" aria-label="Изменить">⋯</button></div>`).join('') || `<div class="card empty">Например: «Зарядка», «Читать 20 минут», «Без сладкого». Создай через «＋» → «Повтор».</div>`}</div></div>`;
  if (m === 'day') setTimeout(() => { const el = $('.day.on'); el?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
}

const HORIZONS = { month: 'На месяц', year: 'На год', '5y': 'На 5 лет', life: 'На жизнь' };
function goalCard(g) {
  const done = g.steps.filter(s => s.done).length; const pct = g.steps.length ? Math.round(done / g.steps.length * 100) : (g.doneAt ? 100 : 0);
  return `<div class="goal" data-id="${g.id}">
    <div class="goal-top"><span class="em">${esc(g.emoji || '🎯')}</span><div style="flex:1;min-width:0"><h3>${esc(g.title)}</h3><div class="why">${esc(HORIZONS[g.horizon] || '')}${g.deadline ? ' · до ' + esc(fmtShort(g.deadline)) : ''}${g.doneAt ? ' · ✅ достигнута' : ''}</div></div><button class="more icon-btn" style="width:34px;height:34px;font-size:15px" data-act="editGoal" data-id="${g.id}" aria-label="Изменить">⋯</button></div>
    ${g.why ? `<div class="why">💭 ${esc(g.why)}</div>` : ''}
    <div class="row" style="flex-wrap:nowrap"><div class="bar" style="flex:1"><div style="width:${pct}%"></div></div><b class="num" style="font-size:13px">${pct}%</b></div>
    <div>${g.steps.map(s => `<div class="step ${s.done ? 'done' : ''}"><button class="chk" data-act="toggleStep" data-g="${g.id}" data-s="${s.id}" aria-label="Шаг выполнен">✓</button><span style="flex:1">${esc(s.title)}</span>${!s.done ? `<button class="btn sm ghost" data-act="stepToday" data-g="${g.id}" data-s="${s.id}" title="Добавить в задачи на сегодня">→ сегодня</button>` : ''}</div>`).join('')}</div>
    <form class="add" data-form="step" data-g="${g.id}" style="margin-top:0"><input placeholder="Следующий шаг…" autocomplete="off"><button class="btn sm" type="submit">＋</button></form>
  </div>`;
}
function vGoals() {
  const h = S.ui.horizon; const list = S.goals.filter(g => h === 'all' || g.horizon === h);
  app.innerHTML = `${head('Цели', 'большое делается маленькими шагами')}
    <div class="seg">${[['all', 'Все'], ['month', 'Месяц'], ['year', 'Год'], ['5y', '5 лет'], ['life', 'Жизнь']].map(([v, n]) => `<button class="${h === v ? 'on' : ''}" data-act="horizon" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="list" style="margin-top:14px;gap:12px">${list.map(goalCard).join('') || `<div class="card empty"><b>Здесь живут большие мечты</b>Купить машину, выучить английский, накопить на поездку… Разбей цель на шаги — и отправляй по шагу в задачи дня.</div>`}</div>
    <button class="btn sun block" data-act="newGoal" style="margin-top:14px">＋ Новая цель</button>`;
}

function promiseCard(p) {
  const over = p.status === 'active' && p.due && p.due < today();
  return `<div class="promise ${p.status}">
    <div class="txt">${esc(p.text)}</div>
    <div class="s">${p.to && p.to !== 'себе' ? `Кому: ${esc(p.to)}` : 'Себе'}${p.due ? ` · ${over ? '⚠️ срок прошёл ' : 'до '}${esc(fmtShort(p.due))}` : ''}${p.status === 'kept' ? ' · ✅ сдержал' : p.status === 'broken' ? ' · ❌ не сдержал' : ''}</div>
    ${p.status === 'active' ? `<div class="row"><button class="btn sm mint" data-act="keep" data-id="${p.id}">✓ Сдержал</button><button class="btn sm" data-act="break" data-id="${p.id}">Не сдержал</button><button class="btn sm ghost" data-act="editPromise" data-id="${p.id}">⋯</button></div>` : `<div class="row"><button class="btn sm ghost" data-act="reopen" data-id="${p.id}">↺ Вернуть</button><button class="btn sm ghost danger" data-act="delPromise" data-id="${p.id}">Удалить</button></div>`}
  </div>`;
}
function vPromises() {
  const act = S.promises.filter(p => p.status === 'active').sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const old = S.promises.filter(p => p.status !== 'active').sort((a, b) => (b.closedAt || 0) - (a.closedAt || 0));
  const hon = honesty(); const kept = S.promises.filter(p => p.status === 'kept').length;
  app.innerHTML = `${head('Обещания', 'слово — дороже всего')}
    <div class="card honesty"><div class="big num">${hon === null ? '—' : hon + '%'}</div><div style="flex:1;font-size:13.5px;color:var(--muted)">${hon === null ? 'Здесь будет твой «рейтинг слова»: сколько обещаний ты сдержал.' : `Сдержано ${kept} из ${kept + S.promises.filter(p => p.status === 'broken').length}. ${hon >= 90 ? 'Тебе можно верить 💎' : hon >= 70 ? 'Хорошо, но можно лучше' : 'Обещай меньше — выполняй больше'}`}</div></div>
    <div class="section"><div class="sec-h"><h2>Активные</h2><span class="meta">${act.length}</span></div>
    <div class="list">${act.map(promiseCard).join('') || `<div class="card empty">«Не буду есть сладкое неделю», «Позвоню бабушке в субботу», «Верну долг Саше до пятницы»…</div>`}</div>
    <button class="btn sun block" data-act="newPromise" style="margin-top:12px">＋ Дать обещание</button></div>
    ${old.length ? `<div class="section"><button class="btn ghost block" data-act="archive">${S.ui.archive ? 'Скрыть' : 'Показать'} архив (${old.length})</button>${S.ui.archive ? `<div class="list" style="margin-top:10px">${old.map(promiseCard).join('')}</div>` : ''}</div>` : ''}`;
}

function vRewards() {
  const b = bank(); const st = b.st; const left = st.total - st.done;
  const week = S.sessions.filter(s => s.date >= addDays(today(), -6));
  const weekMin = week.reduce((a, s) => a + s.used, 0);
  app.innerHTML = `${head('Награды', 'отдыхай без чувства вины')}
    <div class="bank"><span style="font-size:30px">${b.open ? '🔓' : '🔒'}</span><div class="txt">${b.open ? `Доступно сегодня` : !st.total ? 'Добавь задачи на сегодня и выполни их' : `Закрой ещё ${left} ${plural(left, 'задачу', 'задачи', 'задач')}, чтобы открыть`}</div><div class="big num">${b.open ? b.left : 0}<small style="font:600 13px var(--body);color:var(--muted)"> мин</small></div></div>
    ${rewardsGrid(b)}
    <div class="row" style="margin-top:12px"><button class="btn sm" data-act="newReward">＋ Своя награда</button><button class="btn sm ghost" data-act="editRewards">✏️ Изменить</button></div>
    <div class="section"><div class="sec-h"><h2>Как начисляются минуты</h2></div><div class="card" style="font-size:14px;line-height:1.6">
      🔑 Все ключевые задачи → <b>${S.settings.base} мин</b><br>✨ Каждая бонусная задача → <b>+${S.settings.perTask} мин</b><br>🎯 Шаг к цели сегодня → <b>+10 мин</b><br>
      <span style="color:var(--muted);font-size:13px">Можно поменять в ⚙️ настройках.</span></div></div>
    <div class="section"><div class="sec-h"><h2>За 7 дней</h2><span class="meta">${weekMin} мин отдыха</span></div>
      <div class="list">${week.slice(-6).reverse().map(s => { const r = S.rewards.find(x => x.id === s.rewardId); return `<div class="card" style="display:flex;gap:10px;align-items:center;padding:10px 14px"><span style="font-size:20px">${esc(r?.emoji || '🎁')}</span><span style="flex:1">${esc(r?.title || 'Награда')}</span><span class="num" style="color:var(--muted);font-size:13px">${esc(fmtShort(s.date))} · ${s.used} мин</span></div>`; }).join('') || '<div class="card empty">Ещё не отдыхал по-честному 😉</div>'}</div></div>
    <div class="section"><div class="card" style="font-size:13.5px;line-height:1.55">
      <b>🔒 Хочешь, чтобы TikTok правда не открывался?</b><br>Сайты и приложения не могут блокировать другие приложения — это умеет только айфон. Включи <b>Настройки → Экранное время → Лимиты приложений</b>, поставь TikTok и YouTube на 1 минуту и попроси родителя или друга придумать код-пароль. Открыл сейф здесь — попроси ввести код 😉</div></div>`;
}

// ============ Таймер отдыха ============
let tick = null, beeped = false;
function renderTimer() {
  const a = S.active; const root = $('#timerRoot');
  if (!a) { root.innerHTML = ''; clearInterval(tick); tick = null; return; }
  const r = S.rewards.find(x => x.id === a.rewardId) || { emoji: '🎁', title: 'Отдых' };
  const leftMs = a.start + a.minutes * 6e4 - Date.now(); const over = leftMs <= 0;
  const mm = Math.floor(Math.max(0, leftMs) / 6e4), ss = Math.floor(Math.max(0, leftMs) / 1000) % 60;
  root.innerHTML = `<div class="timer ${over ? 'over' : ''}"><span class="em">${esc(r.emoji)}</span><div class="grow"><div class="clock num">${over ? 'Время!' : `${pad(mm)}:${pad(ss)}`}</div>${over ? 'Отдых закончился — возвращайся к делам 💪' : esc(r.title)}</div>
    ${!over && r.url ? `<a class="btn sm sun" href="${esc(r.url)}" target="_blank" rel="noopener">Открыть</a>` : ''}<button class="btn sm" data-act="stopTimer">${over ? 'Ок' : 'Стоп'}</button></div>`;
  if (over && !beeped) { beeped = true; beep(); }
  if (!tick) tick = setInterval(renderTimer, 1000);
}
function startReward(id) {
  const r = S.rewards.find(x => x.id === id); if (!r) return;
  const b = bank(); const st = b.st;
  if (!b.open) { const left = st.total - st.done; return toast(st.total ? `🔒 Сначала закрой ${left} ${plural(left, 'задачу', 'задачи', 'задач')}` : '🔒 Добавь задачи на сегодня и выполни их'); }
  if (S.active) return toast('Сначала заверши текущий отдых');
  if (b.left <= 0) return toast('Минуты на сегодня закончились. Завтра будут новые 🌙');
  const minutes = Math.min(r.minutes, b.left);
  S.active = { rewardId: r.id, start: Date.now(), minutes, date: today() }; beeped = false; save(); render();
  toast(`${r.emoji} ${minutes} мин — время пошло!`);
  if (r.url) window.open(r.url, '_blank', 'noopener');
}
function stopTimer() {
  const a = S.active; if (!a) return;
  const used = Math.max(1, Math.min(a.minutes, Math.ceil((Date.now() - a.start) / 6e4)));
  S.sessions.push({ rewardId: a.rewardId, date: a.date, used, start: a.start }); S.active = null; save(); render();
}
function beep() {
  try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .25, .5].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.18, c.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + .2); o.start(c.currentTime + t); o.stop(c.currentTime + t + .22); }); } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

// ============ Конфетти ============
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#confetti'), ctx = cv.getContext('2d'); const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  const cols = ['#ffd36b', '#ff7a85', '#b56bff', '#5ef2c2', '#6bb8ff'];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2, y: H * .32, vx: (Math.random() - .5) * 26 * devicePixelRatio, vy: (Math.random() * -18 - 6) * devicePixelRatio, s: (4 + Math.random() * 6) * devicePixelRatio, c: cols[Math.random() * cols.length | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .4 }));
  let f = 0; (function step() { ctx.clearRect(0, 0, W, H); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .6 * devicePixelRatio; p.vx *= .985; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }); if (++f < 150) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H); })();
}

// ============ Шторки (формы) ============
let sheet = null;
const EMOJI_GOALS = ['🎯', '💪', '📚', '💰', '🚗', '🏠', '✈️', '🧠', '❤️', '🎸', '⚽', '🌍', '💻', '🏆', '🧘', '🇬🇧'];
const EMOJI_REWARDS = ['🎵', '▶️', '🎮', '🍿', '💬', '🛋', '🍕', '🎧', '📱', '🛍', '😴', '🍦'];
function openSheet(type, data = {}) { sheet = { type, data: JSON.parse(JSON.stringify(data)) }; renderSheet(); setTimeout(() => $('#sheetRoot [autofocus]')?.focus(), 250); }
function closeSheet() { sheet = null; $('#sheetRoot').innerHTML = ''; }
const opt = (group, v, label, on) => `<button type="button" class="opt ${on ? 'on' : ''}" data-act="opt" data-g="${group}" data-v="${v}">${label}</button>`;
function renderSheet() {
  if (!sheet) return closeSheet();
  const d = sheet.data; let html = '';
  if (sheet.type === 'task') {
    d.when ||= 'today'; d.repeat ||= 'none'; if (d.key === undefined) d.key = true;
    html = `<h3>${d.id ? 'Изменить' : 'Новое дело'}</h3>
      <label class="field"><span>Что сделать</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: сделать домашку по алгебре" autofocus></label>
      ${d.kind === 'habit' ? '' : `<div class="field"><span>Когда</span><div class="row">${opt('when', 'today', 'Сегодня', d.when === 'today')}${opt('when', 'tomorrow', 'Завтра', d.when === 'tomorrow')}${opt('when', 'date', 'Дата', d.when === 'date')}${opt('when', 'week', 'На неделю', d.when === 'week')}${opt('when', 'month', 'На месяц', d.when === 'month')}</div>
        ${d.when === 'date' ? `<input class="inp" type="date" id="fDate" value="${esc(d.date || today())}" style="margin-top:8px">` : ''}</div>`}
      ${d.id && d.kind !== 'habit' ? '' : (['today', 'tomorrow', 'date'].includes(d.when) || d.kind === 'habit') ? `<div class="field"><span>Повтор</span><div class="row">${d.kind === 'habit' ? '' : opt('repeat', 'none', 'Один раз', d.repeat === 'none')}${opt('repeat', 'daily', 'Каждый день', d.repeat === 'daily')}${opt('repeat', 'weekdays', 'Будни', d.repeat === 'weekdays')}${opt('repeat', 'weekend', 'Выходные', d.repeat === 'weekend')}</div></div>` : ''}
      ${['week', 'month'].includes(d.when) && d.kind !== 'habit' ? '' : `<div class="field"><span>Важность</span><div class="row">${opt('key', '1', '🔑 Ключевая — нужна для сейфа', d.key)}${opt('key', '0', `✨ Бонус +${S.settings.perTask} мин`, !d.key)}</div></div>
      <label class="field"><span>Время (необязательно)</span><input class="inp" type="time" id="fTime" value="${esc(d.time || '')}"></label>`}
      ${S.goals.length && d.kind !== 'habit' ? `<label class="field"><span>Относится к цели</span><select class="inp" id="fGoal"><option value="">—</option>${S.goals.map(g => `<option value="${g.id}" ${d.goalId === g.id ? 'selected' : ''}>${esc(g.emoji)} ${esc(g.title)}</option>`).join('')}</select></label>` : ''}
      <div class="row end">${d.id ? `<button class="btn danger ghost" data-act="sheetDelete">Удалить</button>` : ''}<span style="flex:1"></span><button class="btn ghost" data-act="sheetClose">Отмена</button><button class="btn sun" data-act="sheetSave">Сохранить</button></div>`;
  } else if (sheet.type === 'goal') {
    d.horizon ||= 'year'; d.emoji ||= '🎯';
    html = `<h3>${d.id ? 'Изменить цель' : 'Новая цель'}</h3>
      <div class="field"><span>Значок</span><div class="emojis">${EMOJI_GOALS.map(e => `<button type="button" class="${d.emoji === e ? 'on' : ''}" data-act="opt" data-g="emoji" data-v="${e}">${e}</button>`).join('')}</div></div>
      <label class="field"><span>Цель</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: выучить английский до B2" autofocus></label>
      <div class="field"><span>Горизонт</span><div class="row">${Object.entries(HORIZONS).map(([k, n]) => opt('horizon', k, n, d.horizon === k)).join('')}</div></div>
      <label class="field"><span>Зачем мне это (необязательно)</span><input class="inp" id="fWhy" value="${esc(d.why || '')}" placeholder="Чтобы свободно путешествовать"></label>
      <label class="field"><span>Срок (необязательно)</span><input class="inp" type="date" id="fDeadline" value="${esc(d.deadline || '')}"></label>
      ${d.id ? '' : `<label class="field"><span>Первые шаги — каждый с новой строки</span><textarea class="inp" id="fSteps" placeholder="Скачать приложение для слов&#10;Учить 10 слов в день&#10;Найти репетитора"></textarea></label>`}
      <div class="row end">${d.id ? `<button class="btn danger ghost" data-act="sheetDelete">Удалить</button><button class="btn ghost" data-act="goalDone">${d.doneAt ? '↺ Не достигнута' : '🏆 Достигнута!'}</button>` : ''}<span style="flex:1"></span><button class="btn ghost" data-act="sheetClose">Отмена</button><button class="btn sun" data-act="sheetSave">Сохранить</button></div>`;
  } else if (sheet.type === 'promise') {
    d.toKind ||= d.to && d.to !== 'себе' ? 'other' : 'self';
    html = `<h3>${d.id ? 'Изменить обещание' : 'Новое обещание'}</h3>
      <label class="field"><span>Я обещаю…</span><textarea class="inp" id="fText" placeholder="Например: не играть до 22:00 всю неделю" autofocus>${esc(d.text || '')}</textarea></label>
      <div class="field"><span>Кому</span><div class="row">${opt('toKind', 'self', 'Себе', d.toKind === 'self')}${opt('toKind', 'other', 'Другому человеку', d.toKind === 'other')}</div>
      ${d.toKind === 'other' ? `<input class="inp" id="fTo" value="${esc(d.to && d.to !== 'себе' ? d.to : '')}" placeholder="Кому: мама, друг Саша…" style="margin-top:8px">` : ''}</div>
      <label class="field"><span>До какого дня</span><input class="inp" type="date" id="fDue" value="${esc(d.due || '')}"></label>
      <div class="row end">${d.id ? `<button class="btn danger ghost" data-act="sheetDelete">Удалить</button>` : ''}<span style="flex:1"></span><button class="btn ghost" data-act="sheetClose">Отмена</button><button class="btn sun" data-act="sheetSave">Сохранить</button></div>`;
  } else if (sheet.type === 'reward') {
    d.emoji ||= '🎁'; d.minutes ||= 30;
    html = `<h3>${d.id ? 'Изменить награду' : 'Новая награда'}</h3>
      <div class="field"><span>Значок</span><div class="emojis">${EMOJI_REWARDS.map(e => `<button type="button" class="${d.emoji === e ? 'on' : ''}" data-act="opt" data-g="emoji" data-v="${e}">${e}</button>`).join('')}</div></div>
      <label class="field"><span>Название</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: Brawl Stars" autofocus></label>
      <label class="field"><span>Сколько минут</span><input class="inp" type="number" inputmode="numeric" min="5" max="240" step="5" id="fMin" value="${d.minutes}"></label>
      <label class="field"><span>Ссылка, чтобы сразу открыть (необязательно)</span><input class="inp" id="fUrl" value="${esc(d.url || '')}" placeholder="https://www.tiktok.com/"></label>
      <div class="row end">${d.id ? `<button class="btn danger ghost" data-act="sheetDelete">Удалить</button>` : ''}<span style="flex:1"></span><button class="btn ghost" data-act="sheetClose">Отмена</button><button class="btn sun" data-act="sheetSave">Сохранить</button></div>`;
  } else if (sheet.type === 'pickReward') {
    html = `<h3>Какую награду изменить?</h3><div class="list">${S.rewards.map(r => `<button class="card" style="display:flex;gap:12px;align-items:center;text-align:left" data-act="editReward" data-id="${r.id}"><span style="font-size:24px">${esc(r.emoji)}</span><span style="flex:1;font-weight:600">${esc(r.title)}</span><span style="color:var(--muted)">${r.minutes} мин ›</span></button>`).join('')}</div>
      <div class="row end" style="margin-top:14px"><button class="btn ghost" data-act="sheetClose">Готово</button></div>`;
  } else if (sheet.type === 'settings') {
    const st = S.settings; const theme = document.documentElement.dataset.theme || 'auto';
    html = `<h3>Настройки</h3>
      <label class="field"><span>Как тебя зовут</span><input class="inp" id="fName" value="${esc(st.name)}" placeholder="Имя"></label>
      <div class="grid2"><label class="field"><span>Минут за все ключевые</span><input class="inp" type="number" inputmode="numeric" min="0" max="600" step="5" id="fBase" value="${st.base}"></label>
      <label class="field"><span>Минут за бонусную</span><input class="inp" type="number" inputmode="numeric" min="0" max="120" id="fPer" value="${st.perTask}"></label></div>
      <div class="field"><span>Тема</span><div class="row">${opt('theme', 'auto', 'Как на телефоне', theme === 'auto')}${opt('theme', 'dark', '🌙 Тёмная', theme === 'dark')}${opt('theme', 'light', '☀️ Светлая', theme === 'light')}</div></div>
      <div class="field"><span>Резервная копия</span><div class="row"><button class="btn sm" data-act="backup">💾 Скопировать копию</button><button class="btn sm" data-act="restore">📥 Вставить копию</button></div>
      <div style="font-size:12.5px;color:var(--muted)">Все данные хранятся только внутри этой иконки. Если удалить иконку — всё сотрётся. Раз в неделю нажимай «Скопировать копию» и сохраняй текст в «Заметки».</div></div>
      <div class="row end"><button class="btn ghost" data-act="sheetClose">Отмена</button><button class="btn sun" data-act="sheetSave">Сохранить</button></div>`;
  } else if (sheet.type === 'restore') {
    html = `<h3>Вставить резервную копию</h3><label class="field"><span>Текст копии</span><textarea class="inp" id="fBackup" rows="6" placeholder='{"tasks": …}' autofocus></textarea></label>
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">Текущие данные заменятся данными из копии.</div>
      <div class="row end"><button class="btn ghost" data-act="sheetClose">Отмена</button><button class="btn sun" data-act="doRestore">Восстановить</button></div>`;
  }
  $('#sheetRoot').innerHTML = `<div class="sheet-bg" data-act="sheetBg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
}
const DAYS_BY = { daily: [0, 1, 2, 3, 4, 5, 6], weekdays: [1, 2, 3, 4, 5], weekend: [0, 6] };
// Запоминаем всё, что уже введено в форме (форма перерисовывается при выборе вариантов)
function readInputs() { const d = sheet.data; document.querySelectorAll('#sheetRoot [id^="f"]').forEach(el => { d['_' + el.id] = el.value; }); }
function restoreInputs() { const d = sheet.data; document.querySelectorAll('#sheetRoot [id^="f"]').forEach(el => { if (d['_' + el.id] !== undefined) el.value = d['_' + el.id]; }); }
function sheetSave() {
  readInputs(); const d = sheet.data; const t = sheet.type;
  if (t === 'task') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши, что нужно сделать');
    const time = d._fTime || ''; const goalId = d._fGoal || '';
    if (d.kind === 'habit' || (!d.id && d.repeat !== 'none' && ['today', 'tomorrow', 'date'].includes(d.when))) {
      const h = d.kind === 'habit' ? S.habits.find(x => x.id === d.id) : { id: uid(), from: today(), created: Date.now() };
      Object.assign(h, { title, time, key: d.key, days: DAYS_BY[d.repeat] || DAYS_BY.daily });
      if (d.kind !== 'habit') S.habits.push(h);
      toast('🔁 Привычка создана — будет появляться сама');
    } else {
      const task = d.id ? S.tasks.find(x => x.id === d.id) : { id: uid(), created: Date.now(), done: false };
      const scope = d.when === 'week' ? 'week' : d.when === 'month' ? 'month' : 'day';
      const date = d.when === 'today' ? today() : d.when === 'tomorrow' ? addDays(today(), 1) : d.when === 'date' ? (d._fDate || today()) : null;
      Object.assign(task, { title, scope, date, period: scope === 'week' ? wkey(today()) : scope === 'month' ? mkey() : null, key: scope === 'day' ? d.key : true, time: scope === 'day' ? time : '', goalId: goalId || task.goalId || null });
      if (!d.id) S.tasks.push(task);
    }
  } else if (t === 'goal') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши цель');
    const g = d.id ? S.goals.find(x => x.id === d.id) : { id: uid(), created: Date.now(), steps: [] };
    Object.assign(g, { title, emoji: d.emoji, horizon: d.horizon, why: (d._fWhy || '').trim(), deadline: d._fDeadline || '' });
    if (!d.id) { (d._fSteps || '').split('\n').map(s => s.trim()).filter(Boolean).forEach(s => g.steps.push({ id: uid(), title: s, done: false })); S.goals.unshift(g); S.ui.tab = 'goals'; }
  } else if (t === 'promise') {
    const text = (d._fText || $('#fText')?.value || '').trim(); if (!text) return toast('Напиши, что обещаешь');
    const p = d.id ? S.promises.find(x => x.id === d.id) : { id: uid(), created: Date.now(), status: 'active' };
    Object.assign(p, { text, to: d.toKind === 'other' ? ((d._fTo || '').trim() || 'другу') : 'себе', due: d._fDue || '' });
    if (!d.id) S.promises.unshift(p);
  } else if (t === 'reward') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши название');
    let url = (d._fUrl || '').trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    const r = d.id ? S.rewards.find(x => x.id === d.id) : { id: uid() };
    Object.assign(r, { title, emoji: d.emoji, minutes: Math.max(5, Math.min(240, parseInt(d._fMin, 10) || 30)), url });
    if (!d.id) S.rewards.push(r);
  } else if (t === 'settings') {
    S.settings.name = (d._fName || '').trim();
    S.settings.base = Math.max(0, Math.min(600, parseInt(d._fBase, 10) || 0));
    S.settings.perTask = Math.max(0, Math.min(120, parseInt(d._fPer, 10) || 0));
    if (d.theme) { if (d.theme === 'auto') { delete document.documentElement.dataset.theme; try { localStorage.removeItem('zs_theme'); } catch (e) {} } else { document.documentElement.dataset.theme = d.theme; try { localStorage.setItem('zs_theme', d.theme); } catch (e) {} } }
  }
  save(); closeSheet(); render();
}
function sheetDelete() {
  const d = sheet.data; const t = sheet.type;
  if (!d.confirmDel) { d.confirmDel = true; const b = $('[data-act="sheetDelete"]'); if (b) b.textContent = 'Точно удалить?'; return; }
  if (t === 'task' && d.kind === 'habit') { const h = S.habits.find(x => x.id === d.id); if (h) h.archived = true; }
  else if (t === 'task') S.tasks = S.tasks.filter(x => x.id !== d.id);
  else if (t === 'goal') S.goals = S.goals.filter(x => x.id !== d.id);
  else if (t === 'promise') S.promises = S.promises.filter(x => x.id !== d.id);
  else if (t === 'reward') { if (S.rewards.length <= 1) return toast('Нужна хотя бы одна награда'); S.rewards = S.rewards.filter(x => x.id !== d.id); }
  save(); closeSheet(); render();
}

// ============ События ============
document.addEventListener('click', e => {
  const tab = e.target.closest('.tab'); if (tab) { S.ui.tab = tab.dataset.tab; save(); render(); scrollTo(0, 0); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, v = a.dataset.v, id = a.dataset.id;
  const row = a.closest('.task');
  switch (act) {
    case 'tab': S.ui.tab = v; save(); render(); scrollTo(0, 0); break;
    case 'toggle': { toggleItem(row.dataset.kind, row.dataset.id, row.dataset.day || today()); render(); const r = document.querySelector(`.task[data-id="${CSS.escape(row.dataset.id)}"]`); if (r?.classList.contains('done')) r.classList.add('burst'); break; }
    case 'editItem': {
      if (row.dataset.kind === 'habit') { const h = S.habits.find(x => x.id === row.dataset.id); openSheet('task', { kind: 'habit', id: h.id, title: h.title, time: h.time, key: h.key !== false, repeat: h.days.length === 7 ? 'daily' : h.days.length === 5 ? 'weekdays' : 'weekend' }); }
      else { const t = S.tasks.find(x => x.id === row.dataset.id); openSheet('task', { id: t.id, title: t.title, time: t.time, key: t.key !== false, goalId: t.goalId, when: t.scope === 'week' ? 'week' : t.scope === 'month' ? 'month' : t.date === today() ? 'today' : t.date === addDays(today(), 1) ? 'tomorrow' : 'date', date: t.date }); }
      break;
    }
    case 'editHabit': { const h = S.habits.find(x => x.id === row.dataset.id); openSheet('task', { kind: 'habit', id: h.id, title: h.title, time: h.time, key: h.key !== false, repeat: h.days.length === 7 ? 'daily' : h.days.length === 5 ? 'weekdays' : 'weekend' }); break; }
    case 'newTask': openSheet('task', { title: $('#quick')?.value || '' }); break;
    case 'settings': openSheet('settings', {}); break;
    case 'useReward': startReward(id); break;
    case 'stopTimer': stopTimer(); break;
    case 'pickDay': S.ui.planDate = v; save(); render(); break;
    case 'openDay': S.ui.plan = 'day'; S.ui.planDate = v; save(); render(); break;
    case 'planMode': S.ui.plan = v; save(); render(); break;
    case 'weekNav': S.ui.weekOf = addDays(S.ui.weekOf, +v); save(); render(); break;
    case 'monthNav': { const [y, m] = S.ui.monthOf.split('-').map(Number); S.ui.monthOf = mkey(new Date(y, m - 1 + +v, 1)); save(); render(); break; }
    case 'horizon': S.ui.horizon = v; save(); render(); break;
    case 'newGoal': openSheet('goal', {}); break;
    case 'editGoal': openSheet('goal', S.goals.find(g => g.id === id)); break;
    case 'toggleStep': { const g = S.goals.find(x => x.id === a.dataset.g); const s = g?.steps.find(x => x.id === a.dataset.s); if (s) { s.done = !s.done; s.doneAt = s.done ? Date.now() : null; const t = S.tasks.find(x => x.stepRef?.stepId === s.id); if (t) { t.done = s.done; t.doneAt = s.doneAt; } if (s.done) toast('🎯 Шаг сделан! +10 мин к награде'); save(); render(); } break; }
    case 'stepToday': { const g = S.goals.find(x => x.id === a.dataset.g); const s = g?.steps.find(x => x.id === a.dataset.s); if (!s) break; if (S.tasks.some(t => t.stepRef?.stepId === s.id && t.date === today())) { toast('Этот шаг уже в задачах на сегодня'); break; } S.tasks.push({ id: uid(), title: s.title, scope: 'day', date: today(), key: true, done: false, goalId: g.id, stepRef: { goalId: g.id, stepId: s.id }, created: Date.now() }); save(); toast('Добавлено в задачи на сегодня 🔑'); break; }
    case 'goalDone': { const g = S.goals.find(x => x.id === sheet.data.id); if (g) { g.doneAt = g.doneAt ? null : Date.now(); save(); if (g.doneAt) { confetti(); toast('🏆 Цель достигнута! Ты молодец', 3500); } } closeSheet(); render(); break; }
    case 'newPromise': openSheet('promise', {}); break;
    case 'editPromise': openSheet('promise', S.promises.find(p => p.id === id)); break;
    case 'keep': case 'break': { const p = S.promises.find(x => x.id === id); p.status = act === 'keep' ? 'kept' : 'broken'; p.closedAt = Date.now(); save(); if (act === 'keep') { toast('💎 Слово сдержано! +30 опыта'); } render(); break; }
    case 'reopen': { const p = S.promises.find(x => x.id === id); p.status = 'active'; p.closedAt = null; save(); render(); break; }
    case 'delPromise': S.promises = S.promises.filter(x => x.id !== id); save(); render(); break;
    case 'archive': S.ui.archive = !S.ui.archive; save(); render(); break;
    case 'newReward': openSheet('reward', {}); break;
    case 'editRewards': openSheet('pickReward', {}); break;
    case 'editReward': openSheet('reward', S.rewards.find(r => r.id === id)); break;
    case 'opt': { readInputs(); const d = sheet.data; const g = a.dataset.g; d[g] = g === 'key' ? v === '1' : v; if (g === 'when' && ['week', 'month'].includes(v)) d.repeat = 'none'; renderSheet(); restoreInputs(); break; }
    case 'sheetSave': sheetSave(); break;
    case 'sheetDelete': sheetDelete(); break;
    case 'sheetClose': closeSheet(); break;
    case 'sheetBg': if (e.target === a) closeSheet(); break;
    case 'backup': { const txt = JSON.stringify(S); (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast('Копия скопирована — вставь её в «Заметки»', 3500)).catch(() => toast('Не получилось скопировать')); break; }
    case 'restore': openSheet('restore', {}); break;
    case 'doRestore': try { const j = JSON.parse($('#fBackup').value); if (!Array.isArray(j.tasks)) throw 0; S = Object.assign(fresh(), j); save(); closeSheet(); render(); toast('Данные восстановлены'); } catch (err) { toast('Это не похоже на копию «Заслужил»'); } break;
  }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  const inp = f.querySelector('input'); const title = inp.value.trim(); if (!title) return;
  const kind = f.dataset.form; const base = { id: uid(), title, done: false, key: true, created: Date.now() };
  if (kind === 'quick') S.tasks.push({ ...base, scope: 'day', date: today() });
  else if (kind === 'planDay') S.tasks.push({ ...base, scope: 'day', date: S.ui.planDate });
  else if (kind === 'planWeek') S.tasks.push({ ...base, scope: 'week', period: wkey(S.ui.weekOf) });
  else if (kind === 'planMonth') S.tasks.push({ ...base, scope: 'month', period: S.ui.monthOf });
  else if (kind === 'step') { const g = S.goals.find(x => x.id === f.dataset.g); g?.steps.push({ id: uid(), title, done: false }); }
  if (kind === 'quick' && S.celebrated[today()] && !dayStats(today()).open) delete S.celebrated[today()];
  save(); render();
  const again = kind === 'step' ? document.querySelector(`[data-form="step"][data-g="${f.dataset.g}"] input`) : document.querySelector(`[data-form="${kind}"] input`);
  again?.focus();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) closeSheet(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
// В полночь начинается новый день
let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); S.ui.planDate = today(); render(); } }, 30000);

render();
})();
