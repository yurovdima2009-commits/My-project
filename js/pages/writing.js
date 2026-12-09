import { writingTasks, usefulLanguage, writingChecklist } from '../data/writing.js';
import { state, save, addAttempt } from '../store.js';
import { esc, createTimer, wordCount, toast, $, bandColor, fmtDate, confirmDialog } from '../util.js';
import { renderChart } from '../charts.js';
import { gradeWriting, hasKey } from '../ai.js';
import { renderFeedback } from '../feedback.js';

let tab = 'task2';

function renderList(el) {
  const groups = {
    task1a: writingTasks.filter(t => t.task === 'task1' && t.module === 'academic'),
    task1g: writingTasks.filter(t => t.task === 'task1' && t.module === 'general'),
    task2: writingTasks.filter(t => t.task === 'task2'),
  };
  const attempts = state.attempts.filter(a => a.skill === 'writing');
  const lastFor = id => attempts.filter(a => a.testId === id).slice(-1)[0];
  const draw = () => {
    el.querySelector('#wlist').innerHTML = groups[tab].map(t => {
      const last = lastFor(t.id);
      const draft = state.drafts[t.id]?.text;
      return `<div class="card test-card">
        <div class="row between"><span class="tag blue">${esc(t.kind)}</span>${t.topic ? `<span class="tag">${esc(t.topic)}</span>` : ''}</div>
        <p style="margin:0">${esc(t.prompt.split('\n')[0])}</p>
        <small>${t.model ? '📄 есть образец ответа · ' : ''}${draft ? '✏️ есть черновик · ' : ''}${last ? `последняя попытка ${fmtDate(last.date)}${last.band != null ? ` · <span class="tag ${bandColor(last.band)}">Band ${last.band}</span>` : ''}` : ''}</small>
        <div class="row"><a class="btn primary sm" href="#/writing/${t.id}">Писать</a></div>
      </div>`;
    }).join('');
    el.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  };
  el.innerHTML = `
  <div class="page-head"><div><h1>✍️ Writing</h1><p>Пишите с таймером и счётчиком слов, сверяйтесь с чек-листом и получайте AI-оценку по 4 критериям IELTS.</p></div></div>
  ${hasKey() ? '' : `<div class="callout warn">AI-оценка выключена. Добавьте свой API-ключ Claude в <a href="#/setup">Настройках</a>, чтобы получать балл, исправления ошибок и улучшенную версию эссе. Без ключа доступны самопроверка и образцы ответов.</div>`}
  <div class="tabs mt">
    <button data-tab="task2">Task 2 · Эссе</button>
    <button data-tab="task1a">Task 1 · Academic</button>
    <button data-tab="task1g">Task 1 · General (письма)</button>
  </div>
  <div class="grid grid-3" id="wlist"></div>`;
  el.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
  draw();
}

let activeTimer = null;

