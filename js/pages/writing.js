import { writingTasks, usefulLanguage, writingChecklist } from '../data/writing.js';
import { writingLessons, writingPhrases, drillParaphrase, drillOverview, drillTrend, drillErrors, drillLinkers, drillCollocations, drillOrder } from '../data/course-writing.js';
import { essayPrompts, letterPrompts, essayTypeDrill, ESSAY_TYPES } from '../data/prompts.js';
import { state, save, addAttempt } from '../store.js';
import { esc, createTimer, wordCount, toast, $, $$, bandColor, fmtDate, confirmDialog, pick } from '../util.js';
import { renderChart } from '../charts.js';
import { gradeWriting, hasKey } from '../ai.js';
import { renderFeedback } from '../feedback.js';
import { renderHub, renderLesson } from '../course.js';
import { runDrill } from '../drills.js';
import { essayReportHTML } from '../analyzer.js';
import { generateTask1 } from '../gen/task1.js';
import { icons } from '../icons.js';

const drills = [
  { id: 'w-type', title: 'Определи тип эссе', desc: 'По формулировке задания определите тип вопроса — основа Task Response.', type: 'mcq', items: essayTypeDrill, count: 12 },
  { id: 'w-para', title: 'Перефраз вступления', desc: 'Выберите лучший перефраз задания для первого предложения.', type: 'mcq', items: drillParaphrase, count: 10 },
  { id: 'w-overview', title: 'Найди лучший overview', desc: 'Описание графика → выберите правильный общий обзор.', type: 'mcq', items: drillOverview, count: 6 },
  { id: 'w-trend', title: 'Язык трендов и цифр', desc: 'Впишите слово: глаголы изменения, наречия, предлоги by/to/at.', type: 'gap', items: drillTrend, count: 12 },
  { id: 'w-link', title: 'Связки и логика', desc: 'However, Despite, Whereas, As a result — что куда.', type: 'mcq', items: drillLinkers, count: 12 },
  { id: 'w-coll', title: 'Коллокации Band 7+', desc: 'pose a threat, raise awareness, meet demand…', type: 'mcq', items: drillCollocations, count: 12 },
  { id: 'w-err', title: 'Найди ошибку', desc: 'Типичные ошибки русскоговорящих: найдите и исправьте.', type: 'error', items: drillErrors, count: 12 },
  { id: 'w-order', title: 'Собери текст', desc: 'Расставьте предложения абзаца или письма в логичном порядке.', type: 'order', items: drillOrder, count: 5 },
];

const allEssays = () => [...writingTasks.filter(t => t.task === 'task2'), ...essayPrompts];
const allLetters = () => [...writingTasks.filter(t => t.module === 'general'), ...letterPrompts];
const findTask = id => writingTasks.find(t => t.id === id) || essayPrompts.find(t => t.id === id) || letterPrompts.find(t => t.id === id) || state.drafts[id]?.task;
const attemptsFor = id => state.attempts.filter(a => a.skill === 'writing' && a.testId === id);

let pTab = 'essay', fType = '', fTopic = '';

function cfg() {
  const done = new Set(state.attempts.filter(a => a.skill === 'writing').map(a => a.testId));
  const total = allEssays().length + allLetters().length + 5;
  return {
    key: 'writing', label: 'Section 3', title: 'Writing', lessons: writingLessons, drills,
    intro: 'Сначала разберитесь, как устроены задания и как их оценивают, затем соберите фразы и коллокации, отработайте навыки на тренажёрах — и пишите. Тем для практики хватит на месяцы.',
    meta: [['60', 'минут'], ['2', 'задания'], [String(total) + '+', 'тем'], ['∞', 'графиков']],
    langCount: `${writingPhrases.length} подборок фраз`, phrases: writingPhrases,
    langIntro: 'Фразы сгруппированы по частям текста. Нажмите на фразу, чтобы услышать её. Выписывайте 3–5 фраз перед каждым эссе и используйте их.',
    practiceDone: done.size, practiceTotal: total, practiceLabel: `${done.size} из ${total}+ заданий`,
    renderPractice: renderPractice,
  };
}

