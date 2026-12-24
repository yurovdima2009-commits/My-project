// «Скорость»: drills that shorten thinking time before a Speaking answer or a Writing Task 2 plan.
import { FRAMES, frameFor, CHAIN, NUDGES, ANGLES, RESCUE, IDEAS } from '../data/quick.js';
import { part1Topics, part2Cards } from '../data/speaking.js';
import { morePart1, moreCards, jamTopics } from '../data/course-speaking.js';
import { essayPrompts } from '../data/prompts.js';
import { state, save, logMinutes, today } from '../store.js';
import { esc, $, $$, fmtTime, speak, pick, shuffle, toast, wordCount } from '../util.js';
import { icons } from '../icons.js';

const P1 = [...part1Topics, ...morePart1].flatMap(t => t.qs.map(q => ({ q, part: 1 })));
const P3 = [...part2Cards, ...moreCards].flatMap(c => c.part3.map(q => ({ q, part: 3 })));
const ESSAYS = essayPrompts.filter(p => IDEAS[p.id]);
const LIMITS = [10, 7, 5, 3, 2]; // seconds to think, by level

// ---------- progress ----------
// state.quick = { level, voice, hist: [{ k: drill, d: 'YYYY-MM-DD', v: main number }] }
function store() {
  const q = state.quick && typeof state.quick === 'object' ? state.quick : (state.quick = {});
  if (!Array.isArray(q.hist)) q.hist = [];
  if (!(q.level >= 0 && q.level < LIMITS.length)) q.level = 0;
  if (typeof q.voice !== 'boolean') q.voice = true;
  return q;
}
function record(k, v, sec) {
  const q = store();
  q.hist.push({ k, d: today(), v });
  if (q.hist.length > 300) q.hist = q.hist.slice(-300);
  logMinutes(sec / 60); // also saves
}
const runs = k => store().hist.filter(h => h.k === k);
const doneToday = k => runs(k).some(h => h.d === today());

const DRILLS = [
  { id: 'start', skill: 'Speaking', title: 'Быстрый старт', desc: '8 вопросов. Начните отвечать, пока не вышло время. Справляетесь — времени на раздумье становится меньше.', stat: v => `${v} с до ответа`, better: 'low' },
  { id: 'chain', skill: 'Speaking', title: 'Цепочка', desc: 'Минута речи. Каждые 10 секунд появляется новая связка, и мысль приходится продолжать.', stat: v => `${v} с речи`, better: 'high' },
  { id: 'ideas', skill: 'Writing', title: 'Идеи за минуту', desc: 'Тема эссе и 60 секунд. Накидайте 4 идеи, можно по-русски и без красивых слов.', stat: v => `идей: ${v}`, better: 'high' },
  { id: 'plan', skill: 'Writing', title: 'План за 5 минут', desc: 'Позиция → идея 1 → идея 2 → фразы. У каждого шага свой таймер. Потом по плану можно сразу писать эссе.', stat: v => `готово шагов: ${v} из 4`, better: 'high' },
  { id: 'free', skill: 'Writing', title: 'Без остановки', desc: '3 минуты пишите на английском не останавливаясь. Приложение считает, сколько раз вы зависли.', stat: v => `${v} слов/мин`, better: 'high' },
];
const DAILY = [['start', 'Быстрый старт', '5 мин'], ['ideas', 'Идеи за минуту', '1–2 мин'], ['free', 'Без остановки', '3 мин']];