function renderTask(el, task) {
  const isT1 = task.task === 'task1';
  const minWords = isT1 ? 150 : 250;
  const minutes = isT1 ? 20 : 40;
  const draft = state.drafts[task.id] || { text: '' };
  const lang = isT1 ? (task.module === 'general' ? usefulLanguage.letter : usefulLanguage.task1) : usefulLanguage.task2;
  const checklist = isT1 ? writingChecklist.task1 : writingChecklist.task2;
  const prev = state.attempts.filter(a => a.skill === 'writing' && a.testId === task.id).slice(-1)[0];

  el.innerHTML = `
  <div class="test-bar">
    <div class="row"><a class="btn sm ghost" href="#/writing">← Назад</a><b>${isT1 ? 'Task 1' : 'Task 2'} · ${esc(task.kind)}</b></div>
    <div class="row"><span class="timer" id="timer">⏱ ${minutes}:00</span><button class="btn sm" id="startTimer">Старт таймера (${minutes} мин)</button><button class="btn primary" id="submit">Сдать работу</button></div>
  </div>
  <div class="split">
    <div class="pane stack">
      <div class="card"><h3>Задание</h3><div class="prose">${esc(task.prompt).split('\n').map(l => l ? `<p>${l}</p>` : '').join('')}</div>${renderChart(task.chart)}</div>
      <div class="card"><details><summary>🧰 Полезные фразы</summary>${lang.map(([h, items]) => `<h4 class="mt">${esc(h)}</h4><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}</details></div>
      ${task.model ? `<div class="card"><details id="modelD"><summary>📄 Образец ответа (Band 8–9)</summary><div class="essay mt">${esc(task.model)}</div></details></div>` : ''}
      ${prev?.details?.feedback ? `<div class="card"><details><summary>🕘 Прошлая AI-оценка: Band ${esc(prev.details.feedback.overall)}</summary><div class="mt">${renderFeedback(prev.details.feedback)}</div></details></div>` : ''}
    </div>
    <div class="pane">
      <div class="card">
        <textarea class="editor" id="editor" spellcheck="false" placeholder="Начните писать здесь… (проверка орфографии отключена, как на компьютерном экзамене)">${esc(draft.text)}</textarea>
        <div class="row between mt"><span id="wc"></span><small class="muted" id="saved"></small></div>
      </div>
    </div>
  </div>
  <div id="after" class="mt"></div>`;

  const ed = $('#editor', el), wc = $('#wc', el), saved = $('#saved', el);
  const updateWC = () => {
    const n = wordCount(ed.value);
    wc.innerHTML = `<b>${n}</b> слов ${n >= minWords ? '<span class="tag ok">✓ минимум достигнут</span>' : `<span class="tag warn">нужно ещё ${minWords - n}</span>`}`;
  };
  let saveH;
  ed.addEventListener('input', () => {
    updateWC();
    clearTimeout(saveH);
    saveH = setTimeout(() => { state.drafts[task.id] = { text: ed.value, updated: Date.now() }; save(); saved.textContent = 'Черновик сохранён'; }, 600);
  });
  updateWC();

  let startedAt = Date.now();
  $('#startTimer', el).onclick = (e) => {
    activeTimer?.stop();
    startedAt = Date.now();
    activeTimer = createTimer($('#timer', el), minutes * 60, () => toast('Время вышло! На экзамене вы бы уже сдали работу.', 4000));
    e.target.textContent = 'Перезапустить';
  };

  $('#submit', el).onclick = async () => {
    const text = ed.value.trim();
    const n = wordCount(text);
    if (n < 20) { toast('Сначала напишите текст'); return; }
    if (n < minWords && !(await confirmDialog(`В тексте ${n} слов — меньше минимума (${minWords}). За это снижают балл. Всё равно сдать?`, 'Сдать'))) return;
    activeTimer?.stop();
    const att = addAttempt({ skill: 'writing', testId: task.id, title: `Writing ${isT1 ? 'T1' : 'T2'}: ${task.kind}`, band: null, duration: (Date.now() - startedAt) / 1000, details: { text, words: n } });
    showAfter(el, task, att, checklist);
  };
}

function showAfter(el, task, att, checklist) {
  const after = $('#after', el);
  after.innerHTML = `
  <div class="grid grid-2">
    <div class="card rubric"><h3>✅ Самопроверка</h3>
      ${checklist.map((c, i) => `<label><input type="checkbox" data-ck="${i}"> ${esc(c)}</label>`).join('')}
      <div class="row mt"><label class="field">Моя оценка (Band)<select id="selfBand"><option value="">—</option>${[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map(b => `<option>${b}</option>`).join('')}</select></label></div>
    </div>
    <div class="card"><h3>🤖 AI-экзаменатор</h3>
      <p class="muted">Оценка по критериям Task ${task.task === 'task1' ? 'Achievement' : 'Response'}, Coherence & Cohesion, Lexical Resource, Grammar — с исправлениями и улучшенной версией.</p>
      ${hasKey() ? `<button class="btn primary" id="aiGrade">Получить AI-оценку</button>` : `<a class="btn" href="#/setup">Добавить API-ключ</a>`}
      <div id="aiStatus" class="mt"></div>
    </div>
  </div>
  <div id="aiResult"></div>`;
  after.scrollIntoView({ behavior: 'smooth' });
  $('#modelD', el)?.setAttribute('open', '');

  $('#selfBand', el).onchange = (e) => {
    if (att.details.feedback) return; // AI band takes priority
    att.band = e.target.value ? +e.target.value : null; att.selfBand = att.band; save();
    toast('Оценка сохранена');
  };
  const btn = $('#aiGrade', el);
  if (btn) btn.onclick = async () => {
    btn.disabled = true;
    $('#aiStatus', el).innerHTML = '<span class="spinner"></span> Экзаменатор читает вашу работу… (обычно 20–60 секунд)';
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
  const [id] = params;
  if (!id) { renderList(el); return; }
  const task = writingTasks.find(t => t.id === id);
  if (!task) { el.innerHTML = '<div class="empty">Задание не найдено</div>'; return; }
  renderTask(el, task);
  return () => { activeTimer?.stop(); activeTimer = null; };
}
