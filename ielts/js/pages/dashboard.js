import { state, save, streak, today } from '../store.js';
import { esc, overallBand, roundHalf, fmtDate } from '../util.js';
import { vocabWords } from '../data/vocab.js';
import { icons } from '../icons.js';
import { writingLessons } from '../data/course-writing.js';
import { readingLessons } from '../data/course-reading.js';
import { listeningLessons } from '../data/course-listening.js';
import { speakingLessons } from '../data/course-speaking.js';

export const SKILLS = [
  { key: 'listening', name: 'Listening', lessons: listeningLessons },
  { key: 'reading', name: 'Reading', lessons: readingLessons },
  { key: 'writing', name: 'Writing', lessons: writingLessons },
  { key: 'speaking', name: 'Speaking', lessons: speakingLessons },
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
  const d = new Date(); d.setDate(d.getDate() - 69);
  for (let i = 0; i < 70; i++) {
    const k = today(d); const m = state.activity[k] || 0;
    const lvl = m === 0 ? '' : m < 15 ? 'l1' : m < 40 ? 'l2' : 'l3';
    cells.push(`<div class="${lvl}" title="${k}: ${Math.round(m)} мин"></div>`);
    d.setDate(d.getDate() + 1);
  }
  return `<div class="heat">${cells.join('')}</div>`;
}

// Today's plan follows the course order: theory first, then drills, then practice — for the weakest skill.
function plan() {
  const items = [];
  const bands = SKILLS.map(s => [s, skillBand(s.key), s.lessons.filter(l => state.course[l.id]).length / s.lessons.length]);
  // weakest: least theory done, then lowest band
  bands.sort((a, b) => (a[2] - b[2]) || ((a[1] ?? 0) - (b[1] ?? 0)));
  const [weak] = bands[0];
  const nextLesson = weak.lessons.find(l => !state.course[l.id]);
  if (nextLesson) items.push(['t-' + nextLesson.id, `Теория ${weak.name}: «${nextLesson.title}»`, `#/${weak.key}/learn/${nextLesson.id}`]);
  const second = bands[1][0];
  items.push(['d-' + second.key, `Тренажёр ${second.name}`, `#/${second.key}/drills`]);
  const prac = bands.find(([s, b]) => b == null)?.[0] || bands.slice().sort((a, b) => (a[1] ?? 0) - (b[1] ?? 0))[0][0];
  const pracHref = { listening: '#/listening/practice', reading: '#/reading/practice', writing: '#/writing/practice', speaking: '#/speaking/part2' }[prac.key];
  items.push(['p-' + prac.key, `Практика ${prac.name} в формате экзамена`, pracHref]);
  const due = dueCards();
  items.push(['v', due ? `Повторить ${due} карточек в словаре` : 'Выучить 10 новых слов', '#/vocab/review']);
  return items;
}

function badges() {
  const A = state.attempts;
  const lessonsDone = Object.keys(state.course).filter(k => !k.includes(':')).length;
  const drillRuns = Object.values(state.drills).reduce((s, d) => s + (d.runs || 0), 0);
  const allLessons = SKILLS.reduce((n, s) => n + s.lessons.length, 0);
  const learned = Object.values(state.vocab.cards).filter(c => c.box >= 3).length;
  return [
    ['Первый урок', lessonsDone >= 1, 'Прочитать первый урок теории'],
    ['Теоретик', lessonsDone >= allLessons, `Пройти все ${allLessons} уроков`],
    ['10 тренировок', drillRuns >= 10, 'Пройти 10 наборов тренажёров'],
    ['50 тренировок', drillRuns >= 50, 'Пройти 50 наборов тренажёров'],
    ['Первое эссе', A.some(a => a.skill === 'writing'), 'Сдать первую работу Writing'],
    ['10 эссе', A.filter(a => a.skill === 'writing').length >= 10, 'Сдать 10 работ Writing'],
    ['Полный Listening', A.some(a => a.skill === 'listening' && a.total >= 40), 'Пройти полный тест Listening'],
    ['Мок Speaking', A.some(a => a.skill === 'speaking' && /full/.test(a.testId)), 'Пройти полный Speaking'],
    ['Band 7', A.some(a => a.band >= 7), 'Получить Band 7 в любом тесте'],
    ['Неделя подряд', streak() >= 7, 'Заниматься 7 дней подряд'],
    ['100 слов', learned >= 100, 'Выучить 100 слов (3-я коробка)'],
    ['Быстрое чтение', (state.drills['r-speed']?.wpm || 0) >= 200, 'Читать 200+ слов в минуту с пониманием'],
  ];
}

