import { icons } from '../icons.js';
import { vocabWords, vocabTopics } from '../data/vocab.js';
import { state, save, logMinutes, addAttempt } from '../store.js';
import { esc, $, speak, shuffle, toast } from '../util.js';

const INTERVALS = [0, 1, 2, 4, 8, 16, 32]; // days per box
const NEW_PER_SESSION = 10;
let tab = 'review';
let topicFilter = '';

const allWords = () => vocabWords.concat(state.vocab.custom);
const card = id => state.vocab.cards[id];

function stats() {
  const now = Date.now();
  const cards = Object.entries(state.vocab.cards);
  return {
    learning: cards.length,
    due: cards.filter(([, c]) => c.due <= now).length,
    learned: cards.filter(([, c]) => c.box >= 3).length,
    total: allWords().length,
  };
}

export function render(el, params) {
  if (params[0] === 'review') tab = 'review';
  const s = stats();
  el.innerHTML = `
  <div class="page-head"><div><h1>Словарь</h1><p>Академическая лексика по темам IELTS с интервальными повторениями (как Anki).</p></div></div>
  <div class="grid grid-4">
    <div class="card"><div class="stat">${s.due}</div><div class="stat-label">к повтору сейчас</div></div>
    <div class="card"><div class="stat">${s.learning}</div><div class="stat-label">в изучении</div></div>
    <div class="card"><div class="stat">${s.learned}</div><div class="stat-label">выучено (уровень 3+)</div></div>
    <div class="card"><div class="stat">${s.total}</div><div class="stat-label">слов в базе</div></div>
  </div>
  <div class="tabs mt">
    <button data-tab="review">Карточки</button><button data-tab="browse">Списки по темам</button><button data-tab="quiz">Квиз</button><button data-tab="mine">Мои слова</button>
  </div>
  <div id="vbody"></div>`;
  el.querySelectorAll('.tabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
    b.onclick = () => { tab = b.dataset.tab; render(el, []); };
  });
  const body = $('#vbody', el);
  ({ review, browse, quiz, mine })[tab](body, el);
}