// ---------- cleanup of timers between screens ----------
let kills = [];
function stopAll() { kills.forEach(f => f()); kills = []; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function every(ms, fn) { const h = setInterval(fn, ms); const stop = () => clearInterval(h); kills.push(stop); return stop; }
function after(ms, fn) { const h = setTimeout(fn, ms); const stop = () => clearTimeout(h); kills.push(stop); return stop; }

const crumbs = t => `<div class="crumbs"><a href="#/quick">Скорость</a><span>/</span><span>${esc(t)}</span></div>`;
const stepsHTML = (f, on = -1) => `<ol class="q-steps">${f.steps.map(([n, en], i) => `<li class="${i === on ? 'on' : ''}" data-st="${i}"><b>${esc(n)}</b><span class="en">${esc(en)}</span></li>`).join('')}</ol>`;
const ideasHTML = list => list.map(([role, idea, dev]) => `<div class="q-idea"><span class="tag">${esc(role)}</span><div><b class="en">${esc(idea)}</b><div class="en muted">${esc(dev)}</div></div></div>`).join('');

// ---------- home ----------
const TABS = [['', 'Тренировка'], ['bank', 'Банк идей'], ['method', 'Как это работает']];
function shell(el, tab, body) {
  el.innerHTML = `
  <div class="page-head"><div><h1>Скорость</h1><p>Чтобы на Speaking и Writing не зависать над тем, что ответить: сначала готовая рамка, потом первая же мысль.</p></div></div>
  <div class="tabs">${TABS.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? 'active' : ''}">${t}</button>`).join('')}</div>${body}`;
  $$('[data-tab]', el).forEach(b => b.onclick = () => { location.hash = '#/quick' + (b.dataset.tab ? '/' + b.dataset.tab : ''); });
}

function renderHome(el) {
  const next = DAILY.find(([k]) => !doneToday(k));
  shell(el, '', `
  <div class="sheet">
    <div class="row between"><div><span class="kicker">Каждый день · около 10 минут</span><h2>Сегодня</h2></div>
      ${next ? `<a class="btn primary" href="#/quick/${next[0]}">${next === DAILY[0] ? 'Начать' : 'Продолжить'} ${icons.arrow}</a>` : '<span class="stamp-word ok">Готово</span>'}</div>
    ${DAILY.map(([k, t, m]) => `<div class="plan-item ${doneToday(k) ? 'done' : ''}"><span class="box">${doneToday(k) ? icons.check : ''}</span><span>${t} <small class="muted">${m}</small></span><a class="btn sm" href="#/quick/${k}">${doneToday(k) ? 'Ещё раз' : 'Открыть'}</a></div>`).join('')}
  </div>
  <div class="grid grid-3 mt">${DRILLS.map(d => {
    const r = runs(d.id), vals = r.map(h => h.v);
    const best = d.better === 'low' ? Math.min(...vals) : Math.max(...vals);
    return `<a class="sheet test-card" href="#/quick/${d.id}" style="color:inherit;text-decoration:none">
      <div class="row between"><span class="tag ${d.skill === 'Speaking' ? 'red' : 'ink'}">${d.skill}</span>${d.id === 'start' ? `<span class="tag">думать ${LIMITS[store().level]} с</span>` : ''}</div>
      <h3>${d.title}</h3><p class="muted" style="margin:0">${d.desc}</p>
      ${r.length ? `<small>В последний раз: <b>${esc(d.stat(vals[vals.length - 1]))}</b><br>Лучшее: <b>${esc(d.stat(best))}</b></small>` : ''}
      <div class="row"><span class="btn sm">${r.length ? 'Ещё раз' : 'Начать'} ${icons.arrow}</span></div></a>`;
  }).join('')}</div>`);
}

function renderBank(el) {
  shell(el, 'bank', `
  <div class="sheet"><h2>7 углов, с которых видно любую тему</h2><p class="muted">Нет идей — идите по списку сверху вниз. Обычно хватает двух-трёх углов. Нажмите на английскую фразу, чтобы услышать её.</p>
    ${ANGLES.map(a => `<div class="q-angle"><div><b>${a.name}</b><small class="muted">${a.ask}</small></div><div><span class="en q-say" data-say="${esc(a.en)}">${esc(a.en)}</span><small class="muted">Подходит: ${a.use}</small></div></div>`).join('')}
  </div>
  <div class="grid grid-2 mt">
    <div class="sheet"><h3>Рамки ответа на Speaking</h3><p class="muted">Узнали тип вопроса — первая фраза уже готова.</p>
      ${FRAMES.map(f => `<details><summary>${f.name}</summary>${stepsHTML(f)}</details>`).join('')}</div>
    <div class="sheet"><h3>Спасательные фразы</h3><p class="muted">Их не придумывают на экзамене, их знают наизусть.</p>
      ${RESCUE.map(([w, en]) => `<div class="q-rescue"><small class="muted">${w}</small><span class="en q-say" data-say="${esc(en)}">${esc(en)}</span></div>`).join('')}</div>
  </div>
  <div class="sheet mt"><h3>Готовые идеи для эссе: ${ESSAYS.length} тем</h3><p class="muted">Сначала попробуйте придумать свои в «Идеях за минуту», потом сравните.</p>
    ${ESSAYS.map(p => `<details><summary><span>${esc(p.prompt.split('\n')[0])}</span></summary>${ideasHTML(IDEAS[p.id])}<a class="btn sm" href="#/quick/plan/${p.id}">Составить план ${icons.arrow}</a></details>`).join('')}
  </div>`);
  $$('[data-say]', el).forEach(t => t.onclick = () => { window.speechSynthesis?.cancel(); speak(t.dataset.say); });
}

function renderMethod(el) {
  shell(el, 'method', `<div class="lesson"><article class="sheet">
    <h2>Почему ответ долго не приходит</h2>
    <p>Часто дело не в уровне английского, а в том, что вы одновременно ищете <b>лучшую</b> идею, переводите её с русского и проверяете грамматику. Здесь эти дела разделены и тренируются по одному.</p>
    <h2>Три правила</h2>
    <ol>
      <li><b>Берите первую мысль, а не лучшую.</b> Экзаменатор оценивает язык, а не то, насколько умное у вас мнение. Скучная идея с причиной и примером работает.</li>
      <li><b>Сначала рамка, потом содержание.</b> Вопрос «почему?» всегда начинается с <i class="en">I think the main reason is that…</i> Пока вы это говорите, появляется сама мысль.</li>
      <li><b>Придумывать можно.</b> Друг, поездка или случай на прошлой неделе не обязаны быть правдой.</li>
    </ol>
    <h2>Speaking: ответ, причина, пример</h2>
    <div class="example"><span class="ex-title">Do you like cooking?</span><b>Not really, to be honest.</b> It's mostly because I get home late and I'm too tired to stand in the kitchen. For example, last night I just made a sandwich and went to bed.</div>
    <p>В Part 2 за минуту подготовки не пишите предложения. Выберите <b>один конкретный случай</b> и запишите 5 слов: кто, где, когда, что случилось, что почувствовали.</p>
    <h2>Writing: пять минут на план</h2>
    <p>Дольше всего думается посреди текста. Поэтому все решения принимаются до первого предложения: позиция, две идеи, пример к каждой. После этого идеи менять нельзя, даже если пришла идея получше.</p>
    <h2>План на две недели</h2>
    <table class="simple"><tr><th>Дни</th><th>Что делать</th></tr>
      <tr><td>1–3</td><td>«Сегодня» на главной вкладке. Подсказки включены, идеи можно писать по-русски.</td></tr>
      <tr><td>4–7</td><td>То же и «Цепочка». Идеи старайтесь писать сразу по-английски.</td></tr>
      <tr><td>8–14</td><td>То же и через день «План за 5 минут» с настоящим эссе по этому плану.</td></tr></table>
    <a class="btn primary mt" href="#/quick/start">Попробовать «Быстрый старт» ${icons.arrow}</a>
  </article></div>`);
}

// ---------- Быстрый старт ----------
function renderStart(el) {
  const q = store();
  const limit = LIMITS[q.level];
  el.innerHTML = `<div class="lesson">${crumbs('Быстрый старт')}<div class="sheet"><span class="kicker">Speaking · уровень ${q.level + 1} из ${LIMITS.length}</span><h2>На раздумье ${limit} секунд</h2>
    <ol><li>Прозвучит вопрос, затем пойдёт отсчёт.</li><li>Нажмите «Говорю» в тот момент, когда произносите первое слово.</li><li>Говорите вслух по трём шагам: они подсветятся сами.</li></ol>
    <p>Если 6 ответов из 8 начаты вовремя, в следующий раз времени на раздумье будет меньше.</p>
    <label class="row mb" style="gap:8px"><input type="checkbox" id="voice" ${q.voice ? 'checked' : ''}> Читать вопросы вслух</label>
    <button class="btn primary" id="go">${icons.play} Начать</button></div></div>`;
  $('#go', el).onclick = () => { q.voice = $('#voice', el).checked; save(); runStart(el, limit, q.voice); };
}

function runStart(el, limit, voice) {
  const set = shuffle([...shuffle(P1).slice(0, 5), ...shuffle(P3).slice(0, 3)]);
  const res = [];
  const t0 = Date.now();
  let i = 0;

  function ask() {
    stopAll();
    if (i >= set.length) return finish();
    const { q, part } = set[i];
    const f = frameFor(q);
    el.innerHTML = `<div class="lesson">${crumbs('Быстрый старт')}<div class="sheet">
      <div class="row between"><span class="kicker" style="margin:0">Part ${part} · ${f.name}</span><span class="tag ink">${i + 1} из ${set.length}</span></div>
      <p class="q-big en">${esc(q)}</p>
      <div class="big-timer" id="bt">${limit}</div><p class="muted" id="ph" style="text-align:center">Слушайте вопрос</p>
      <button class="btn primary q-main" id="act">${icons.mic} Говорю</button>
      <div class="mt" id="steps">${stepsHTML(f, 0)}</div></div></div>`;
    let from = null, talking = false;
    const act = $('#act', el), bt = $('#bt', el), ph = $('#ph', el);
    act.focus({ preventScroll: true });

    const begin = () => {
      if (from || talking) return;
      from = Date.now(); ph.textContent = 'Думайте';
      every(100, () => {
        if (talking) return;
        const left = limit - (Date.now() - from) / 1000;
        bt.textContent = Math.max(0, Math.ceil(left));
        if (left <= 0) { bt.classList.add('q-late'); ph.innerHTML = 'Время вышло. Прочитайте вслух первую фразу и продолжайте'; }
      });
    };
    const n = q.split(' ').length;
    if (voice) {
      const u = speak(q, { rate: 0.95 });
      if (u) u.onend = () => { if (act.isConnected) begin(); };
      after(n * 450 + 2500, begin); // some browsers never fire onend
    } else after(n * 250 + 500, begin);

    act.onclick = () => {
      if (!talking) {
        talking = true;
        const sec = from ? (Date.now() - from) / 1000 : 0;
        stopAll();
        const t1 = Date.now(), len = part === 1 ? 7 : 12;
        bt.classList.remove('q-late');
        ph.textContent = `Начали через ${sec.toFixed(1)} с. Говорите ${part === 1 ? 'около 20' : 'около 40'} секунд`;
        act.innerHTML = `${icons.stop} Закончить ответ`;
        const tick = () => {
          const s = (Date.now() - t1) / 1000;
          bt.textContent = fmtTime(Math.floor(s));
          const k = Math.min(2, Math.floor(s / len));
          $$('[data-st]', el).forEach(x => x.classList.toggle('on', +x.dataset.st === k));
        };
        tick(); every(250, tick);
        res.push({ q, sec, ok: sec <= limit, t1 });
      } else {
        const r = res[res.length - 1];
        r.dur = (Date.now() - r.t1) / 1000;
        i++; ask();
      }
    };
  }

  function finish() {
    const q = store();
    const ok = res.filter(r => r.ok).length;
    const avg = Math.round(res.reduce((s, r) => s + r.sec, 0) / res.length * 10) / 10;
    const old = q.level;
    if (ok >= 6) q.level = Math.min(LIMITS.length - 1, old + 1);
    else if (ok <= 2) q.level = Math.max(0, old - 1);
    record('start', avg, (Date.now() - t0) / 1000);
    const msg = q.level > old ? `В следующий раз на раздумье будет ${LIMITS[q.level]} с.` : q.level < old ? `Вернёмся к ${LIMITS[q.level]} секундам и закрепим.` : ok >= 6 ? 'Это самый быстрый уровень. Держите его.' : `Остаёмся на ${limit} секундах. Для перехода нужно 6 из ${set.length}.`;
    const short = res.filter(r => r.dur < 8).length;
    el.innerHTML = `<div class="lesson">${crumbs('Быстрый старт')}<div class="sheet"><div class="result-hero"><div class="stamp ${ok >= 6 ? 'ok' : ''}">${ok}/${set.length}</div><div><h2>Вовремя: ${ok} из ${set.length}</h2><p class="muted" style="margin:6px 0 0">В среднем до первого слова ${avg} с. ${msg}</p></div></div>
      ${short ? `<div class="callout warn">Коротких ответов (меньше 8 секунд): ${short}. Пройдите все три шага: ответ, причина, пример.</div>` : ''}
      <div class="mt">${res.map(r => `<div class="list-item"><span class="en">${esc(r.q)}</span><span class="tag ${r.ok ? 'ok' : 'bad'}">${r.sec.toFixed(1)} с</span></div>`).join('')}</div>
      <div class="row mt"><button class="btn" id="again">${icons.shuffle} Ещё 8 вопросов</button><a class="btn primary" href="#/quick/${doneToday('ideas') ? '' : 'ideas'}">${doneToday('ideas') ? 'К тренировкам' : 'Дальше: идеи за минуту'} ${icons.arrow}</a></div></div></div>`;
    $('#again', el).onclick = () => runStart(el, LIMITS[q.level], voice);
  }
  ask();
}

// ---------- Цепочка ----------
function renderChain(el) {
  const { q } = pick(P3);
  const LEN = 10, total = LEN * CHAIN.length;
  el.innerHTML = `<div class="lesson">${crumbs('Цепочка')}<div class="sheet"><span class="kicker">Speaking · минута без пауз</span>
    <p class="q-big en">${esc(q)}</p><p class="muted" id="ph">Ответьте одной фразой, дальше ведёт связка. Говорите вслух, даже если мысль глупая.</p>
    <div id="card"></div><button class="btn primary q-main" id="act">${icons.mic} Начать</button></div></div>`;
  let t0 = 0;
  const finish = () => {
    const sec = Math.min(total, Math.round((Date.now() - t0) / 1000));
    stopAll(); record('chain', sec, sec);
    $('#card', el).innerHTML = `<div class="result-hero"><div class="stamp ${sec >= total ? 'ok' : ''}">${sec}</div><div><h2>${sec >= total ? 'Минута выдержана' : 'Секунд речи: ' + sec}</h2><p class="muted" style="margin:6px 0 0">Были паузы длиннее 3 секунд? Повторите тот же вопрос: второй раз всегда легче, и это тоже тренировка.</p></div></div>`;
    $('#ph', el).textContent = '';
    const a = $('#act', el);
    a.outerHTML = `<div class="row mt"><button class="btn" id="same">Тот же вопрос</button><button class="btn primary" id="new">${icons.shuffle} Новый вопрос</button></div>`;
    $('#same', el).onclick = () => { $('#same', el).parentElement.outerHTML = `<button class="btn primary q-main" id="act"></button>`; start(); };
    $('#new', el).onclick = () => renderChain(el);
  };
  function start() {
    t0 = Date.now(); let shown = -1;
    $('#ph', el).textContent = '';
    const a = $('#act', el); a.innerHTML = `${icons.stop} Закончить`; a.onclick = finish;
    const tick = () => {
      const s = (Date.now() - t0) / 1000;
      if (s >= total) return finish();
      const k = Math.floor(s / LEN);
      if (k !== shown) { shown = k; $('#card', el).innerHTML = `<div class="q-chain"><b class="en">${esc(CHAIN[k][0])}</b><small>${CHAIN[k][1]}</small></div><div class="meter mb"><div id="bar"></div></div>`; }
      $('#bar', el).style.width = s / total * 100 + '%';
    };
    tick(); every(200, tick);
  }
  $('#act', el).onclick = start;
}

// ---------- Идеи за минуту ----------
let lastEssay = null;
function nextEssay() {
  const p = pick(ESSAYS.filter(x => x.id !== lastEssay));
  lastEssay = p.id;
  return p;
}
const promptHTML = p => `<div class="example"><span class="ex-title">${esc(p.kind)} · ${esc(p.topic)}</span>${p.prompt.split('\n\n').slice(0, 2).map(esc).join('<br><b>')}</b></div>`;

function renderIdeas(el, p = nextEssay()) {
  const SEC = 60, GOAL = 4;
  const list = [];
  let t0 = 0, first = null, hint = 0, over = false;
  el.innerHTML = `<div class="lesson">${crumbs('Идеи за минуту')}<div class="sheet"><span class="kicker">Writing Task 2</span><h2>${GOAL} идеи за ${SEC} секунд</h2>
    <p class="muted">Одна идея — 2–5 слов, можно по-русски. Не выбирайте, просто записывайте. Тема появится после старта.</p>
    <button class="btn primary" id="go">${icons.play} Показать тему</button></div></div>`;
  $('#go', el).onclick = () => {
    t0 = Date.now();
    el.innerHTML = `<div class="lesson">${crumbs('Идеи за минуту')}<div class="sheet">
      <div class="row between"><span class="kicker" style="margin:0">Идей: <span id="n">0</span> из ${GOAL}</span><span class="timer" id="tm">01:00</span></div>
      ${promptHTML(p)}
      <form id="f" class="row"><input type="text" id="inp" autocomplete="off" placeholder="Первая мысль…" aria-label="Идея" style="flex:1 1 180px"><button class="btn primary">Записать</button></form>
      <ol id="list" class="mt"></ol>
      <button class="btn sm" id="hint">Нет идей, подскажи</button><div id="hints"></div></div></div>`;
    const inp = $('#inp', el); inp.focus();
    $('#f', el).onsubmit = e => {
      e.preventDefault();
      const v = inp.value.trim(); if (!v || over) return;
      if (first == null) first = (Date.now() - t0) / 1000;
      list.push(v); inp.value = ''; inp.focus();
      $('#n', el).textContent = list.length;
      $('#list', el).insertAdjacentHTML('beforeend', `<li>${esc(v)}</li>`);
    };
    const angles = shuffle(ANGLES);
    $('#hint', el).onclick = e => {
      const a = angles[hint++];
      $('#hints', el).insertAdjacentHTML('beforeend', `<div class="q-hint"><b>${a.name}.</b> ${a.ask}</div>`);
      if (hint >= angles.length) e.currentTarget.disabled = true;
      inp.focus();
    };
    every(250, () => {
      const left = SEC - (Date.now() - t0) / 1000;
      const tm = $('#tm', el); tm.textContent = fmtTime(left); tm.classList.toggle('low', left < 10);
      if (left <= 0) finish();
    });
  };
  function finish() {
    if (over) return; over = true;
    const rest = $('#inp', el).value.trim(); if (rest) { list.push(rest); first ??= SEC; }
    stopAll(); record('ideas', list.length, SEC);
    el.innerHTML = `<div class="lesson">${crumbs('Идеи за минуту')}<div class="sheet">
      <div class="result-hero"><div class="stamp ${list.length >= GOAL ? 'ok' : ''}">${list.length}</div><div><h2>${list.length >= GOAL ? 'Идей хватит на эссе' : list.length >= 2 ? 'Для эссе уже хватает двух' : 'Попробуйте ещё одну тему'}</h2><p class="muted" style="margin:6px 0 0">${first != null ? `Первая идея через ${Math.round(first)} с.` : 'Когда пусто, нажимайте «подскажи»: углы подходят почти к любой теме.'}</p></div></div>
      ${promptHTML(p)}
      <div class="grid grid-2"><div><h3>Ваши идеи</h3>${list.length ? `<ol>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="muted">Пока пусто.</p>'}</div><div><h3>Можно было так</h3>${ideasHTML(IDEAS[p.id])}</div></div>
      <div class="row mt"><button class="btn primary" id="next">${icons.shuffle} Следующая тема</button><a class="btn" href="#/quick/plan/${p.id}">План по этой теме</a><a class="btn ghost" href="#/quick/free">Без остановки ${icons.arrow}</a></div></div></div>`;
    $('#next', el).onclick = () => renderIdeas(el);
  }
}