export function render(el) {
  const p = state.profile;
  const dl = daysLeft();
  const bands = SKILLS.map(s => skillBand(s.key));
  const est = overallBand(bands);
  const minsToday = Math.round(state.activity[today()] || 0);
  const goalPct = Math.min(100, Math.round(minsToday / (p.dailyGoal || 30) * 100));
  const recent = state.attempts.slice(-6).reverse();
  const k = today();
  if (!state.planDone || state.planDone.date !== k) state.planDone = { date: k, ids: [] };
  const done = new Set(state.planDone.ids);
  const items = plan();
  const bdg = badges();
  const got = bdg.filter(b => b[1]).length;

  el.innerHTML = `
  <section class="trf">
    <div class="trf-head">
      <div><span class="kicker">Test Report Form · ${p.module === 'general' ? 'General Training' : 'Academic'}</span><h1>Ваш бланк результатов</h1></div>
      <div style="text-align:right"><div class="muted" style="font-size:12px;font-weight:700">CANDIDATE</div><div class="who">${p.name ? esc(p.name) : '<a href="#/setup">впишите имя</a>'}</div>
      <div class="muted" style="font-size:13px">цель: <b>Band ${esc(p.target)}</b>${p.examDate ? ` · экзамен ${fmtDate(p.examDate)}` : ''}</div></div>
    </div>
    <div class="trf-grid">
      ${SKILLS.map((s, i) => {
        const ld = s.lessons.filter(l => state.course[l.id]).length;
        const n = state.attempts.filter(a => a.skill === s.key).length;
        return `<a class="trf-cell" href="#/${s.key}">
          <span class="lbl">${icons[s.key]} ${s.name}</span>
          <span class="sub">теория ${ld}/${s.lessons.length} · попыток ${n}</span>
          <div class="meter"><div style="width:${ld / s.lessons.length * 100}%"></div></div>
          <div class="box">${bands[i] != null ? `<span class="stamp ${bands[i] >= p.target ? 'ok' : ''}">${bands[i]}</span>` : '<span class="blank">—</span>'}</div>
        </a>`;
      }).join('')}
      <div class="trf-cell"><span class="lbl">Overall Band</span><span class="sub">${est != null ? (est >= p.target ? 'цель достигнута' : `до цели +${(p.target - est).toFixed(1)}`) : 'нужны баллы по всем 4 навыкам'}</span>
        <div class="box" style="height:120px">${est != null ? `<span class="stamp ${est >= p.target ? 'ok' : ''}" style="min-width:96px;height:96px;font-size:48px">${est}</span>` : '<span class="blank">—</span>'}</div></div>
    </div>
    <div class="trf-foot">
      <div><div class="k">До экзамена</div><div class="v">${dl != null ? (dl >= 0 ? dl + ' дн.' : 'прошёл') : '<a href="#/setup" style="font-size:16px">указать дату</a>'}</div></div>
      <div><div class="k">Серия</div><div class="v">${streak()} дн.</div></div>
      <div><div class="k">Сегодня · цель ${p.dailyGoal} мин</div><div class="v">${minsToday} мин</div><div class="meter mt"><div style="width:${goalPct}%"></div></div></div>
    </div>
  </section>

  <div class="grid grid-2 mt" id="dashGrid">
    <div class="sheet">
      <span class="kicker">План на сегодня</span><h3>Следующие шаги</h3>
      ${items.map(([id, t, href]) => `<div class="plan-item ${done.has(id) ? 'done' : ''}"><button class="box" data-pd="${id}" aria-label="Отметить">${done.has(id) ? icons.check : ''}</button><span>${esc(t)}</span><a class="btn sm" href="${href}" data-pgo="${id}">${icons.arrow}</a></div>`).join('')}
      <p class="muted" style="font-size:13px;margin-bottom:0">План строится по курсу: сначала теория слабого раздела, затем тренажёры и практика.</p>
    </div>
    <div class="sheet">
      <span class="kicker">Активность · 10 недель</span><h3>Календарь занятий</h3>
      ${heatmap()}
      <div class="row between mt"><small class="muted">Выучено слов: <b>${Object.values(state.vocab.cards).filter(c => c.box >= 3).length}</b></small><small class="muted">К повтору: <b>${dueCards()}</b></small></div>
    </div>
  </div>

  <div class="sheet mt">
    <div class="row between"><div><span class="kicker">Достижения</span><h3 style="margin:0">Печати: ${got} из ${bdg.length}</h3></div></div>
    <div class="badges mt">${bdg.map(([n, ok, d]) => `<div class="badge ${ok ? '' : 'off'}" title="${esc(d)}"><span class="stamp-word ${ok ? '' : ''}">${esc(n)}</span>${esc(d)}</div>`).join('')}</div>
  </div>

  <div class="sheet mt">
    <div class="row between"><h3 style="margin:0">Последние попытки</h3><a href="#/progress">Вся история ${icons.arrow}</a></div>
    ${recent.length ? recent.map(a => `<div class="list-item"><div><b>${esc(a.title)}</b><br><small class="muted">${a.skill} · ${fmtDate(a.date)}${a.total ? ` · ${a.score}/${a.total}` : ''}</small></div>${a.band != null ? `<span class="stamp sm ${a.band >= p.target ? 'ok' : ''}">${a.band}</span>` : ''}</div>`).join('')
      : '<div class="empty">Пока пусто. Начните с теории любого раздела — результаты появятся здесь.</div>'}
  </div>
  <style>@media(max-width:900px){#dashGrid{grid-template-columns:minmax(0,1fr)}}</style>`;

  const mark = id => { if (!state.planDone.ids.includes(id)) { state.planDone.ids.push(id); save(); } };
  el.querySelectorAll('[data-pd]').forEach(b => b.onclick = () => {
    const id = b.dataset.pd, ids = state.planDone.ids;
    const i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1); else ids.push(id);
    save(); render(el);
  });
  el.querySelectorAll('[data-pgo]').forEach(a => a.addEventListener('click', () => mark(a.dataset.pgo)));
}
