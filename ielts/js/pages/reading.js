import { readingTests } from '../data/reading.js';
import { state, addAttempt } from '../store.js';
import { esc, createTimer, rawToBand, toast, $, bandColor, fmtDate, confirmDialog } from '../util.js';
import { numberGroups, renderGroups, collectAnswers, grade, showFeedback, renderQNav, wireQNav, countQuestions } from '../questions.js';
import { readingLessons, readingPhrases, paraphrasePairs, drillTFNG, drillHeadings, drillSignals } from '../data/course-reading.js';
import { renderHub, renderLesson } from '../course.js';
import { runDrill } from '../drills.js';
import { icons } from '../icons.js';
import { shuffle, pick } from '../util.js';
import { save, logMinutes } from '../store.js';

const GIST = {
  r1: 'Городское пчеловодство популярно, но может вредить диким опылителям; нужен баланс и забота о среде обитания.',
  r2: 'Сон, особенно разные его фазы, играет активную роль в закреплении памяти.',
  r3: 'Опреснение даёт воду засушливым регионам, но требует много энергии и создаёт экологические проблемы.',
};
const gistOf = t => t.gist || GIST[t.id] || '';

function synonymItem() {
  const [w, p] = pick(paraphrasePairs);
  const others = shuffle(paraphrasePairs.filter(x => x[0] !== w)).slice(0, 3).map(x => x[1]);
  const dir = Math.random() < .5;
  if (dir) return { q: `В вопросе: **${w}**. Что вы, скорее всего, увидите в тексте?`, o: [p, ...others], a: 0, why: `${w} ≈ ${p}` };
  const othersW = shuffle(paraphrasePairs.filter(x => x[1] !== p)).slice(0, 3).map(x => x[0]);
  return { q: `В тексте: **${p}**. Какое слово вопроса ему соответствует?`, o: [w, ...othersW], a: 0, why: `${p} ≈ ${w}` };
}

const drills = [
  { id: 'r-tfng', title: 'True / False / Not Given', desc: 'Короткий фрагмент + утверждение. Главный навык для TFNG и YNNG.', type: 'mcq', items: drillTFNG, count: 12 },
  { id: 'r-head', title: 'Заголовок абзаца', desc: 'Найдите главную мысль, не попадаясь на детали.', type: 'mcq', items: drillHeadings, count: 8 },
  { id: 'r-syn', title: 'Синонимы и парафраз', desc: `${paraphrasePairs.length} пар слов «вопрос ↔ текст». Бесконечный тренажёр.`, type: 'mcq', gen: synonymItem, count: 15, infinite: true },
  { id: 'r-sig', title: 'Сигнальные слова', desc: 'however, in fact, hardly any, contrary to… — как они меняют смысл.', type: 'mcq', items: drillSignals, count: 10 },
  { id: 'r-speed', title: 'Скорочтение + главная идея', desc: 'Замер скорости чтения (слов в минуту) и понимание сути текста.', href: '#/reading/speed', infinite: true },
];

function cfg() {
  const done = new Set(state.attempts.filter(a => a.skill === 'reading').map(a => a.testId));
  return {
    key: 'reading', label: 'Section 2', title: 'Reading', lessons: readingLessons, drills,
    intro: 'Разберите каждый тип вопросов и ловушки, натренируйте парафраз и скорость чтения — а затем решайте полные тексты в формате экзамена с таймером и разбором.',
    meta: [['60', 'минут'], ['40', 'вопросов'], [String(readingTests.length), 'текстов'], ['∞', 'синонимов']],
    langCount: `${readingPhrases.length} подборок`, phrases: readingPhrases,
    langIntro: 'Reading — это игра в синонимы. Эти группы слов и сигналов чаще всего встречаются в вопросах и текстах.',
    practiceDone: done.size, practiceTotal: readingTests.length, practiceLabel: `${done.size} из ${readingTests.length} текстов`,
    renderPractice: body => renderList(body),
  };
}