// ---------- План за 5 минут ----------
// Field names match the planner on the Writing task page, so the plan is already there when the essay opens.
const PLAN = [
  { k: 'pos', sec: 45, t: 'Позиция', d: 'Одно предложение: что вы ответите на вопрос.', ph: 'I partly agree, because…' },
  { k: 'i1', sec: 90, t: 'Абзац 1', d: 'Идея → почему → пример.', ph: 'saves money → … → for example …' },
  { k: 'i2', sec: 90, t: 'Абзац 2', d: 'Другая идея → почему → пример.', ph: 'health → … → for example …' },
  { k: 'ph', sec: 75, t: 'Фразы', d: '3–5 слов и связок, которые точно используете.', ph: 'as a result, a serious issue, …' },
];
function renderPlan(el, id) {
  const p = ESSAYS.find(x => x.id === id) || pick(ESSAYS.filter(x => !state.drafts[x.id]?.plan)) || pick(ESSAYS);
  const val = { ...(state.drafts[p.id]?.plan || {}) };
  const t0 = Date.now();
  let i = -1;
  const persist = () => {
    const d = state.drafts[p.id] || (state.drafts[p.id] = { text: '' });
    d.plan = { ...(d.plan || {}), ...val }; d.updated = Date.now(); save();
  };
  el.innerHTML = `<div class="lesson">${crumbs('План за 5 минут')}<div class="sheet"><span class="kicker">Writing Task 2</span><h2>4 решения за 5 минут</h2>
    <p>Когда время шага выйдет, откроется следующий. Не дописали — оставляйте как есть: в конце всё можно поправить.</p>
    <ol>${PLAN.map(s => `<li><b>${s.t}</b>, ${s.sec} с. ${s.d}</li>`).join('')}</ol>
    <button class="btn primary" id="go">${icons.play} Показать тему</button></div></div>`;
  $('#go', el).onclick = next;

  function next() {
    stopAll(); i++;
    if (i >= PLAN.length) return finish();
    const s = PLAN[i], s0 = Date.now();
    el.innerHTML = `<div class="lesson">${crumbs('План за 5 минут')}<div class="sheet">
      <div class="row between"><span class="kicker" style="margin:0">Шаг ${i + 1} из ${PLAN.length}</span><span class="timer" id="tm">${fmtTime(s.sec)}</span></div>
      ${promptHTML(p)}<h3>${s.t}</h3><p class="muted">${s.d}</p>
      <textarea id="ta" style="width:100%;min-height:110px" placeholder="${esc(s.ph)}" aria-label="${s.t}">${esc(val[s.k] || '')}</textarea>
      <div class="row mt"><button class="btn primary" id="nx">${i + 1 < PLAN.length ? 'Дальше' : 'Готово'} ${icons.arrow}</button>${i === 1 || i === 2 ? '<button class="btn ghost" id="hint">Нет идей, подскажи</button>' : ''}</div><div id="hints"></div></div></div>`;
    const ta = $('#ta', el); ta.focus();
    ta.oninput = () => { val[s.k] = ta.value; };
    $('#nx', el).onclick = next;
    const angles = shuffle(ANGLES);
    const h = $('#hint', el);
    if (h) h.onclick = () => { const a = angles.pop(); if (a) $('#hints', el).insertAdjacentHTML('beforeend', `<div class="q-hint"><b>${a.name}.</b> ${a.ask}</div>`); if (!angles.length) h.disabled = true; ta.focus(); };
    every(250, () => {
      const left = s.sec - (Date.now() - s0) / 1000;
      const tm = $('#tm', el); tm.textContent = fmtTime(left); tm.classList.toggle('low', left < 15);
      if (left <= 0) { toast(i + 1 < PLAN.length ? 'Следующий шаг' : 'Время вышло'); next(); }
    });
  }

  function finish() {
    const filled = PLAN.filter(s => (val[s.k] || '').trim()).length;
    const sec = (Date.now() - t0) / 1000;
    if (filled) persist();
    record('plan', filled, Math.min(sec, 360));
    el.innerHTML = `<div class="lesson">${crumbs('План за 5 минут')}<div class="sheet">
      <div class="result-hero"><div class="stamp ${filled === 4 ? 'ok' : ''}">${filled}/4</div><div><h2>${filled === 4 ? 'План готов' : 'План готов частично'}</h2><p class="muted" style="margin:6px 0 0">Поправьте, если нужно, и пишите по нему. Идеи больше не меняйте.</p></div></div>
      ${promptHTML(p)}
      ${PLAN.map(s => `<label class="field mb">${s.t}<textarea data-k="${s.k}" style="min-height:70px">${esc(val[s.k] || '')}</textarea></label>`).join('')}
      <details><summary>Сравнить с готовыми идеями</summary>${ideasHTML(IDEAS[p.id])}</details>
      <div class="row mt"><a class="btn primary" href="#/writing/t/${p.id}">${icons.writing} Писать эссе по плану</a><button class="btn" id="again">${icons.shuffle} Другая тема</button></div></div></div>`;
    $$('[data-k]', el).forEach(t => t.oninput = () => { val[t.dataset.k] = t.value; persist(); });
    $('#again', el).onclick = () => { if (location.hash === '#/quick/plan') renderPlan(el); else location.hash = '#/quick/plan'; };
  }
}