// ---------- flashcards ----------
function review(body, el) {
  body.innerHTML = `<div class="row mb"><label class="field">Тема новых слов<select id="topic"><option value="">Все темы</option>${vocabTopics.concat(state.vocab.custom.length ? ['Мои слова'] : []).map(t => `<option ${t === topicFilter ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div><div id="fc"></div>`;
  $('#topic', body).onchange = e => { topicFilter = e.target.value; review(body, el); };
  const now = Date.now();
  const due = allWords().filter(w => card(w.id) && card(w.id).due <= now);
  const fresh = allWords().filter(w => !card(w.id) && (!topicFilter || w.topic === topicFilter)).slice(0, NEW_PER_SESSION);
  let queue = shuffle(due).concat(fresh);
  const fc = $('#fc', body);
  if (!queue.length) { fc.innerHTML = `<div class="card empty">На сегодня всё! Новых слов в этой теме нет или все карточки повторены. Загляните позже.</div>`; return; }
  let done = 0, right = 0;
  const t0 = Date.now();

  function show() {
    if (!queue.length) {
      logMinutes((Date.now() - t0) / 60000);
      fc.innerHTML = `<div class="card empty"><h2>Сессия завершена</h2><p>Повторено карточек: ${done}, вспомнили сразу: ${right}.</p><button class="btn primary" id="again">Ещё раз</button></div>`;
      $('#again', fc).onclick = () => render(el, []);
      return;
    }
    const w = queue[0];
    const c = card(w.id);
    fc.innerHTML = `
      <div class="row between mb" style="max-width:560px;margin:0 auto 12px"><small class="muted">Осталось: ${queue.length}</small>${c ? `<span class="box-dots">${[1, 2, 3, 4, 5].map(i => `<i class="${c.box >= i ? 'on' : ''}"></i>`).join('')}</span>` : '<span class="tag blue">новое слово</span>'}</div>
      <div class="flashcard" id="card"><div class="inner">
        <div class="face"><div class="word">${esc(w.w)}</div><small class="muted">${esc(w.pos)} · ${esc(w.topic)}</small><small class="muted mt">нажмите, чтобы перевернуть (пробел)</small></div>
        <div class="face back"><div style="font-size:1.3rem;font-weight:700">${esc(w.ru)}</div><p class="mt">${esc(w.def)}</p><p class="muted"><i>${esc(w.ex)}</i></p></div>
      </div></div>
      <div class="row mt" style="justify-content:center"><button class="btn" id="say">${icons.speaker}</button><button class="btn danger" id="no">✗ Не помню <kbd>1</kbd></button><button class="btn primary" id="yes">✓ Помню <kbd>2</kbd></button></div>`;
    $('#card', fc).onclick = () => $('#card', fc).classList.toggle('flipped');
    $('#say', fc).onclick = () => speak(w.w + '. ' + w.ex);
    $('#no', fc).onclick = () => answer(false);
    $('#yes', fc).onclick = () => answer(true);
  }
  function answer(ok) {
    const w = queue.shift();
    const c = card(w.id) || { box: 0, due: 0 };
    if (ok) { c.box = Math.min(c.box + 1, 6); c.due = Date.now() + INTERVALS[c.box] * 86400000 - 3600000; right++; }
    else { c.box = 0; c.due = Date.now(); queue.splice(Math.min(3, queue.length), 0, w); }
    state.vocab.cards[w.id] = c; done++; save();
    show();
  }
  const key = e => {
    if (!document.body.contains(fc) || !$('#card', fc)) return document.removeEventListener('keydown', key);
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); $('#card', fc).classList.toggle('flipped'); }
    if (e.key === '1') answer(false);
    if (e.key === '2') answer(true);
  };
  document.addEventListener('keydown', key);
  show();
}

// ---------- browse ----------
function browse(body, el) {
  body.innerHTML = vocabTopics.map(t => {
    const words = vocabWords.filter(w => w.topic === t);
    const inStudy = words.filter(w => card(w.id)).length;
    return `<div class="card"><details><summary>${esc(t)} <span class="tag">${inStudy}/${words.length} в изучении</span></summary>
      <div class="row mt"><button class="btn sm" data-addall="${esc(t)}">Добавить всю тему в карточки</button></div>
      ${words.map(w => `<div class="word-row"><div><b>${esc(w.w)}</b> <small class="muted">${esc(w.pos)}</small><br><small>${esc(w.ru)}</small></div><div><div>${esc(w.def)}</div><small class="muted"><i>${esc(w.ex)}</i></small></div>
        <div class="row"><button class="btn sm ghost" data-say="${esc(w.w)}">${icons.speaker}</button>${card(w.id) ? '<span class="tag ok">✓</span>' : `<button class="btn sm" data-add="${esc(w.id)}">＋</button>`}</div></div>`).join('')}
    </details></div>`;
  }).join('');
  body.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.say) speak(b.dataset.say);
    if (b.dataset.add) { state.vocab.cards[b.dataset.add] = { box: 0, due: Date.now() }; save(); b.outerHTML = '<span class="tag ok">✓</span>'; }
    if (b.dataset.addall) {
      vocabWords.filter(w => w.topic === b.dataset.addall && !card(w.id)).forEach(w => state.vocab.cards[w.id] = { box: 0, due: Date.now() });
      save(); toast('Тема добавлена — карточки ждут во вкладке «Карточки»'); render(el, []);
    }
  };
}

// ---------- quiz ----------
function blank(w) {
  const stem = w.w.length > 5 ? w.w.slice(0, -2) : w.w;
  const re = new RegExp(stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\w-]*', 'i');
  return re.test(w.ex) ? w.ex.replace(re, '_____') : null;
}

function quiz(body) {
  const pool = allWords();
  const qs = shuffle(pool).slice(0, 10).map(w => {
    const mode = Math.random() < 0.5 ? 'def' : 'ex';
    const distract = shuffle(pool.filter(x => x.id !== w.id && x.pos === w.pos)).slice(0, 3);
    const opts = shuffle([w, ...(distract.length === 3 ? distract : shuffle(pool.filter(x => x.id !== w.id)).slice(0, 3))]);
    const blanked = blank(w);
    const useDef = mode === 'def' || !blanked;
    return { w, opts, prompt: useDef ? w.def : blanked, mode: useDef ? 'Какое слово подходит под определение?' : 'Заполните пропуск:' };
  });
  let i = 0, score = 0;
  const t0 = Date.now();
  function show() {
    if (i >= qs.length) {
      addAttempt({ skill: 'vocab', testId: 'quiz', title: 'Квиз по лексике', score, total: qs.length, duration: (Date.now() - t0) / 1000 });
      body.innerHTML = `<div class="card empty"><h2>${score} / ${qs.length}</h2><p>${score >= 8 ? 'Отлично!' : 'Слова с ошибками стоит добавить в карточки.'}</p><button class="btn primary" id="again">Новый квиз</button></div>`;
      $('#again', body).onclick = () => quiz(body);
      return;
    }
    const q = qs[i];
    body.innerHTML = `<div class="card" style="max-width:640px;margin:0 auto"><small class="muted">Вопрос ${i + 1} из ${qs.length} · ${score} верно</small>
      <p class="mt"><b>${q.mode}</b></p><p style="font-size:1.1rem">${esc(q.prompt)}</p>
      <div class="stack">${q.opts.map(o => `<button class="btn" style="width:100%;justify-content:flex-start" data-id="${esc(o.id)}">${esc(o.w)}</button>`).join('')}</div><div id="qfb" class="mt"></div></div>`;
    body.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
      const ok = b.dataset.id === q.w.id;
      if (ok) score++;
      else if (!card(q.w.id)) { state.vocab.cards[q.w.id] = { box: 0, due: Date.now() }; save(); }
      body.querySelectorAll('[data-id]').forEach(x => { x.disabled = true; if (x.dataset.id === q.w.id) x.style.borderColor = 'var(--ok)'; });
      if (!ok) b.style.borderColor = 'var(--bad)';
      $('#qfb', body).innerHTML = `<div class="callout ${ok ? '' : 'warn'}"><b>${esc(q.w.w)}</b> — ${esc(q.w.ru)}. <i>${esc(q.w.ex)}</i>${ok ? '' : '<br><small>Слово добавлено в карточки.</small>'}</div><button class="btn primary" id="next">Дальше →</button>`;
      $('#next', body).onclick = () => { i++; show(); };
    });
  }
  show();
}

// ---------- custom words ----------
function mine(body, el) {
  body.innerHTML = `
  <div class="card"><h3>Добавить слово</h3>
    <form id="addForm" class="grid grid-4">
      <label class="field">Слово / фраза<input name="w" required></label>
      <label class="field">Перевод<input name="ru" required></label>
      <label class="field">Определение (англ.)<input name="def"></label>
      <label class="field">Пример<input name="ex"></label>
      <div><button class="btn primary">Добавить</button></div>
    </form>
  </div>
  <div class="card mt"><h3>Мои слова (${state.vocab.custom.length})</h3>
    ${state.vocab.custom.length ? state.vocab.custom.map((w, k) => `<div class="word-row"><div><b>${esc(w.w)}</b><br><small>${esc(w.ru)}</small></div><div>${esc(w.def)}<br><small class="muted"><i>${esc(w.ex)}</i></small></div><button class="btn sm danger" data-del="${k}">Удалить</button></div>`).join('') : '<div class="empty">Добавляйте слова, которые встретили в текстах и аудио — они попадут в карточки.</div>'}
  </div>`;
  $('#addForm', body).onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const w = { id: 'my:' + Date.now().toString(36), w: f.get('w').trim(), ru: f.get('ru').trim(), def: f.get('def').trim(), ex: f.get('ex').trim(), pos: '', topic: 'Мои слова' };
    state.vocab.custom.push(w);
    state.vocab.cards[w.id] = { box: 0, due: Date.now() };
    save(); toast('Слово добавлено'); render(el, []);
  };
  body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const w = state.vocab.custom.splice(+b.dataset.del, 1)[0];
    delete state.vocab.cards[w.id]; save(); render(el, []);
  });
}
