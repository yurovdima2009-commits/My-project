import { readingTests } from '../data/reading.js';
import { state, addAttempt } from '../store.js';
import { esc, createTimer, rawToBand, toast, $, bandColor, fmtDate, confirmDialog } from '../util.js';
import { numberGroups, renderGroups, collectAnswers, grade, showFeedback, renderQNav, wireQNav, countQuestions } from '../questions.js';

function best(testId) {
  const a = state.attempts.filter(x => x.skill === 'reading' && x.testId === testId);
  return a.length ? a.reduce((m, x) => (x.band > m.band ? x : m)) : null;
}

function renderList(el) {
  el.innerHTML = `
  <div class="page-head"><div><h1>📖 Reading</h1><p>Тексты в формате IELTS Academic: True/False/Not Given, заголовки, сопоставление, пропуски, multiple choice.</p></div></div>
  <div class="callout">На экзамене 3 текста и 40 вопросов за 60 минут — по ~20 минут на текст. Здесь каждый текст — отдельная тренировка, балл пересчитывается на шкалу 40 вопросов. Выделяйте ключевые слова в тексте мышью — это работает как маркер.</div>
  <div class="grid grid-3 mt">
    ${readingTests.map(t => {
      const b = best(t.id);
      return `<div class="card test-card">
        <span class="tag blue">${esc(t.level)}</span>
        <h3>${esc(t.title)}</h3>
        <small>${esc(t.topic)} · ${countQuestions(t.groups)} вопросов · ${t.minutes} мин</small>
        ${b ? `<small>Лучший результат: <b>${b.score}/${b.total}</b> <span class="tag ${bandColor(b.band)}">Band ${b.band}</span></small>` : ''}
        <div class="row"><a class="btn primary sm" href="#/reading/${t.id}">Экзамен ⏱</a><a class="btn sm" href="#/reading/${t.id}/practice">Практика без таймера</a></div>
      </div>`;
    }).join('')}
  </div>
  ${historyBlock()}`;
}

function historyBlock() {
  const list = state.attempts.filter(a => a.skill === 'reading').slice(-8).reverse();
  if (!list.length) return '';
  return `<div class="card mt"><h3>История</h3>${list.map(a => `<div class="list-item"><span>${esc(a.title)} <small class="muted">${fmtDate(a.date)}</small></span><span>${a.score}/${a.total} <span class="tag ${bandColor(a.band)}">${a.band}</span></span></div>`).join('')}</div>`;
}

export function enableHighlight(container) {
  container.addEventListener('mouseup', () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) return;
    try {
      const mark = document.createElement('mark');
      range.surroundContents(mark);
      sel.removeAllRanges();
    } catch { toast('Выделяйте текст в пределах одного абзаца'); }
  });
  container.addEventListener('click', e => {
    if (e.target.tagName === 'MARK') {
      const m = e.target; m.replaceWith(...m.childNodes);
    }
  });
}

let activeTimer = null;

function renderTest(el, test, practice) {
  const groups = numberGroups(test.groups);
  const total = countQuestions(groups);
  let timer = null, submitted = false;

  el.innerHTML = `
  <div class="test-bar">
    <div class="row"><a class="btn sm ghost" href="#/reading">← Назад</a><b>${esc(test.title)}</b></div>
    <div class="row">
      <span class="timer" id="timer"></span>
      <button class="btn sm only-mobile" id="toQ">↓ Вопросы</button>
      <button class="btn sm" id="clearMarks" title="Убрать выделения">🖍 Очистить</button>
      <button class="btn primary" id="submit">Завершить</button>
    </div>
  </div>
  <div id="result"></div>
  <div class="split" id="testRoot">
    <div class="pane card passage" id="passage">
      <h2 style="font-family:var(--font)">${esc(test.title)}</h2>
      ${test.paragraphs.map(([k, t]) => `<p><span class="para-label">${k}</span>${esc(t)}</p>`).join('')}
    </div>
    <div class="pane card" id="questions">
      <div class="mb">${renderQNav(groups)}</div>
      ${renderGroups(groups)}
      <button class="btn primary" id="submit2">Завершить и проверить</button>
    </div>
  </div>`;

  const qRoot = $('#questions', el);
  wireQNav(qRoot);
  enableHighlight($('#passage', el));

  const timerEl = $('#timer', el);
  timer = activeTimer = createTimer(timerEl, practice ? 0 : test.minutes * 60, () => { toast('Время вышло!'); finish(); });

  $('#toQ', el).onclick = () => qRoot.scrollIntoView({ behavior: 'smooth' });
  $('#clearMarks', el).onclick = () => $('#passage', el).querySelectorAll('mark').forEach(m => m.replaceWith(...m.childNodes));

  function finish() {
    if (submitted) return;
    submitted = true;
    timer.stop();
    const answers = collectAnswers(qRoot);
    const results = grade(groups, answers);
    const correct = results.filter(r => r.ok).length;
    const band = rawToBand(correct, total, 'reading', state.profile.module);
    addAttempt({ skill: 'reading', testId: test.id, title: test.title, score: correct, total, band, duration: timer.elapsed(), details: { answers } });
    showFeedback(qRoot, results);
    qRoot.querySelector('.qnav').outerHTML = renderQNav(groups, results);
    $('#submit', el).disabled = true; $('#submit2', el).remove();
    const byType = {};
    groups.forEach(g => g.items.forEach(it => {
      const r = results.find(x => x.num === it.num);
      byType[g.type] = byType[g.type] || [0, 0];
      byType[g.type][1]++; if (r.ok) byType[g.type][0]++;
    }));
    const names = { tfng: 'True/False/Not Given', ynng: 'Yes/No/Not Given', mcq: 'Multiple choice', gap: 'Заполнение пропусков', match: 'Сопоставление' };
    $('#result', el).innerHTML = `<div class="card mb"><div class="result-hero">
      <div class="band-badge">${band}</div>
      <div><h2 style="margin:0">${correct} из ${total} верно</h2>
      <small>Ориентировочный Band по шкале ${state.profile.module === 'general' ? 'General Training' : 'Academic'} · время ${Math.round(timer.elapsed() / 60)} мин</small>
      <div class="row mt">${Object.entries(byType).map(([k, [a, b]]) => `<span class="tag ${a === b ? 'ok' : a / b >= .6 ? 'warn' : 'bad'}">${names[k]}: ${a}/${b}</span>`).join('')}</div></div>
      <div style="margin-left:auto" class="row"><a class="btn" href="#/reading">К списку</a><button class="btn primary" id="retry">Пройти снова</button></div>
    </div><p class="muted" style="margin:10px 0 0">Ниже — разбор с объяснениями под каждым вопросом.</p></div>`;
    $('#retry', el).onclick = () => renderTest(el, test, practice);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const ask = async () => {
    const answered = Object.keys(collectAnswers(qRoot)).length;
    if (answered < total && !(await confirmDialog(`Отвечено ${answered} из ${total}. Завершить тест?`, 'Завершить'))) return;
    finish();
  };
  $('#submit', el).onclick = ask;
  $('#submit2', el).onclick = ask;

}

export function render(el, params) {
  const [id, mode] = params;
  if (!id) return renderList(el);
  const test = readingTests.find(t => t.id === id);
  if (!test) { el.innerHTML = '<div class="empty">Тест не найден</div>'; return; }
  renderTest(el, test, mode === 'practice');
  return () => activeTimer && activeTimer.stop();
}
