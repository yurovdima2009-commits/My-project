import { state, streak, today } from '../store.js';
import { esc, overallBand, roundHalf, fmtDate, bandColor } from '../util.js';
import { vocabWords } from '../data/vocab.js';
import { readingTests } from '../data/reading.js';
import { writingTasks } from '../data/writing.js';
import { part2Cards } from '../data/speaking.js';

export const SKILLS = [
  { key: 'listening', name: 'Listening', icon: '🎧' },
  { key: 'reading', name: 'Reading', icon: '📖' },
  { key: 'writing', name: 'Writing', icon: '✍️' },
  { key: 'speaking', name: 'Speaking', icon: '🎤' },
];

// Average of the last 3 banded attempts for a skill
export function skillBand(skill) {
  const list = state.attempts.filter(a => a.skill === skill && typeof a.band === 'number').slice(-3);
  if (!list.length) return null;
  return roundHalf(list.reduce((s, a) => s + a.band, 0) / list.length);
}

export function dueCards() {
  const now = Date.now();
  return vocabWords.concat(state.vocab.custom).filter(w => {
    const c = state.vocab.cards[w.id];
    return c && c.due <= now;
  }).length;
}

function daysLeft() {
  if (!state.profile.examDate) return null;
  const d = new Date(state.profile.examDate + 'T00:00:00');
  return Math.ceil((d - new Date(today() + 'T00:00:00')) / 86400000);
}

function heatmap() {
  const cells = [];
  const d = new Date(); d.setDate(d.getDate() - 55);
  for (let i = 0; i < 56; i++) {
    const k = today(d); const m = state.activity[k] || 0;
    const lvl = m === 0 ? '' : m < 15 ? 'l1' : m < 40 ? 'l2' : 'l3';
    cells.push(`<div class="${lvl}" title="${k}: ${Math.round(m)} мин"></div>`);
    d.setDate(d.getDate() + 1);
  }
  return `<div class="heat">${cells.join('')}</div>`;
}

function plan() {
  const items = [];
  const due = dueCards();
  if (due) items.push([`Повторить ${due} карточек в словаре`, '#/vocab/review']);
  else items.push(['Выучить 10 новых слов', '#/vocab/review']);
  const bands = SKILLS.map(s => [s, skillBand(s.key)]);
  const untouched = bands.filter(([, b]) => b == null);
  const target = untouched.length ? untouched[0][0] : bands.sort((a, b) => a[1] - b[1])[0][0];
  const doneReading = new Set(state.attempts.filter(a => a.skill === 'reading').map(a => a.testId));
  const doneWriting = new Set(state.attempts.filter(a => a.skill === 'writing').map(a => a.testId));
  if (target.key === 'reading') {
    const t = readingTests.find(t => !doneReading.has(t.id)) || readingTests[0];
    items.push([`Reading: «${t.title}» (слабый навык)`, `#/reading/${t.id}`]);
  } else if (target.key === 'listening') items.push(['Listening: пройти одну часть теста (слабый навык)', '#/listening']);
  else if (target.key === 'writing') {
    const t = writingTasks.find(t => t.task === 'task2' && !doneWriting.has(t.id)) || writingTasks[0];
    items.push([`Writing Task 2: ${t.kind} (слабый навык)`, `#/writing/${t.id}`]);
  } else items.push(['Speaking: карточка Part 2 с таймером (слабый навык)', `#/speaking/part2/${part2Cards[Math.floor(Math.random() * part2Cards.length)].id}`]);
  items.push(['Speaking Part 1: ответить на 4 вопроса вслух', '#/speaking/part1']);
  return items;
}

export function render(el) {
  const p = state.profile;
  const dl = daysLeft();
  const bands = SKILLS.map(s => skillBand(s.key));
  const est = overallBand(bands);
  const minsToday = Math.round(state.activity[today()] || 0);
  const goalPct = Math.min(100, Math.round(minsToday / (p.dailyGoal || 30) * 100));
  const learned = Object.values(state.vocab.cards).filter(c => c.box >= 3).length;
  const recent = state.attempts.slice(-6).reverse();

  el.innerHTML = `
  <div class="page-head">
    <div><h1>${p.name ? 'Привет, ' + esc(p.name) + '!' : 'Подготовка к IELTS'}</h1>
    <p>${dl != null ? (dl >= 0 ? `До экзамена <b>${dl}</b> дн.` : 'Дата экзамена прошла — обновите её в настройках') : '<a href="#/settings">Укажите дату экзамена и цель →</a>'} · Модуль: ${p.module === 'general' ? 'General Training' : 'Academic'}</p></div>
    <a class="btn primary" href="#/reading">Начать тренировку</a>
  </div>

  <div class="grid grid-4">
    <div class="card"><div class="stat-label">Цель</div><div class="stat">${esc(p.target)}</div><small>целевой балл</small></div>
    <div class="card"><div class="stat-label">Прогноз</div><div class="stat">${est ?? '—'}</div><small>${est != null ? (est >= p.target ? '🎉 цель достигнута' : `ещё +${(p.target - est).toFixed(1)}`) : 'пройдите тесты'}</small></div>
    <div class="card"><div class="stat-label">Серия</div><div class="stat">🔥 ${streak()}</div><small>дней подряд</small></div>
    <div class="card"><div class="stat-label">Сегодня</div><div class="stat">${minsToday}<small style="font-size:1rem"> / ${p.dailyGoal} мин</small></div><div class="progress mt"><div style="width:${goalPct}%"></div></div></div>
  </div>

  <div class="grid grid-4 mt">
    ${SKILLS.map((s, i) => `
      <a class="card test-card" href="#/${s.key}" style="color:inherit">
        <div class="row between"><h3>${s.icon} ${s.name}</h3>${bands[i] != null ? `<span class="tag ${bandColor(bands[i])}">Band ${bands[i]}</span>` : '<span class="tag">нет данных</span>'}</div>
        <small>${state.attempts.filter(a => a.skill === s.key).length} попыток</small>
        <div class="progress"><div style="width:${bands[i] ? bands[i] / 9 * 100 : 0}%"></div></div>
      </a>`).join('')}
  </div>

  <div class="grid grid-2 mt">
    <div class="card">
      <h3>📋 План на сегодня</h3>
      ${plan().map(([t, href]) => `<div class="list-item"><span>${esc(t)}</span><a class="btn sm" href="${href}">Начать</a></div>`).join('')}
    </div>
    <div class="card">
      <h3>📅 Активность за 8 недель</h3>
      ${heatmap()}
      <div class="row between mt"><small>Слов выучено: <b>${learned}</b></small><small>Карточек к повтору: <b>${dueCards()}</b></small></div>
    </div>
  </div>

  <div class="card mt">
    <div class="row between"><h3 style="margin:0">Последние попытки</h3><a href="#/progress">Вся история →</a></div>
    ${recent.length ? recent.map(a => `<div class="list-item"><div><b>${esc(a.title)}</b><br><small>${a.skill} · ${fmtDate(a.date)}${a.total ? ` · ${a.score}/${a.total}` : ''}</small></div>${a.band != null ? `<span class="tag ${bandColor(a.band)}">Band ${a.band}</span>` : ''}</div>`).join('')
      : '<div class="empty">Пока пусто. Пройдите первый тест — результаты появятся здесь.</div>'}
  </div>`;
}
