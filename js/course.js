// Section course: cover + 4 stages (theory, language, drills, practice), lesson reader.
import { state, save, logMinutes } from './store.js';
import { esc, $, $$, speak, toast } from './util.js';
import { coverArt, icons } from './icons.js';

// inline markup for authored content: **bold**, _english example_, ==highlight==, !!red pen!!, `term`
export function md(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>')
    .replace(/!!(.+?)!!/g, '<span class="pen">$1</span>')
    .replace(/(^|[\s(«"—])_(.+?)_(?=[\s.,;:!?)»"—]|$)/g, '$1<i class="en">$2</i>')
    .replace(/`(.+?)`/g, '<b class="en">$1</b>')
    .replace(/\n/g, '<br>');
}

const STAGES = [
  ['theory', 'Теория', 'Как устроено и как решать'],
  ['language', 'Язык', 'Фразы, слова, конструкции'],
  ['drills', 'Тренажёры', 'Отработка навыков с проверкой'],
  ['practice', 'Практика', 'Задания в формате экзамена'],
];
const lastStage = {};

export function lessonsDone(lessons) { return lessons.filter(l => state.course[l.id]).length; }
export function drillsDone(drills) { return drills.filter(d => state.drills[d.id]).length; }

export function renderHub(el, cfg, stageParam) {
  const stage = stageParam || lastStage[cfg.key] || (lessonsDone(cfg.lessons) < 2 ? 'theory' : 'practice');
  lastStage[cfg.key] = stage;
  const ld = lessonsDone(cfg.lessons), dd = drillsDone(cfg.drills);
  const prog = {
    theory: [ld, cfg.lessons.length, `${ld} из ${cfg.lessons.length} уроков`],
    language: [state.course[cfg.key + ':lang'] ? 1 : 0, 1, cfg.langCount],
    drills: [dd, cfg.drills.length, `${dd} из ${cfg.drills.length} тренажёров`],
    practice: [cfg.practiceDone || 0, cfg.practiceTotal || 1, cfg.practiceLabel],
  };
  el.innerHTML = `
  <section class="cover">
    <div class="cv-text">
      <div><span class="cv-label">${esc(cfg.label)}</span><h1 class="${cfg.title.length > 7 ? 'long' : ''}">${esc(cfg.title)}</h1><p>${esc(cfg.intro)}</p></div>
      <div class="cv-meta">${cfg.meta.map(([v, k]) => `<div><b>${esc(v)}</b>${esc(k)}</div>`).join('')}</div>
    </div>
    <div class="cv-art">${coverArt[cfg.key] || ''}</div>
  </section>
  <nav class="stages" aria-label="Этапы подготовки">
    ${STAGES.map(([k, t, d], i) => {
      const [a, b, lbl] = prog[k];
      return `<a class="stage ${k === stage ? 'active' : ''}" href="#/${cfg.key}/${k}">
        <span class="st-n">${i + 1}</span><span class="st-t">${t}</span><span class="st-d">${esc(lbl || d)}</span>
        <div class="meter"><div style="width:${Math.round(Math.min(1, a / Math.max(1, b)) * 100)}%"></div></div></a>`;
    }).join('')}
  </nav>
  <div id="stageBody" class="mt"></div>`;
  const body = $('#stageBody', el);
  if (stage === 'theory') body.innerHTML = tocHTML(cfg);
  if (stage === 'language') { body.innerHTML = phrasesHTML(cfg); wirePhrases(body, cfg); }
  if (stage === 'drills') body.innerHTML = drillsHTML(cfg);
  if (stage === 'practice') cfg.renderPractice(body);
}

function tocHTML(cfg) {
  const next = cfg.lessons.find(l => !state.course[l.id]);
  return `<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:start" id="theoryGrid">
    <div class="sheet"><h2>Содержание</h2><ol class="toc">
      ${cfg.lessons.map(l => `<li><a href="#/${cfg.key}/learn/${l.id}" class="${state.course[l.id] ? 'done' : ''}"><span><span class="t">${esc(l.title)}</span><span class="d">${esc(l.desc || '')}</span></span><span class="r">${state.course[l.id] ? 'пройден' : l.min + ' мин'}</span></a></li>`).join('')}
    </ol></div>
    <aside class="sheet">
      <span class="kicker">С чего начать</span>
      ${next ? `<h3>${esc(next.title)}</h3><p class="muted">${esc(next.desc || '')}</p><a class="btn primary" href="#/${cfg.key}/learn/${next.id}">Читать урок ${icons.arrow}</a>`
        : `<p class="pen-note">Вся теория пройдена!</p><p>Переходите к тренажёрам и практике. К урокам можно возвращаться в любой момент.</p><a class="btn primary" href="#/${cfg.key}/drills">К тренажёрам ${icons.arrow}</a>`}
      <div class="perf"></div>
      <p class="muted" style="margin:0">Порядок работы: <b>теория</b> → <b>язык</b> → <b>тренажёры</b> → <b>практика</b>. В каждом уроке есть вопросы на понимание.</p>
    </aside>
  </div>
  <style>@media(max-width:900px){#theoryGrid{grid-template-columns:minmax(0,1fr)!important}}</style>`;
}

function phrasesHTML(cfg) {
  return `<div class="row between mb"><p class="muted" style="margin:0;max-width:640px">${esc(cfg.langIntro || 'Готовые фразы и конструкции. Нажмите на фразу, чтобы услышать произношение.')}</p>
    <button class="btn sm" id="langDone">${state.course[cfg.key + ':lang'] ? 'Изучено ✓' : 'Отметить как изученное'}</button></div>
  <div class="grid grid-2">${cfg.phrases.map(([h, items, note]) => `<div class="sheet"><h3>${esc(h)}</h3>${note ? `<p class="muted">${md(note)}</p>` : ''}
    <table class="simple">${items.map(it => Array.isArray(it) ? `<tr><td class="en" data-say="${esc(it[0])}" style="cursor:pointer">${md(it[0])}</td><td class="muted">${md(it[1] || '')}</td></tr>` : `<tr><td class="en" colspan="2" data-say="${esc(it)}" style="cursor:pointer">${md(it)}</td></tr>`).join('')}</table></div>`).join('')}</div>
  ${cfg.langExtra || ''}`;
}
function wirePhrases(body, cfg) {
  body.addEventListener('click', e => { const t = e.target.closest('[data-say]'); if (t) speak(t.dataset.say.replace(/[_*=!`]/g, '')); });
  $('#langDone', body).onclick = e => { state.course[cfg.key + ':lang'] = true; save(); e.target.textContent = 'Изучено ✓'; toast('Отмечено'); };
}

function drillsHTML(cfg) {
  return `<div class="grid grid-3">${cfg.drills.map(d => {
    const r = state.drills[d.id];
    return `<a class="sheet test-card" href="${d.href || `#/${cfg.key}/drill/${d.id}`}" style="color:inherit;text-decoration:none">
      <div class="row between"><span class="tag ${d.infinite ? 'red' : ''}">${d.infinite ? 'бесконечный' : (d.count || '') + ' заданий'}</span>${r ? `<span class="tag ok">${r.wpm ? r.wpm + ' сл/мин' : 'лучший ' + r.best + '%'}</span>` : ''}</div>
      <h3>${esc(d.title)}</h3><p class="muted" style="margin:0">${esc(d.desc)}</p>
      <div class="row"><span class="btn sm">${r ? 'Ещё раз' : 'Начать'} ${icons.arrow}</span></div></a>`;
  }).join('')}</div>`;
}

// ---------- lesson reader ----------
export function renderLesson(el, cfg, id) {
  const i = cfg.lessons.findIndex(l => l.id === id);
  const l = cfg.lessons[i];
  if (!l) { el.innerHTML = '<div class="empty">Урок не найден</div>'; return; }
  const t0 = Date.now();
  const next = cfg.lessons[i + 1];
  el.innerHTML = `
  <div class="lesson">
    <div class="crumbs"><a href="#/${cfg.key}/theory">${esc(cfg.title)}</a><span>/</span><span>Урок ${i + 1} из ${cfg.lessons.length}</span></div>
    <article class="sheet">
      <span class="kicker">${esc(cfg.title)} · теория · ${l.min} мин</span>
      <h1 style="font-size:clamp(32px,5vw,46px)">${esc(l.title)}</h1>
      ${l.blocks.map(blockHTML).join('')}
      <div class="perf"></div>
      <div class="row between">
        ${i > 0 ? `<a class="btn ghost" href="#/${cfg.key}/learn/${cfg.lessons[i - 1].id}">${icons.back} Назад</a>` : '<span></span>'}
        <button class="btn primary" id="doneBtn">${next ? 'Урок понятен — дальше' : 'Завершить теорию'} ${icons.arrow}</button>
      </div>
    </article>
  </div>`;
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-qa]');
    if (!b || b.disabled) return;
    const box = b.closest('.check-q');
    const ok = b.dataset.qa === box.dataset.a;
    $$('[data-qa]', box).forEach(x => { x.disabled = true; if (x.dataset.qa === box.dataset.a) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    box.querySelector('.why').hidden = false;
    box.querySelector('.why').insertAdjacentHTML('afterbegin', ok ? 'Верно! ' : 'Не совсем. ');
  });
  el.addEventListener('click', e => { const t = e.target.closest('[data-say]'); if (t) speak(t.dataset.say); });
  $('#doneBtn', el).onclick = () => {
    state.course[l.id] = true; save(); logMinutes((Date.now() - t0) / 60000);
    location.hash = next ? `#/${cfg.key}/learn/${next.id}` : `#/${cfg.key}/language`;
  };
}

function blockHTML(b) {
  const [type, a, b2, c] = b;
  switch (type) {
    case 'h': return `<h2>${md(a)}</h2>`;
    case 'h3': return `<h3 class="mt">${md(a)}</h3>`;
    case 'p': return `<p>${md(a)}</p>`;
    case 'list': return `<ul>${a.map(x => `<li>${md(x)}</li>`).join('')}</ul>`;
    case 'olist': return `<ol>${a.map(x => `<li>${md(x)}</li>`).join('')}</ol>`;
    case 'tip': return `<div class="tip"><span class="pen-note">${esc(b2 || 'Совет')}</span>${md(a)}</div>`;
    case 'ex': return `<div class="example"><span class="ex-title">${esc(b2 || 'Пример')}</span>${md(a)}${c ? `<div class="note">${esc(c)}</div>` : ''}</div>`;
    case 'cmp': return `<div class="compare"><div class="bad"><span class="lbl">Слабо</span>${md(a)}</div><div class="good"><span class="lbl">Сильно</span>${md(b2)}</div>${c ? `<div class="why">${esc(c)}</div>` : ''}</div>`;
    case 'table': return `<div class="scroll"><table><tr>${a.map(h => `<th>${md(h)}</th>`).join('')}</tr>${b2.map(r => `<tr>${r.map(x => `<td>${md(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    case 'quiz': return a.map(q => `<div class="check-q" data-a="${q.a}"><span class="q-title">Проверьте себя</span><p style="font-weight:600">${md(q.q)}</p>
      ${q.o.map((o, k) => `<button class="drill-opt" data-qa="${k}">${md(o)}</button>`).join('')}<div class="why" hidden>${md(q.why || '')}</div></div>`).join('');
    default: return '';
  }
}
