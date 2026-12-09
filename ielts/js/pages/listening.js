import { listeningTests } from '../data/listening.js';
import { state, addAttempt } from '../store.js';
import { esc, createTimer, rawToBand, toast, $, $$, englishVoices, bandColor, fmtDate, confirmDialog } from '../util.js';
import { numberGroups, renderGroups, collectAnswers, grade, showFeedback, renderQNav, wireQNav, countQuestions } from '../questions.js';
import { listeningLessons, listeningPhrases, drillDistractors, drillSignpost } from '../data/course-listening.js';
import { dictationItem, dictationKinds } from '../gen/dictation.js';
import { renderHub, renderLesson } from '../course.js';
import { runDrill } from '../drills.js';
import { icons } from '../icons.js';

const drills = [
  ...dictationKinds.map(([k, n]) => ({ id: 'l-dict-' + k, title: 'Диктант: ' + n, desc: k === 'mix' ? 'Всё, что звучит в Part 1: имена по буквам, телефоны, даты, цены, индексы.' : 'Бесконечная генерация: услышали — записали.', type: 'say', gen: () => dictationItem(k), count: 10, infinite: true })),
  { id: 'l-distr', title: 'Ловушки в диалогах', desc: 'Короткие аудио-диалоги, где говорящий передумывает или исправляется.', type: 'mcq', items: drillDistractors, count: 10 },
  { id: 'l-sign', title: 'Сигнальные фразы', desc: 'Signposting лекций, согласие/несогласие, направления на картах.', type: 'mcq', items: drillSignpost, count: 10 },
];

function cfg() {
  const done = new Set(state.attempts.filter(a => a.skill === 'listening').map(a => a.testId.split(':')[0] + ':' + a.testId.split(':')[1]));
  const total = listeningTests.reduce((n, t) => n + t.sections.length, 0);
  return {
    key: 'listening', label: 'Section 1', title: 'Listening', lessons: listeningLessons, drills,
    intro: 'Разберитесь в типах заданий и ловушках, натренируйте диктант чисел и букв до автоматизма — и решайте полные тесты. Аудио озвучивается голосами браузера.',
    meta: [['30', 'минут'], ['40', 'вопросов'], [String(listeningTests.length), 'теста'], ['∞', 'диктантов']],
    langCount: `${listeningPhrases.length} подборок`, phrases: listeningPhrases,
    langIntro: 'Слова-сигналы помогают предугадать ответ и не попасться на ловушку. Нажмите на фразу, чтобы услышать её.',
    practiceDone: Math.min(done.size, total), practiceTotal: total, practiceLabel: `${listeningTests.length} теста × 4 части`,
    renderPractice: body => renderList(body),
  };
}

const FEMALE = /(female|woman|samantha|karen|serena|kate|moira|tessa|victoria|fiona|susan|hazel|libby|sonia|natasha|zira|aria|jenny|emma|amy|olivia|catherine|joanna|salli|kimberly|ava|allison|nicky|martha|stephanie|maisie)/i;
const MALE = /(male|daniel|alex|oliver|arthur|george|ryan|thomas|fred|david|mark|guy|brian|russell|james|lee|aaron|rishi|gordon|matthew|joey|justin|liam|william|eric|christopher)/i;

function assignVoices(speakers) {
  const ev = englishVoices();
  const fem = ev.filter(v => FEMALE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, '')));
  const mal = ev.filter(v => MALE.test(v.name) && !FEMALE.test(v.name));
  const used = new Set();
  const map = {};
  Object.entries(speakers).forEach(([k, s], i) => {
    const pool = s.gender === 'f' ? fem : mal;
    let v = pool.find(x => !used.has(x.name)) || pool[0] || ev.find(x => !used.has(x.name)) || ev[0] || null;
    if (v) used.add(v.name);
    // pitch tweak helps when the same voice must be reused
    const pitch = !v || (!pool.length) ? (s.gender === 'f' ? 1.2 : 0.8) : 1 + (i % 2 ? -0.05 : 0.05);
    map[k] = { voice: v, pitch };
  });
  return map;
}