function best(testId) {
  const a = state.attempts.filter(x => x.skill === 'reading' && x.testId === testId);
  return a.length ? a.reduce((m, x) => (x.band > m.band ? x : m)) : null;
}

function renderList(el) {
  el.innerHTML = `
  <div class="callout">На экзамене 3 текста и 40 вопросов за 60 минут — около 20 минут на текст. Здесь каждый текст — отдельная тренировка; балл пересчитывается на шкалу 40 вопросов. Выделяйте ключевые слова мышью — это маркер.</div>
  <div class="grid grid-3 mt">
    ${readingTests.map(t => {
      const b = best(t.id);
      return `<div class="sheet test-card">
        <div class="row between"><span class="tag">${esc(t.level)}</span>${b ? `<span class="tag ${b.band >= 7 ? 'ok' : ''}">Band ${b.band}</span>` : ''}</div>
        <h3>${esc(t.title)}</h3>
        <small class="muted">${esc(t.topic)} · ${countQuestions(t.groups)} вопросов · ${t.minutes} мин</small>
        ${b ? `<small>Лучший результат: <b>${b.score}/${b.total}</b></small>` : ''}
        <div class="row"><a class="btn primary sm" href="#/reading/${t.id}">${icons.timer} Экзамен</a><a class="btn sm" href="#/reading/${t.id}/practice">Без таймера</a></div>
      </div>`;
    }).join('')}
  </div>
  ${historyBlock()}`;
}

function renderSpeed(el) {
  const t = pick(readingTests);
  const text = t.paragraphs.map(p => p[1]).join(' ');
  const words = text.split(/\s+/).length;
  el.innerHTML = `<div class="lesson"><div class="crumbs"><a href="#/reading/drills">Тренажёры</a><span>/</span><span>Скорочтение</span></div>
  <div class="sheet" id="sp"><span class="kicker">Скорочтение · ${words} слов</span><h2>${esc(t.title)}</h2>
    <p class="muted">Нажмите «Старт» и прочитайте текст в обычном темпе, стараясь понять главную мысль. Затем нажмите «Прочитал». Цель для IELTS — 200–250 слов в минуту с пониманием.</p>
    <button class="btn primary" id="go">Старт</button></div></div>`;
  $('#go', el).onclick = () => {
    const t0 = Date.now();
    $('#sp', el).innerHTML = `<span class="kicker">Читайте…</span><h2>${esc(t.title)}</h2><div class="passage" style="padding:0;border:0;box-shadow:none">${t.paragraphs.map(([k, p]) => `<p><span class="para-label">${k}</span>${esc(p)}</p>`).join('')}</div><button class="btn primary" id="done">Прочитал ${icons.check}</button>`;
    window.scrollTo(0, 0);
    $('#done', el).onclick = () => {
      const sec = (Date.now() - t0) / 1000, wpm = Math.round(words / (sec / 60));
      const opts = shuffle([t, ...shuffle(readingTests.filter(x => x !== t)).slice(0, 2)]);
      $('#sp', el).innerHTML = `<span class="kicker">Понимание</span><h2>О чём был текст?</h2>
        ${opts.map((o, k) => `<button class="drill-opt" data-o="${o === t ? 1 : 0}">${esc(gistOf(o))}</button>`).join('')}<div id="fb" class="mt"></div>`;
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const ok = b.dataset.o === '1';
        el.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === '1') x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        const rec = state.drills['r-speed'] || { best: 0, total: 0, runs: 0 };
        const score = ok ? Math.min(100, Math.round(wpm / 250 * 100)) : 0;
        state.drills['r-speed'] = { best: Math.max(rec.best, score), total: rec.total + 1, runs: rec.runs + 1, wpm: ok ? Math.max(rec.wpm || 0, wpm) : rec.wpm };
        save(); logMinutes(sec / 60);
        $('#fb', el).innerHTML = `<div class="result-hero"><div class="stamp ${ok && wpm >= 180 ? 'ok' : ''}"><span class="stamp-word">слов/мин</span><b>${wpm}</b></div>
          <div><h3 style="margin:0">${ok ? 'Главная мысль понята' : 'Главная мысль не уловлена'}</h3><p class="muted">${wpm < 150 ? 'Медленно: на экзамене не хватит времени. Читайте больше и тренируйте skimming.' : wpm > 350 && !ok ? 'Быстро, но без понимания — замедлитесь.' : wpm >= 200 ? 'Отличный темп для IELTS.' : 'Хороший темп, можно чуть быстрее.'}</p>
          <div class="row"><button class="btn primary" id="again">Ещё текст ${icons.shuffle}</button><a class="btn ghost" href="#/reading/${t.id}">Решить вопросы к этому тексту</a></div></div></div>`;
        $('#again', el).onclick = () => renderSpeed(el);
      });
    };
  };
}