// ---------- Без остановки ----------
function renderFree(el) {
  const FREEZE = 5;
  const topic = pick(jamTopics);
  let mins = 3;
  el.innerHTML = `<div class="lesson">${crumbs('Без остановки')}<div class="sheet"><span class="kicker">Writing · скорость</span><h2>Пишите, не останавливаясь</h2>
    <p>Ошибки не исправляйте, к началу не возвращайтесь. Если рука остановилась дольше ${FREEZE} секунд, это считается зависанием, и появится фраза, с которой можно продолжить.</p>
    <div class="filters mb">${[1, 3, 5].map(m => `<button class="chip ${m === mins ? 'on' : ''}" data-m="${m}">${m} мин</button>`).join('')}</div>
    <button class="btn primary" id="go">${icons.play} Показать тему</button></div></div>`;
  $$('[data-m]', el).forEach(b => b.onclick = () => { mins = +b.dataset.m; $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === b)); });
  $('#go', el).onclick = () => {
    const t0 = Date.now();
    let last = t0, freezes = 0, frozen = false, longest = 0, over = false;
    el.innerHTML = `<div class="lesson">${crumbs('Без остановки')}<div class="sheet">
      <div class="row between"><span class="kicker" style="margin:0">Зависаний: <span id="fz">0</span></span><span class="timer" id="tm">${fmtTime(mins * 60)}</span></div>
      <p class="q-big en">${esc(topic[0].toUpperCase() + topic.slice(1))}</p>
      <textarea class="editor" id="ta" style="min-height:260px" spellcheck="false" aria-label="Текст" placeholder="Start with the first thing that comes to mind…"></textarea>
      <div id="nudge" class="q-nudge" aria-live="polite"></div>
      <button class="btn sm mt" id="stop">${icons.stop} Закончить раньше</button></div></div>`;
    const ta = $('#ta', el), nudge = $('#nudge', el); ta.focus();
    ta.oninput = () => {
      longest = Math.max(longest, (Date.now() - last) / 1000);
      last = Date.now(); frozen = false; nudge.textContent = ''; ta.classList.remove('q-frozen');
    };
    every(250, () => {
      const now = Date.now(), left = mins * 60 - (now - t0) / 1000;
      const tm = $('#tm', el); tm.textContent = fmtTime(left); tm.classList.toggle('low', left < 15);
      if (!frozen && now - last > FREEZE * 1000) {
        frozen = true; freezes++; $('#fz', el).textContent = freezes;
        ta.classList.add('q-frozen'); nudge.innerHTML = `Продолжайте так: <b class="en">${esc(pick(NUDGES))}</b>`;
      }
      if (left <= 0) finish();
    });
    $('#stop', el).onclick = finish;
    function finish() {
      if (over) return; over = true;
      const sec = Math.min(mins * 60, (Date.now() - t0) / 1000);
      longest = Math.max(longest, (Date.now() - last) / 1000);
      const text = ta.value, n = wordCount(text);
      stopAll();
      if (!n) { toast('Текст пустой, результат не сохранён'); return renderFree(el); }
      const wpm = Math.round(n / Math.max(sec, 1) * 60);
      if (sec >= 30) record('free', wpm, sec);
      el.innerHTML = `<div class="lesson">${crumbs('Без остановки')}<div class="sheet"><h2>${freezes === 0 ? 'Ни одного зависания' : 'Результат'}</h2>
        <div class="metrics"><div><span class="k">Слов</span><span class="v">${n}</span></div><div><span class="k">Слов в минуту</span><span class="v">${wpm}</span></div><div><span class="k">Зависаний</span><span class="v ${freezes === 0 ? 'good' : freezes <= mins ? 'mid' : 'bad'}">${freezes}</span></div><div><span class="k">Самая долгая пауза</span><span class="v">${Math.round(longest)}с</span></div></div>
        <p class="muted mt">${sec < 30 ? 'Меньше 30 секунд, поэтому в прогресс не записано. ' : ''}Для ориентира: 250 слов за 30 минут — это всего около 8 слов в минуту. Скорости письма обычно хватает, время съедают паузы.</p>
        <details><summary>Мой текст</summary><div class="essay mt">${esc(text)}</div></details>
        <div class="row mt"><button class="btn" id="again">${icons.shuffle} Новая тема</button><a class="btn primary" href="#/quick">К тренировкам ${icons.arrow}</a></div></div></div>`;
      $('#again', el).onclick = () => renderFree(el);
    }
  };
}

export function render(el, params) {
  stopAll();
  const [mode, arg] = params;
  const pages = { bank: renderBank, method: renderMethod, start: renderStart, chain: renderChain, ideas: e => renderIdeas(e), plan: e => renderPlan(e, arg), free: renderFree };
  (Object.hasOwn(pages, mode ?? '') ? pages[mode] : renderHome)(el);
  return stopAll;
}