function splitSentences(text) {
  return text.match(/[^.!?]+[.!?]+["']?|\S[^.!?]*$/g)?.map(s => s.trim()).filter(Boolean) || [text];
}

// Plays a script line by line with speech synthesis.
function createPlayer(section, { onLine, onEnd, getRate }) {
  const chunks = [];
  section.script.forEach(([spk, text], li) => splitSentences(text).forEach(t => chunks.push({ spk, text: t, li })));
  let idx = 0, playing = false, voiceMap = null, gen = 0;

  function next(myGen) {
    if (!playing || myGen !== gen) return;
    if (idx >= chunks.length) { playing = false; onLine(-1); onEnd && onEnd(); return; }
    const c = chunks[idx];
    onLine(c.li);
    const u = new SpeechSynthesisUtterance(c.text);
    const vm = voiceMap[c.spk] || {};
    if (vm.voice) { u.voice = vm.voice; u.lang = vm.voice.lang; } else u.lang = 'en-GB';
    u.pitch = vm.pitch || 1;
    u.rate = getRate();
    u.onend = () => { if (myGen !== gen) return; idx++; setTimeout(() => next(myGen), c.li !== chunks[idx]?.li ? 450 : 120); };
    u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; idx++; next(myGen); };
    speechSynthesis.speak(u);
  }
  return {
    play() {
      if (!('speechSynthesis' in window)) { toast('Ваш браузер не поддерживает озвучку. Откройте транскрипт.'); return false; }
      voiceMap = voiceMap || assignVoices(section.speakers);
      playing = true; gen++; speechSynthesis.cancel(); next(gen); return true;
    },
    pause() { playing = false; gen++; speechSynthesis.cancel(); },
    restart() { idx = 0; },
    get playing() { return playing; },
    progress: () => chunks.length ? idx / chunks.length : 0,
    stop() { playing = false; gen++; if ('speechSynthesis' in window) speechSynthesis.cancel(); },
  };
}

function renderList(el) {
  const hist = state.attempts.filter(a => a.skill === 'listening').slice(-8).reverse();
  el.innerHTML = `
  <div class="callout">В <b>режиме экзамена</b> запись звучит один раз без паузы. В <b>практике</b> можно ставить на паузу, переслушивать, менять скорость и смотреть транскрипт. Лучше всего звучит в Chrome, Edge и Safari.</div>
  ${listeningTests.map(test => `<div class="sheet mt">
    <div class="row between"><div><span class="kicker">~30 минут · 40 вопросов</span><h2 style="margin:0">${esc(test.title)}</h2></div>
    <a class="btn primary" href="#/listening/${test.id}/all/exam">${icons.play} Полный тест</a></div>
    <div class="mt">
      ${test.sections.map(s => `<div class="list-item"><div><b>${esc(s.title)}</b><br><small class="muted">${esc(s.context)} · ${countQuestions(s.groups)} вопросов</small></div>
        <div class="row"><a class="btn sm" href="#/listening/${test.id}/${s.id}/practice">Практика</a><a class="btn sm primary" href="#/listening/${test.id}/${s.id}/exam">Экзамен</a></div></div>`).join('')}
    </div></div>`).join('')}
  ${hist.length ? `<div class="sheet mt"><h3>История</h3>${hist.map(a => `<div class="list-item"><span>${esc(a.title)} <small class="muted">${fmtDate(a.date)}</small></span><span>${a.score}/${a.total} <span class="tag ${a.band >= 7 ? 'ok' : ''}">${a.band}</span></span></div>`).join('')}</div>` : ''}`;
}

let cleanupFns = [];

function renderTest(el, test, sections, exam) {
  cleanupFns.forEach(f => f()); cleanupFns = [];
  // number questions continuously across sections
  const secs = sections.map(s => ({ ...s, groups: numberGroups(s.groups, sectionStart(test, s)) }));
  const allGroups = secs.flatMap(s => s.groups);
  const total = countQuestions(allGroups);
  const title = sections.length > 1 ? `${test.title} — полный тест` : `${test.title} — ${sections[0].title}`;
  let submitted = false;

  el.innerHTML = `
  <div class="test-bar">
    <div class="row"><a class="btn sm ghost" href="#/listening/practice">${icons.back} Назад</a><b>${esc(title)}</b> <span class="tag ${exam ? 'bad' : 'blue'}">${exam ? 'Экзамен' : 'Практика'}</span></div>
    <div class="row"><span class="timer" id="timer"></span>
      <label class="row" style="gap:4px"><small>Скорость</small><select id="rate"><option value="0.8">0.8×</option><option value="0.95" selected>1×</option><option value="1.1">1.15×</option></select></label>
      <button class="btn primary" id="submit">Завершить</button></div>
  </div>
  <div id="result"></div>
  <div class="mb" id="qnavWrap">${renderQNav(allGroups)}</div>
  <div id="qRoot">
  ${secs.map((s, i) => `
    <div class="sheet" data-sec="${i}">
      <div class="row between"><div><h2 style="margin:0">${esc(s.title)}</h2><small>${esc(s.context)}</small></div></div>
      <div class="player mt">
        <button class="btn primary" data-play="${i}">Слушать</button>
        <div class="bar"><div class="progress"><div data-prog="${i}" style="width:0%"></div></div></div>
        <small data-status="${i}">${exam ? 'Запись прозвучит один раз' : ''}</small>
      </div>
      <div class="split mt ${exam ? 'one' : ''}">
        <div>${renderGroups(s.groups)}</div>
        ${exam ? '' : `<div><details data-trdetails="${i}"><summary>Транскрипт (откройте после попытки)</summary><div class="transcript mt">${transcriptHTML(s)}</div></details></div>`}
      </div>
    </div>`).join('')}
  </div>
  <div class="row mt"><button class="btn primary" id="submit2">Завершить и проверить</button></div>`;

  const root = $('#qRoot', el);
  wireQNav(el);
  const rateSel = $('#rate', el);
  const timer = createTimer($('#timer', el), 0);
  cleanupFns.push(() => timer.stop());

  const players = secs.map((s, i) => {
    const prog = el.querySelector(`[data-prog="${i}"]`);
    const status = el.querySelector(`[data-status="${i}"]`);
    const btn = el.querySelector(`[data-play="${i}"]`);
    const card = el.querySelector(`[data-sec="${i}"]`);
    let started = false;
    const pl = createPlayer(s, {
      getRate: () => +rateSel.value,
      onLine: (li) => {
        prog.style.width = Math.round(pl.progress() * 100) + '%';
        $$('.transcript .line', card).forEach(l => l.classList.toggle('speaking', +l.dataset.li === li));
      },
      onEnd: () => {
        prog.style.width = '100%';
        status.textContent = 'Запись закончилась';
        if (exam) {
          btn.disabled = true; btn.textContent = '✓ Прослушано';
          // auto-start the next section in full-test mode
          const nextBtn = el.querySelector(`[data-play="${i + 1}"]`);
          if (nextBtn && !submitted) { status.textContent = 'Следующая часть начнётся через 10 секунд…'; setTimeout(() => { if (!submitted && document.body.contains(nextBtn)) { nextBtn.click(); nextBtn.scrollIntoView({ behavior: 'smooth' }); } }, 10000); }
        } else { btn.textContent = '↺ Сначала'; pl.restart(); }
      },
    });
    btn.onclick = () => {
      if (exam) {
        if (started) return;
        players.forEach(p => p !== pl && p.stop());
        if (pl.play()) { started = true; btn.disabled = true; btn.textContent = 'Идёт запись…'; }
        return;
      }
      if (pl.playing) { pl.pause(); btn.textContent = 'Продолжить'; }
      else { players.forEach(p => p !== pl && p.stop()); if (pl.play()) btn.textContent = 'Пауза'; }
    };
    return pl;
  });
  cleanupFns.push(() => players.forEach(p => p.stop()));
  rateSel.onchange = () => { /* rate applies from next sentence */ };

  function finish() {
    if (submitted) return;
    submitted = true;
    players.forEach(p => p.stop()); timer.stop();
    const answers = collectAnswers(root);
    const results = grade(allGroups, answers);
    const correct = results.filter(r => r.ok).length;
    const band = rawToBand(correct, total, 'listening');
    addAttempt({ skill: 'listening', testId: test.id + ':' + sections.map(s => s.id).join(','), title, score: correct, total, band, duration: timer.elapsed() });
    showFeedback(root, results);
    $('#qnavWrap', el).innerHTML = renderQNav(allGroups, results);
    $('#submit', el).disabled = true; $('#submit2', el).remove();
    // reveal transcripts
    secs.forEach((s, i) => {
      const card = el.querySelector(`[data-sec="${i}"]`);
      if (exam) {
        const split = card.querySelector('.split');
        split.classList.remove('one');
        split.insertAdjacentHTML('beforeend', `<div><details open><summary>Транскрипт</summary><div class="transcript mt">${transcriptHTML(s)}</div></details></div>`);
      } else card.querySelector('details').open = true;
      const btn = card.querySelector('[data-play]'); btn.disabled = false; btn.textContent = 'Переслушать';
      btn.onclick = () => { players.forEach(p => p.stop()); players[i].restart(); players[i].play(); };
    });
    $('#result', el).innerHTML = `<div class="sheet mb"><div class="result-hero"><div class="stamp"><span class="stamp-word">band</span><b>${band}</b></div>
      <div><h2 style="margin:0">${correct} из ${total} верно</h2><small>Ориентировочный Band (шкала Listening)</small></div>
      <div class="row" style="margin-left:auto"><a class="btn" href="#/listening/practice">К списку</a><button class="btn primary" id="retry">Пройти снова</button></div></div>
      <p class="muted" style="margin:10px 0 0">Разбор и транскрипт ниже. Обратите внимание на «ловушки» — говорящие часто сначала называют неверный вариант, а потом исправляются.</p></div>`;
    $('#retry', el).onclick = () => renderTest(el, test, sections, exam);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const ask = async () => {
    const answered = Object.keys(collectAnswers(root)).length;
    if (answered < total && !(await confirmDialog(`Отвечено ${answered} из ${total}. Завершить тест?`, 'Завершить'))) return;
    finish();
  };
  $('#submit', el).onclick = ask; $('#submit2', el).onclick = ask;
}

function sectionStart(test, sec) {
  let n = 1;
  for (const s of test.sections) { if (s.id === sec.id) return n; n += countQuestions(s.groups); }
  return 1;
}

function transcriptHTML(s) {
  return s.script.map(([spk, t], li) => `<div class="line" data-li="${li}"><span class="spk">${esc(s.speakers[spk]?.name || spk)}:</span>${esc(t)}</div>`).join('');
}

export function render(el, params) {
  const [id, secId, mode] = params;
  const c = cfg();
  if (!id || ['theory', 'language', 'drills', 'practice'].includes(id)) { renderHub(el, c, id); return; }
  if (id === 'learn') { renderLesson(el, c, secId); return; }
  if (id === 'drill') { const d = drills.find(x => x.id === secId); if (d) runDrill(el, d, '#/listening/drills'); else el.innerHTML = '<div class="empty">Не найдено</div>'; return; }
  const test = listeningTests.find(t => t.id === id);
  if (!test) { el.innerHTML = '<div class="empty">Тест не найден</div>'; return; }
  const sections = secId === 'all' || !secId ? test.sections : test.sections.filter(s => s.id === secId);
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  renderTest(el, test, sections, mode !== 'practice');
  return () => { cleanupFns.forEach(f => f()); cleanupFns = []; };
}