function historyBlock() {
  const list = state.attempts.filter(a => a.skill === 'reading').slice(-8).reverse();
  if (!list.length) return '';
  return `<div class="sheet mt"><h3>История</h3>${list.map(a => `<div class="list-item"><span>${esc(a.title)} <small class="muted">${fmtDate(a.date)}</small></span><span>${a.score}/${a.total} <span class="tag ${bandColor(a.band)}">${a.band}</span></span></div>`).join('')}</div>`;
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
    <div class="row"><a class="btn sm ghost" href="#/reading/practice">${icons.back} Назад</a><b>${esc(test.title)}</b></div>
    <div class="row">
      <span class="timer" id="timer"></span>
      <button class="btn sm only-mobile" id="toQ">${icons.down} Вопросы</button>
      <button class="btn sm" id="clearMarks" title="Убрать выделения">Очистить</button>
      <button class="btn primary" id="submit">Завершить</button>
    </div>
  </div>
  <div id="result"></div>
  <div class="split" id="testRoot">
    <div class="pane sheet passage" id="passage">
      <h2>${esc(test.title)}</h2>
      ${test.paragraphs.map(([k, t]) => `<p><span class="para-label">${k}</span>${esc(t)}</p>`).join('')}
    </div>
    <div class="pane sheet" id="questions">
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
    $('#result', el).innerHTML = `<div class="sheet mb"><div class="result-hero">
      <div class="stamp"><span class="stamp-word">band</span><b>${band}</b></div>
      <div><h2 style="margin:0">${correct} из ${total} верно</h2>
      <small>Ориентировочный Band по шкале ${state.profile.module === 'general' ? 'General Training' : 'Academic'} · время ${Math.round(timer.elapsed() / 60)} мин</small>
      <div class="row mt">${Object.entries(byType).map(([k, [a, b]]) => `<span class="tag ${a === b ? 'ok' : a / b >= .6 ? 'warn' : 'bad'}">${names[k]}: ${a}/${b}</span>`).join('')}</div></div>
      <div style="margin-left:auto" class="row"><a class="btn" href="#/reading/practice">К списку</a><button class="btn primary" id="retry">Пройти снова</button></div>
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
  const c = cfg();
  if (!id || ['theory', 'language', 'drills', 'practice'].includes(id)) { renderHub(el, c, id); return; }
  if (id === 'learn') { renderLesson(el, c, mode); return; }
  if (id === 'speed') { renderSpeed(el); return; }
  if (id === 'drill') { const d = drills.find(x => x.id === mode); if (!d) { el.innerHTML = '<div class="empty">Не найдено</div>'; return; } if (d.href) { location.hash = d.href; return; } runDrill(el, d, '#/reading/drills'); return; }
  const test = readingTests.find(t => t.id === id);
  if (!test) { el.innerHTML = '<div class="empty">Тест не найден</div>'; return; }
  renderTest(el, test, mode === 'practice');
  return () => activeTimer && activeTimer.stop();
}