function card(t, href) {
  const last = attemptsFor(t.id).slice(-1)[0];
  const draft = state.drafts[t.id]?.text;
  const first = t.prompt.split('\n')[0];
  return `<a class="sheet test-card" href="${href || '#/writing/t/' + t.id}" style="color:inherit;text-decoration:none">
    <div class="row between"><span class="tag ${t.type === 'op' ? 'red' : ''}">${esc(t.kind)}</span>${t.topic ? `<span class="tag ink">${esc(t.topic)}</span>` : ''}</div>
    <p class="en" style="margin:0;font-size:16px">${esc(first.length > 190 ? first.slice(0, 185) + '…' : first)}</p>
    <small class="muted">${[t.model ? 'есть образец' : '', draft ? 'черновик' : '', last ? `сдано ${fmtDate(last.date)}${last.band != null ? ' · Band ' + last.band : ''}` : ''].filter(Boolean).join(' · ')}</small>
  </a>`;
}

function renderPractice(body) {
  const draw = () => {
    let inner = '';
    if (pTab === 'essay') {
      const topics = [...new Set(allEssays().map(t => t.topic).filter(Boolean))].sort();
      const list = allEssays().filter(t => (!fType || (t.type || typeOf(t)) === fType) && (!fTopic || t.topic === fTopic));
      inner = `<div class="filters">
        <button class="chip ${!fType ? 'on' : ''}" data-ft="">Все типы</button>${Object.entries(ESSAY_TYPES).map(([k, v]) => `<button class="chip ${fType === k ? 'on' : ''}" data-ft="${k}">${v}</button>`).join('')}
      </div>
      <div class="filters"><button class="chip ${!fTopic ? 'on' : ''}" data-fo="">Все темы</button>${topics.map(t => `<button class="chip ${fTopic === t ? 'on' : ''}" data-fo="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="row between mb"><span class="muted">${list.length} тем</span><button class="btn primary sm" id="rnd">${icons.shuffle} Случайная тема</button></div>
      <div class="grid grid-3">${list.map(t => card(t)).join('')}</div>`;
    } else if (pTab === 't1') {
      inner = `<div class="sheet mb"><span class="kicker">Генератор — бесконечная практика</span><h3>Новый график с реалистичными данными</h3>
        <p class="muted">Каждый раз новые данные. После сдачи — автоматический список ключевых особенностей, которые должны быть в вашем overview.</p>
        <div class="row">${[['line', 'Line graph'], ['bar', 'Bar chart'], ['pie', 'Pie charts'], ['table', 'Table'], ['', 'Случайный']].map(([k, n]) => `<a class="btn ${k ? '' : 'primary'}" href="#/writing/gen/${k || 'any'}">${n}</a>`).join('')}</div></div>
        <h3>Задания с образцами ответов</h3>
        <div class="grid grid-3">${writingTasks.filter(t => t.task === 'task1' && t.module === 'academic').map(t => card(t)).join('')}</div>`;
    } else {
      inner = `<div class="grid grid-3">${allLetters().map(t => card(t)).join('')}</div>`;
    }
    body.innerHTML = `<div class="tabs">
      <button data-tab="essay" class="${pTab === 'essay' ? 'active' : ''}">Task 2 · Эссе (${allEssays().length})</button>
      <button data-tab="t1" class="${pTab === 't1' ? 'active' : ''}">Task 1 · Academic</button>
      <button data-tab="letter" class="${pTab === 'letter' ? 'active' : ''}">Task 1 · Письма (${allLetters().length})</button></div>${inner}`;
    $$('[data-tab]', body).forEach(b => b.onclick = () => { pTab = b.dataset.tab; draw(); });
    $$('[data-ft]', body).forEach(b => b.onclick = () => { fType = b.dataset.ft; draw(); });
    $$('[data-fo]', body).forEach(b => b.onclick = () => { fTopic = b.dataset.fo; draw(); });
    const r = $('#rnd', body);
    if (r) r.onclick = () => { const list = allEssays().filter(t => !attemptsFor(t.id).length); location.hash = '#/writing/t/' + pick(list.length ? list : allEssays()).id; };
  };
  draw();
}

function typeOf(t) {
  const k = (t.kind || '').toLowerCase();
  return k.includes('opinion') ? 'op' : k.includes('discuss') ? 'dis' : k.includes('problem') ? 'ps' : k.includes('advant') ? 'adv' : 'two';
}

// ---------- task page ----------
let activeTimer = null;

function renderTask(el, task) {
  const isT1 = task.task === 'task1';
  const minWords = isT1 ? 150 : 250;
  const minutes = isT1 ? 20 : 40;
  const draft = state.drafts[task.id] || { text: '' };
  const lang = isT1 ? (task.module === 'general' ? usefulLanguage.letter : usefulLanguage.task1) : usefulLanguage.task2;
  const checklist = isT1 ? writingChecklist.task1 : writingChecklist.task2;
  const prev = attemptsFor(task.id).slice(-1)[0];
  const plan = draft.plan || {};

  el.innerHTML = `
  <div class="test-bar">
    <div class="row"><a class="btn sm ghost" href="#/writing/practice">${icons.back} Назад</a><b>${isT1 ? 'Task 1' : 'Task 2'} · ${esc(task.kind)}</b></div>
    <div class="row"><span class="timer" id="timer">${minutes}:00</span><button class="btn sm" id="startTimer">${icons.timer} Таймер ${minutes} мин</button><button class="btn primary" id="submit">Сдать работу</button></div>
  </div>
  <div class="split">
    <div class="pane stack">
      <div class="sheet"><span class="kicker">Задание</span><div class="prose en">${esc(task.prompt).split('\n').map(l => l ? `<p>${l}</p>` : '').join('')}</div>${task.chart ? renderChart(task.chart) : ''}</div>
      ${!isT1 ? `<div class="sheet planner"><details ${plan.pos ? 'open' : ''}><summary>План эссе (5 минут)</summary>
        <div class="pl-box mt"><label>Тип и моя позиция</label><textarea data-pl="pos" placeholder="Opinion: I agree, because…">${esc(plan.pos || '')}</textarea></div>
        <div class="pl-box"><label>Абзац 1: идея → объяснение → пример</label><textarea data-pl="i1">${esc(plan.i1 || '')}</textarea></div>
        <div class="pl-box"><label>Абзац 2: идея → объяснение → пример</label><textarea data-pl="i2">${esc(plan.i2 || '')}</textarea></div>
        <div class="pl-box"><label>Фразы и коллокации, которые использую</label><textarea data-pl="ph">${esc(plan.ph || '')}</textarea></div></details></div>` : ''}
      <div class="sheet"><details><summary>Полезные фразы</summary>${lang.map(([h, items]) => `<h4 class="mt">${esc(h)}</h4><ul class="en">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}</details></div>
      ${task.model ? `<div class="sheet"><details id="modelD"><summary>Образец ответа (Band 8–9)</summary><div class="essay mt">${esc(task.model)}</div></details></div>` : ''}
      ${prev?.details?.feedback ? `<div class="sheet"><details><summary>Прошлая AI-оценка: Band ${esc(prev.details.feedback.overall)}</summary><div class="mt">${renderFeedback(prev.details.feedback)}</div></details></div>` : ''}
    </div>
    <div class="pane">
      <div class="sheet">
        <textarea class="editor" id="editor" spellcheck="false" placeholder="Пишите здесь. Абзацы разделяйте пустой строкой. Проверка орфографии выключена, как на компьютерном экзамене.">${esc(draft.text)}</textarea>
        <div class="row between mt"><span id="wc"></span><small class="muted" id="saved"></small></div>
      </div>
    </div>
  </div>
  <div id="after" class="mt"></div>`;

  const ed = $('#editor', el), wc = $('#wc', el), saved = $('#saved', el);
  const store = () => { state.drafts[task.id] = { ...(state.drafts[task.id] || {}), text: ed.value, updated: Date.now(), ...(task.generated ? { task } : {}) }; save(); saved.textContent = 'Черновик сохранён'; };
  const updateWC = () => {
    const n = wordCount(ed.value);
    wc.innerHTML = `<b>${n}</b> слов ${n >= minWords ? '<span class="tag ok">минимум есть</span>' : `<span class="tag warn">ещё ${minWords - n}</span>`}`;
  };
  let saveH;
  ed.addEventListener('input', () => { updateWC(); clearTimeout(saveH); saveH = setTimeout(store, 600); });
  updateWC();
  $$('[data-pl]', el).forEach(t => t.oninput = () => { const d = state.drafts[task.id] || (state.drafts[task.id] = { text: ed.value }); d.plan = { ...(d.plan || {}), [t.dataset.pl]: t.value }; clearTimeout(saveH); saveH = setTimeout(store, 600); });

  let startedAt = Date.now();
  $('#startTimer', el).onclick = (e) => {
    activeTimer?.stop();
    startedAt = Date.now();
    activeTimer = createTimer($('#timer', el), minutes * 60, () => toast('Время вышло! На экзамене работу бы уже забрали.', 4000));
    e.currentTarget.textContent = 'Перезапустить';
  };

  $('#submit', el).onclick = async () => {
    const text = ed.value.trim();
    const n = wordCount(text);
    if (n < 20) { toast('Сначала напишите текст'); return; }
    if (n < minWords && !(await confirmDialog(`В тексте ${n} слов — меньше минимума (${minWords}). За это снижают балл. Всё равно сдать?`, 'Сдать'))) return;
    activeTimer?.stop();
    store();
    const att = addAttempt({ skill: 'writing', testId: task.id, title: `Writing ${isT1 ? 'T1' : 'T2'}: ${task.kind}`, band: null, duration: (Date.now() - startedAt) / 1000, details: { text, words: n } });
    showAfter(el, task, att, checklist, minWords);
  };
}

const CRIT = { task1: ['Task Achievement', 'Coherence & Cohesion', 'Lexical Resource', 'Grammar'], task2: ['Task Response', 'Coherence & Cohesion', 'Lexical Resource', 'Grammar'] };

function showAfter(el, task, att, checklist, minWords) {
  const after = $('#after', el);
  after.innerHTML = `
  <div class="sheet"><span class="kicker">Шаг 1 · автоматическая проверка формы</span><h2>Отчёт проверяющего</h2>${essayReportHTML(att.details.text, { minWords })}</div>
  ${task.facts ? `<div class="sheet mt"><span class="kicker">Ключевые особенности этого графика</span><h3>Есть ли это в вашем overview?</h3><ul>${task.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
  <div class="grid grid-2 mt">
    <div class="sheet rubric"><span class="kicker">Шаг 2 · самопроверка по критериям</span><h3>Чек-лист</h3>
      ${checklist.map((c, i) => `<label><input type="checkbox" data-ck="${i}"> ${esc(c)}</label>`).join('')}
      <h3 class="mt">Оцените себя по 4 критериям</h3>
      ${CRIT[task.task].map((c, i) => `<div class="row between" style="margin:6px 0"><span>${c}</span><select data-cr="${i}"><option value="">—</option>${[4, 5, 6, 7, 8, 9].map(b => `<option>${b}</option>`).join('')}</select></div>`).join('')}
      <div class="row mt"><span class="muted">Итог:</span><b id="selfBand">—</b></div>
    </div>
    <div class="sheet"><span class="kicker">Шаг 3 · сравните с образцом</span>
      ${task.model ? '<p>Откройте образец ответа слева и сравните: структуру, overview/позицию, связки, коллокации. Выпишите 3 фразы, которые возьмёте в следующую работу.</p>' : '<p class="muted">Для этой темы нет образца. Сравните структуру с уроком «Структура эссе» и проверьте фразы из раздела «Язык».</p>'}
      <div class="perf"></div>
      <h3>AI-экзаменатор (по желанию)</h3>
      <p class="muted">Балл по 4 критериям, исправления ошибок и улучшенная версия.</p>
      ${hasKey() ? `<button class="btn" id="aiGrade">Получить AI-оценку</button>` : `<a class="btn ghost" href="#/setup">Подключить в настройках</a>`}
      <div id="aiStatus" class="mt"></div>
    </div>
  </div>
  <div id="aiResult"></div>`;
  after.scrollIntoView({ behavior: 'smooth' });
  $('#modelD', el)?.setAttribute('open', '');

  const crit = [];
  $$('[data-cr]', el).forEach(s => s.onchange = () => {
    crit[+s.dataset.cr] = s.value ? +s.value : null;
    const vals = crit.filter(v => v != null);
    if (vals.length === 4) {
      const avg = vals.reduce((a, b) => a + b, 0) / 4;
      const band = Math.floor(avg * 2 + 0.5) / 2; // IELTS-style rounding to half bands
      $('#selfBand', el).textContent = 'Band ' + band;
      if (!att.details.feedback) { att.band = band; att.selfBand = band; att.details.selfCrit = vals; save(); toast('Самооценка сохранена'); }
    }
  });
  const btn = $('#aiGrade', el);
  if (btn) btn.onclick = async () => {
    btn.disabled = true;
    $('#aiStatus', el).innerHTML = '<span class="spinner"></span> Экзаменатор читает работу… (20–60 секунд)';
    try {
      const fb = await gradeWriting({ taskType: task.task, prompt: task.prompt, essay: att.details.text, module: task.module || state.profile.module });
      att.band = typeof fb.overall === 'number' ? fb.overall : parseFloat(fb.overall);
      att.details.feedback = fb; save();
      $('#aiStatus', el).innerHTML = '<span class="tag ok">Готово</span>';
      $('#aiResult', el).innerHTML = `<div class="mt">${renderFeedback(fb)}</div>`;
    } catch (e) {
      $('#aiStatus', el).innerHTML = `<span class="tag bad">${esc(e.message)}</span>`;
      btn.disabled = false;
    }
  };
}

export function render(el, params) {
  const [a, b] = params;
  const c = cfg();
  if (!a || ['theory', 'language', 'drills', 'practice'].includes(a)) { renderHub(el, c, a); return; }
  if (a === 'learn') { renderLesson(el, c, b); return; }
  if (a === 'drill') { const d = drills.find(x => x.id === b); if (d) runDrill(el, d, '#/writing/drills'); else el.innerHTML = '<div class="empty">Тренажёр не найден</div>'; return; }
  if (a === 'gen') {
    const t = generateTask1(b === 'any' ? undefined : b);
    state.drafts[t.id] = { text: '', task: t, updated: Date.now() };
    // keep only the 15 most recent generated drafts
    const gens = Object.entries(state.drafts).filter(([k, v]) => v.task?.generated).sort((x, y) => (y[1].updated || 0) - (x[1].updated || 0));
    gens.slice(15).forEach(([k]) => delete state.drafts[k]);
    save();
    history.replaceState(null, '', '#/writing/t/' + t.id);
    renderTask(el, t);
  } else {
    const t = findTask(a === 't' ? b : a);
    if (!t) { el.innerHTML = '<div class="empty">Задание не найдено</div>'; return; }
    renderTask(el, t);
  }
  return () => { activeTimer?.stop(); activeTimer = null; };
}
