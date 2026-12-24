import { part1Topics, part2Cards } from '../data/speaking.js';
import { speakingLessons, speakingPhrases, morePart1, moreCards, modelAnswers, part1Samples, jamTopics, drillFillers } from '../data/course-speaking.js';
import { state, save, addAttempt, logMinutes } from '../store.js';
import { esc, $, fmtTime, speak, pick, shuffle, toast, fmtDate, capability } from '../util.js';
import { renderHub, renderLesson } from '../course.js';
import { runDrill } from '../drills.js';
import { speechReportHTML } from '../analyzer.js';
import { icons } from '../icons.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

// Inside Claude the browser microphone is unavailable; the platform's dictation capability replaces it.
let dict = null, dictSink = null, dictWired = false, dictChecked = false;
export function loadDictation() {
  return capability('dictation').then(d => {
    dict = d; dictChecked = true;
    document.querySelectorAll('[data-micstatus]').forEach(x => { x.innerHTML = micStatusHTML(); });
    if (d && !dictWired) {
      dictWired = true;
      d.onPartial(({ text }) => dictSink && dictSink.partial(text));
      d.onFinal(({ text }) => dictSink && dictSink.final(text));
    }
  });
}

const IN_CLAUDE = typeof window.claude?.use === 'function';
// Explains what voice input is available in this view and how to get it.
function micStatusHTML() {
  if (!IN_CLAUDE) return SR ? '' : `<div class="callout warn">Распознавание речи в этом браузере недоступно (лучше всего Chrome или Edge). Запись голоса работает, а текст ответа можно вписать вручную.</div>`;
  if (!dictChecked) return '<div class="callout">Проверяю, доступна ли диктовка…</div>';
  if (dict) return '<div class="callout">Диктовка Claude включена: нажмите «Начать ответ» и говорите — текст появится сам. При первом запуске Claude спросит разрешение на микрофон.</div>';
  return `<div class="callout warn"><b>Голосовой ввод в этом окне недоступен.</b> Внутри Claude страница не может напрямую включить микрофон; вместо этого работает диктовка Claude, но только в браузере Chrome или Edge (claude.ai) или в окне чата обновлённого приложения Claude. Откройте эту страницу там — или тренируйтесь так: говорите вслух под секундомер, а потом впишите, что сказали, — метрики, чек-лист и сравнение с образцом работают и так.</div>`;
}

// ---------- recorder with live transcription ----------
// On phones speech recognition and MediaRecorder compete for one microphone, so only one of them runs there.
const PHONE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const MIC_MSG = {
  denied: '[Нет доступа к микрофону. Разрешите его в настройках браузера или говорите вслух, а текст впишите после ответа.]',
  notext: '[Распознавание речи не работает, записываю только звук. Текст впишите после ответа.]',
};
// onStatus(code): 'text' — words are recognised, 'notext' — sound only, 'denied' — no microphone at all
export function createRecorder(onTranscript, onStatus) {
  let stream = null, mr = null, chunks = [], recog = null, active = false, finalText = '', startT = 0, usedDict = false;
  let session = '', heard = false, textDead = false, audioTried = false, watchdog = null, ended = null;
  const status = code => {
    if (!active) return;
    if (onStatus) onStatus(code); else if (MIC_MSG[code] && !finalText && !session) onTranscript(MIC_MSG[code]);
  };
  const commit = () => { if (session.trim()) finalText += session.trim() + ' '; session = ''; };

  async function startAudio() {
    if (audioTried) return; audioTried = true;
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active) { st.getTracks().forEach(t => t.stop()); return; } // stopped while the permission prompt was open
      stream = st; mr = new MediaRecorder(st);
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      mr.start();
      if (textDead) status('notext');
    } catch {
      stream && stream.getTracks().forEach(t => t.stop());
      stream = null; mr = null;
      if (textDead) status('denied');
    }
  }
  function textFailed() {
    if (textDead) return; textDead = true; clearTimeout(watchdog); commit();
    const r = recog; recog = null;
    if (r) { r.onend = r.onerror = r.onresult = null; try { r.abort(); } catch { } }
    if (!active) { ended && ended(); return; }
    if (audioTried) status(mr ? 'notext' : 'denied'); else startAudio();
  }
  function startText() {
    recog = new SR();
    recog.lang = 'en-GB'; recog.interimResults = true;
    recog.continuous = !/Android/i.test(navigator.userAgent); // Android repeats phrases in continuous mode
    recog.onstart = recog.onaudiostart = () => { if (!heard) { heard = true; clearTimeout(watchdog); status('text'); } };
    recog.onresult = e => {
      if (!heard) { heard = true; clearTimeout(watchdog); status('text'); }
      session = Array.from(e.results, r => r[0].transcript.trim()).join(' ');
      onTranscript(finalText + session);
    };
    recog.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') textFailed(); };
    recog.onend = () => {
      commit();
      if (!active) { ended && ended(); return; }
      setTimeout(() => { if (active && recog) { try { recog.start(); } catch { textFailed(); } } }, 150); // phones stop after every pause
    };
    try { recog.start(); } catch { textFailed(); return; }
    // Some home-screen apps have the API but it never starts and never reports an error.
    watchdog = setTimeout(() => { if (active && !heard) textFailed(); }, 10000);
  }
  return {
    async start() {
      finalText = ''; session = ''; chunks = []; startT = Date.now(); active = true;
      if (dict) {
        // must be called synchronously from the click, before any await
        usedDict = true;
        dictSink = {
          partial: t => onTranscript(finalText + t),
          final: t => { finalText += t.trim() + ' '; onTranscript(finalText); },
        };
        dict.start().catch(() => { usedDict = false; dictSink = null; textDead = true; status(mr ? 'notext' : 'denied'); });
        startAudio();
        return;
      }
      const canText = SR && !IN_CLAUDE;
      if (canText) startText(); else textDead = true; // recognition first: Safari allows it only inside the tap
      if (!canText || !PHONE) startAudio();
    },
    async stop() {
      const dur = (Date.now() - startT) / 1000;
      active = false; clearTimeout(watchdog);
      if (recog) { // the last words arrive after stop()
        await new Promise(res => { ended = res; setTimeout(res, 1500); try { recog.stop(); } catch { res(); } });
        commit();
      }
      if (usedDict && dict) { try { await dict.stop(); } catch { } dictSink = null; }
      return new Promise(resolve => {
        const done = () => {
          stream && stream.getTracks().forEach(t => t.stop());
          const url = chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr?.mimeType || 'audio/webm' })) : null;
          resolve({ url, transcript: finalText.trim(), dur });
        };
        if (mr && mr.state !== 'inactive') { mr.onstop = done; mr.stop(); } else done();
      });
    },
    kill() { active = false; clearTimeout(watchdog); if (usedDict && dict) { dict.stop().catch(() => { }); dictSink = null; } try { recog && recog.abort(); } catch { } try { mr && mr.state !== 'inactive' && mr.stop(); } catch { } stream && stream.getTracks().forEach(t => t.stop()); },
  };
}


// ---------- course config ----------
const P1 = [...part1Topics, ...morePart1];
const CARDS = [...part2Cards, ...moreCards];
const cardById = id => CARDS.find(c => c.id === id);

const drills = [
  { id: 's-nat', title: 'Естественные фразы', desc: 'Как начать ответ, выиграть время, не попасть в «русский английский».', type: 'mcq', items: drillFillers, count: 10 },
  { id: 's-jam', title: 'Just a minute', desc: 'Случайная тема, 15 секунд на подготовку и 60 секунд речи без остановки.', href: '#/speaking/jam', infinite: true },
  { id: 's-shadow', title: 'Shadowing', desc: 'Повторяйте за диктором образцовые ответы предложение за предложением.', href: '#/speaking/shadow', infinite: true },
];

function cfg() {
  const n = state.attempts.filter(a => a.skill === 'speaking').length;
  return {
    key: 'speaking', label: 'Section 4', title: 'Speaking', lessons: speakingLessons, drills,
    intro: 'Узнайте, как устроены три части и как ставят балл. Соберите фразы, отработайте беглость — и тренируйтесь вслух: запись, метрики речи, самопроверка по критериям и сравнение с образцом. Без нейросетей.',
    meta: [['11–14', 'минут'], ['3', 'части'], [String(P1.length), 'тем Part 1'], [String(CARDS.length), 'карточек']],
    langCount: `${speakingPhrases.length} подборок`, phrases: speakingPhrases,
    langIntro: 'Фразы для каждой ситуации на экзамене. Нажмите, чтобы услышать, и повторите вслух 3 раза.',
    practiceDone: Math.min(n, 30), practiceTotal: 30, practiceLabel: `${n} сессий`,
    renderPractice: renderPractice,
  };
}

function renderPractice(body) {
  const hist = state.attempts.filter(a => a.skill === 'speaking').slice(-6).reverse();
  body.innerHTML = `
  <div data-micstatus>${micStatusHTML()}</div>
  <div class="grid grid-3">
    <div class="sheet test-card"><span class="kicker">Полный тест · ~12 минут</span><h3>Mock test</h3><p class="muted" style="margin:0">Part 1 (4 вопроса) → Part 2 (1 мин подготовки + 2 мин) → Part 3 (4 вопроса).</p><div class="row"><a class="btn primary" href="#/speaking/mock">${icons.mic} Начать</a></div></div>
    <div class="sheet test-card"><span class="kicker">Part 1 · интервью</span><h3>Вопросы о вас</h3>
      <select id="p1topic"><option value="">Случайная тема</option>${P1.map((t, i) => `<option value="${i}">${esc(t.topic)}</option>`).join('')}</select>
      <div class="row"><button class="btn primary" id="p1go">${icons.mic} Начать</button></div></div>
    <div class="sheet test-card"><span class="kicker">Part 2 · карточка</span><h3>Случайная карточка</h3><p class="muted" style="margin:0">1 минута подготовки, 2 минуты монолога, затем Part 3.</p><div class="row"><a class="btn primary" href="#/speaking/part2/${pick(CARDS).id}">${icons.shuffle} Вытянуть</a></div></div>
  </div>
  <div class="sheet mt"><h3>Все карточки Part 2 (${CARDS.length})</h3><p class="muted">Карточки с пометкой «образец» содержат ответ уровня Band 8 для сравнения и shadowing.</p>
    <div class="grid grid-2">${CARDS.map(c => `<div class="list-item"><span>${esc(c.title)} ${modelAnswers[c.id] ? '<span class="tag ok">образец</span>' : ''}</span><span class="row"><a class="btn sm ghost" href="#/speaking/part3/${c.id}">Part 3</a><a class="btn sm primary" href="#/speaking/part2/${c.id}">Part 2</a></span></div>`).join('')}</div>
  </div>
  ${hist.length ? `<div class="sheet mt"><h3>История</h3>${hist.map(a => `<div class="list-item"><span>${esc(a.title)} <small class="muted">${fmtDate(a.date)}</small></span>${a.band != null ? `<span class="tag ${a.band >= 7 ? 'ok' : ''}">Band ${a.band} (самооценка)</span>` : '<span class="tag">без оценки</span>'}</div>`).join('')}</div>` : ''}`;
  $('#p1go', body).onclick = () => { const v = $('#p1topic', body).value; location.hash = '#/speaking/part1' + (v ? '/' + v : ''); };
}

// ---------- session runner ----------
let kill = [];

function runSession(el, title, steps, partLabel, meta = {}) {
  const answers = [];
  let i = 0;
  const rec = createRecorder(t => { const lt = $('#live', el); if (lt) lt.textContent = t || '…'; });
  kill.push(() => rec.kill());
  let intervals = [];
  const clearInt = () => { intervals.forEach(clearInterval); intervals = []; };
  kill.push(clearInt);

  const header = () => `<div class="test-bar"><div class="row"><a class="btn sm ghost" href="#/speaking/practice">${icons.back} Выйти</a><b>${esc(title)}</b></div><span class="tag ink">Шаг ${Math.min(i + 1, steps.length)} из ${steps.length}</span></div>`;

  function step() {
    clearInt();
    if (i >= steps.length) return review();
    const s = steps[i];
    return s.type === 'q' ? questionStep(s) : cueStep(s);
  }

  function answerControls(part) {
    return `<div class="mt" id="recArea"><div class="row"><button class="btn primary" id="rec">${icons.mic} Начать ответ</button><button class="btn ghost" id="typed">Ответил(а) вслух без записи</button></div>
      <p class="muted" style="font-size:13px">${part === 1 ? 'Ориентир: 15–30 секунд, 2–4 предложения.' : 'Ориентир: 40–60 секунд, мнение → причина → пример.'}</p></div>`;
  }

  function startAnswer(s, extra) {
    speechSynthesis.cancel();
    rec.start();
    const t0 = Date.now();
    $('#recArea', el).innerHTML = `<div class="row"><span class="rec-dot"></span><b id="elT" class="timer">00:00</b></div>
      <div class="live-transcript mt" id="live">…</div><button class="btn primary mt" id="stop">${icons.stop} Закончить ответ</button>`;
    intervals.push(setInterval(() => { const e = $('#elT', el); if (e) e.textContent = fmtTime((Date.now() - t0) / 1000); }, 500));
    $('#stop', el).onclick = async () => { const r = await rec.stop(); answers.push({ part: s.part, q: s.text, ...extra, ...r }); i++; step(); };
  }

  function questionStep(s) {
    el.innerHTML = `${header()}
    <div class="sheet" style="max-width:780px;margin:0 auto">
      <span class="kicker">Part ${s.part}${s.topic ? ' · ' + esc(s.topic) : ''}</span>
      <p class="q-big en">${esc(s.text)}</p>
      <div class="row"><button class="btn sm ghost" id="say">${icons.speaker} Повторить вопрос</button></div>
      ${answerControls(s.part)}
      <div data-micstatus class="mt">${dictChecked && !dict && IN_CLAUDE ? micStatusHTML() : ''}</div>
    </div>`;
    const ask = () => speak(s.text, { rate: 0.95 });
    $('#say', el).onclick = ask; setTimeout(ask, 300);
    $('#rec', el).onclick = () => startAnswer(s, { topic: s.topic });
    // timer-only mode: the user speaks without recording, then types what they said (optional)
    $('#typed', el).onclick = () => timedOnly(s, { topic: s.topic });
  }

  function timedOnly(s, extra) {
    speechSynthesis.cancel();
    const t0 = Date.now();
    $('#recArea', el).innerHTML = `<div class="row"><b id="elT" class="timer">00:00</b><span class="muted">Говорите вслух. Секундомер считает длительность.</span></div><button class="btn primary mt" id="stop">${icons.stop} Закончил(а)</button>`;
    intervals.push(setInterval(() => { const e = $('#elT', el); if (e) e.textContent = fmtTime((Date.now() - t0) / 1000); }, 500));
    $('#stop', el).onclick = () => { answers.push({ part: s.part, q: s.text, ...extra, url: null, transcript: '', dur: (Date.now() - t0) / 1000 }); i++; step(); };
  }

  function cueStep(s) {
    const c = s.card;
    el.innerHTML = `${header()}
    <div class="grid grid-2">
      <div class="cue"><span class="kicker">Part 2 · candidate task card</span><h2 class="en">${esc(c.title)}</h2><p>You should say:</p><ul class="en">${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="sheet"><div class="muted" id="phase">Подготовка: запишите ключевые слова</div><div class="big-timer" id="bt">01:00</div>
        <textarea id="notes" style="width:100%;min-height:120px" placeholder="Ключевые слова по каждому пункту…"></textarea>
        <div class="row mt"><button class="btn primary" id="go">${icons.mic} Начать говорить</button><label class="row" style="gap:6px"><input type="checkbox" id="norec"> без записи</label></div>
        <div class="live-transcript mt" id="live" style="display:none">…</div>
      </div>
    </div>`;
    speak('Here is your topic. You have one minute to prepare. ' + c.title, { rate: 0.95 });
    let left = 60;
    intervals.push(setInterval(() => {
      left--; $('#bt', el).textContent = fmtTime(Math.max(0, left));
      if (left <= 0) {
        if (dict) { clearInt(); $('#phase', el).innerHTML = '<b>Время подготовки вышло — нажмите «Начать говорить»</b>'; speak('Please start speaking now.'); }
        else startTalk();
      }
    }, 1000));
    let talking = false;
    function startTalk() {
      if (talking) return; talking = true; clearInt(); speechSynthesis.cancel();
      const norec = $('#norec', el).checked;
      $('#phase', el).innerHTML = `${norec ? '' : '<span class="rec-dot"></span> '}Говорите — до 2 минут`;
      if (!norec) $('#live', el).style.display = '';
      const go = $('#go', el); go.innerHTML = `${icons.stop} Закончить`;
      if (!norec) rec.start();
      const t0 = Date.now();
      const notes = () => $('#notes', el)?.value || '';
      const finish = async () => {
        clearInt();
        const r = norec ? { url: null, transcript: '', dur: (Date.now() - t0) / 1000 } : await rec.stop();
        answers.push({ part: 2, q: c.title, cardId: c.id, notes: notes(), ...r }); i++; step();
      };
      go.onclick = finish;
      intervals.push(setInterval(() => {
        const e = (Date.now() - t0) / 1000;
        $('#bt', el).textContent = fmtTime(Math.max(0, 120 - e));
        if (e >= 120) { toast('2 минуты прошли'); finish(); }
      }, 500));
    }
    $('#go', el).onclick = startTalk;
  }

  function modelFor(a) {
    if (a.part === 2 && modelAnswers[a.cardId]) return modelAnswers[a.cardId];
    if (a.part === 1 && part1Samples[a.topic] && part1Samples[a.topic].q === a.q) return part1Samples[a.topic].a;
    return null;
  }

  function review() {
    const totalDur = answers.reduce((s, a) => s + a.dur, 0);
    const att = addAttempt({ skill: 'speaking', testId: partLabel, title, band: null, duration: totalDur, details: { answers: answers.map(a => ({ part: a.part, q: a.q, transcript: a.transcript, dur: a.dur })) } });
    const topicSample = answers.find(a => a.part === 1 && part1Samples[a.topic]);
    el.innerHTML = `${header()}
    <div class="sheet"><span class="kicker">Шаг 1 · послушайте себя и проверьте текст</span><h2>Ваши ответы</h2>
      <p class="muted">Если запись есть — прослушайте её. Исправьте транскрипт (распознавание ошибается) или впишите, что сказали, — метрики пересчитаются.</p>
      ${answers.map((a, k) => {
        const m = modelFor(a);
        return `<div class="answer-block">
        <div class="row between"><b class="en">Part ${a.part}: ${esc(a.q)}</b><span class="tag ink">${fmtTime(a.dur)}</span></div>
        ${a.url ? `<audio controls src="${a.url}" style="width:100%;margin-top:8px"></audio>` : ''}
        ${a.notes ? `<div class="muted mt" style="font-size:13px">Заметки: ${esc(a.notes)}</div>` : ''}
        <textarea data-k="${k}" class="mt" style="width:100%;min-height:80px" placeholder="Что вы сказали (впишите, если транскрипта нет)">${esc(a.transcript)}</textarea>
        <div class="mt" data-rep="${k}">${speechReportHTML(a.transcript, a.dur, a.part)}</div>
        ${m ? `<details class="mt"><summary>Сравнить с образцом</summary><div class="essay mt">${esc(m)}</div><div class="row"><button class="btn sm" data-shadow="${k}">${icons.speaker} Прослушать образец</button></div></details>` : ''}
      </div>`;
      }).join('')}
    </div>
    <div class="grid grid-2 mt">
      <div class="sheet rubric"><span class="kicker">Шаг 2 · чек-лист</span><h3>Честно ответьте себе</h3>
        ${SELF_CHECK.map((c, j) => `<label><input type="checkbox" data-sc="${j}"> ${esc(c)}</label>`).join('')}
      </div>
      <div class="sheet"><span class="kicker">Шаг 3 · оценка по критериям</span><h3>Самооценка</h3>
        ${CRIT.map(([name, desc], j) => `<div class="crit-row"><div><b>${name}</b><div class="muted" style="font-size:13px">${desc}</div></div><select data-cr="${j}"><option value="">—</option>${[4, 5, 6, 7, 8, 9].map(b => `<option>${b}</option>`).join('')}</select></div>`).join('')}
        <div class="row mt"><span class="muted">Итог:</span><b id="selfBand">—</b></div>
        <details class="mt"><summary>Подсказка: что значит каждый балл</summary>${BAND_HINTS}</details>
      </div>
    </div>
    <div class="row mt"><button class="btn" id="again">${icons.shuffle} Пройти ещё раз</button>${steps.some(s => s.type === 'cue') && !steps.some(s => s.part === 3) ? `<a class="btn primary" href="#/speaking/part3/${steps.find(s => s.type === 'cue').card.id}">Продолжить: Part 3 ${icons.arrow}</a>` : ''}<a class="btn ghost" href="#/speaking/practice">К списку</a></div>`;
    el.querySelectorAll('textarea[data-k]').forEach(t => t.oninput = () => {
      const k = +t.dataset.k;
      answers[k].transcript = t.value; att.details.answers[k].transcript = t.value; save();
      el.querySelector(`[data-rep="${k}"]`).innerHTML = speechReportHTML(t.value, answers[k].dur, answers[k].part);
    });
    el.querySelectorAll('[data-shadow]').forEach(b => b.onclick = () => { speechSynthesis.cancel(); speak(modelFor(answers[+b.dataset.shadow]), { rate: 0.95 }); });
    const crit = [];
    el.querySelectorAll('[data-cr]').forEach(s => s.onchange = () => {
      crit[+s.dataset.cr] = s.value ? +s.value : null;
      const vals = crit.filter(v => v != null);
      if (vals.length === 4) {
        const band = Math.floor(vals.reduce((x, y) => x + y, 0) / 4 * 2 + 0.5) / 2;
        $('#selfBand', el).textContent = 'Band ' + band;
        att.band = band; att.selfBand = band; att.details.selfCrit = vals; save(); toast('Самооценка сохранена');
      }
    });
    $('#again', el).onclick = () => { kill.forEach(f => f()); kill = []; runSession(el, title, steps, partLabel, meta); };
  }

  step();
}

const SELF_CHECK = [
  'Отвечал(а) развёрнуто: не «yes/no», а причина + пример',
  'Не было пауз длиннее 2–3 секунд',
  'Паузы заполнял(а) фразами (Well, Let me think…), а не «эээ»',
  'Использовал(а) хотя бы 2 связки (because, although, on the other hand…)',
  'Были разные времена (прошедшее, Present Perfect, условные)',
  'Употребил(а) 2–3 точных слова или коллокации вместо good/bad/very',
  'Перефразировал(а) вопрос, а не повторял(а) его',
  'В Part 2 раскрыл(а) все пункты карточки и говорил(а) 1.5–2 минуты',
];
const CRIT = [
  ['Fluency & Coherence', 'Беглость, паузы, логика, связки'],
  ['Lexical Resource', 'Точность и разнообразие слов, коллокации'],
  ['Grammar', 'Разнообразие конструкций, количество ошибок'],
  ['Pronunciation', 'Понятность, ударения, интонация'],
];
const BAND_HINTS = `<table class="simple">
  <tr><td><b>5</b></td><td>Частые паузы и повторы, простые предложения, ограниченный словарь, ошибки мешают.</td></tr>
  <tr><td><b>6</b></td><td>Говорит развёрнуто, но иногда сбивается; словарь достаточный; смесь простых и сложных предложений с ошибками.</td></tr>
  <tr><td><b>7</b></td><td>Говорит долго без усилий, связки гибкие; использует идиомы и менее частые слова; много безошибочных сложных предложений.</td></tr>
  <tr><td><b>8</b></td><td>Паузы редкие и естественные; богатый и точный словарь; ошибки единичные; произношение легко понятно всё время.</td></tr></table>`;

// ---------- Just a minute ----------
function renderJam(el) {
  const topic = pick(jamTopics);
  const rec = createRecorder(t => { const lt = $('#live', el); if (lt) lt.textContent = t || '…'; });
  kill.push(() => rec.kill());
  let ints = []; kill.push(() => ints.forEach(clearInterval));
  el.innerHTML = `<div class="lesson"><div class="crumbs"><a href="#/speaking/drills">Тренажёры</a><span>/</span><span>Just a minute</span></div>
  <div class="sheet" style="text-align:center"><span class="kicker">Говорите ровно минуту без остановки</span>
    <p class="q-big en" style="font-size:clamp(30px,5vw,48px)">${esc(topic)}</p>
    <div class="big-timer" id="bt">00:15</div><div class="muted" id="ph">Подготовка — 15 секунд</div>
    <div class="row mt" style="justify-content:center"><button class="btn primary" id="go">${icons.mic} Начать сейчас</button><label class="row" style="gap:6px"><input type="checkbox" id="norec"> без записи</label></div>
    <div class="live-transcript mt" id="live" style="display:none;text-align:left">…</div><div id="res" class="mt" style="text-align:left"></div></div></div>`;
  let left = 15, talking = false;
  ints.push(setInterval(() => { left--; $('#bt', el).textContent = fmtTime(Math.max(0, left)); if (left <= 0) go(); }, 1000));
  function go() {
    if (talking) return; talking = true; ints.forEach(clearInterval); ints = [];
    const norec = $('#norec', el).checked;
    if (!norec) { rec.start(); $('#live', el).style.display = ''; }
    $('#ph', el).innerHTML = (norec ? '' : '<span class="rec-dot"></span> ') + 'Говорите!';
    const t0 = Date.now();
    $('#go', el).innerHTML = `${icons.stop} Стоп`;
    const fin = async () => {
      ints.forEach(clearInterval); ints = [];
      const r = norec ? { transcript: '', dur: (Date.now() - t0) / 1000, url: null } : await rec.stop();
      $('#go', el).remove();
      const ok = r.dur >= 55;
      const rec0 = state.drills['s-jam'] || { best: 0, total: 0, runs: 0 };
      state.drills['s-jam'] = { best: Math.max(rec0.best, Math.min(100, Math.round(r.dur / 60 * 100))), total: rec0.total + 1, runs: rec0.runs + 1 };
      save(); logMinutes(r.dur / 60 + .3);
      $('#res', el).innerHTML = `<div class="result-hero"><div class="stamp ${ok ? 'ok' : ''}"><span class="stamp-word">секунд</span><b>${Math.round(r.dur)}</b></div><div><h3 style="margin:0">${ok ? 'Минута выдержана!' : 'Меньше минуты — попробуйте ещё раз'}</h3><p class="muted">Правила игры: без долгих пауз, без повторов одних и тех же слов, не уходить от темы.</p></div></div>
        ${r.url ? `<audio controls src="${r.url}" style="width:100%"></audio>` : ''}
        <textarea id="jt" style="width:100%;min-height:80px" class="mt" placeholder="Впишите, что сказали, чтобы увидеть метрики">${esc(r.transcript)}</textarea>
        <div id="jrep" class="mt">${speechReportHTML(r.transcript, r.dur, 3)}</div>
        <div class="row mt"><button class="btn primary" id="next">Новая тема ${icons.shuffle}</button></div>`;
      $('#jt', el).oninput = e => { $('#jrep', el).innerHTML = speechReportHTML(e.target.value, r.dur, 3); };
      $('#next', el).onclick = () => { kill.forEach(f => f()); kill = []; renderJam(el); };
    };
    $('#go', el).onclick = fin;
    ints.push(setInterval(() => { const e = (Date.now() - t0) / 1000; $('#bt', el).textContent = fmtTime(Math.max(0, 60 - e)); if (e >= 60) { speak('Time!'); fin(); } }, 300));
  }
  $('#go', el).onclick = go;
}

// ---------- Shadowing ----------
function renderShadow(el, id) {
  const ids = Object.keys(modelAnswers);
  if (!id) {
    el.innerHTML = `<div class="lesson"><div class="crumbs"><a href="#/speaking/drills">Тренажёры</a><span>/</span><span>Shadowing</span></div>
    <div class="sheet"><span class="kicker">Выберите текст</span><h2>Shadowing</h2>
      <p>Диктор читает образцовый ответ по одному предложению. После каждого предложения есть пауза — <b>повторите вслух</b>, копируя ритм, ударения и интонацию. Это лучший способ улучшить Pronunciation и Fluency без преподавателя.</p>
      <div class="stack">${ids.map(k => `<a class="list-item" href="#/speaking/shadow/${k}"><span class="en">${esc(cardById(k).title)}</span><span>${icons.arrow}</span></a>`).join('')}</div>
      <h3 class="mt">Короткие ответы Part 1</h3>
      <div class="stack"><a class="list-item" href="#/speaking/shadow/p1"><span>Все образцы Part 1 (${Object.keys(part1Samples).length})</span><span>${icons.arrow}</span></a></div></div></div>`;
    return;
  }
  const text = id === 'p1' ? Object.values(part1Samples).map(x => x.a).join(' ') : modelAnswers[id];
  const sents = text.match(/[^.!?]+[.!?]+["']?/g).map(s => s.trim());
  let k = 0, playing = false, timer = null, rate = 0.9, gap = 1.2;
  el.innerHTML = `<div class="lesson"><div class="crumbs"><a href="#/speaking/shadow">Shadowing</a><span>/</span><span>${id === 'p1' ? 'Part 1' : esc(cardById(id).title)}</span></div>
  <div class="sheet"><div class="row between"><div class="row"><button class="btn primary" id="pl">${icons.play} Старт</button><button class="btn ghost" id="rp">Повторить предложение</button></div>
    <div class="row"><label class="row" style="gap:6px">Скорость <select id="rt"><option value="0.75">0.75</option><option value="0.9" selected>0.9</option><option value="1">1.0</option></select></label>
    <label class="row" style="gap:6px">Пауза <select id="gp"><option value="0">нет (синхронно)</option><option value="1.2" selected>для повтора</option><option value="2">длинная</option></select></label></div></div>
    <div class="shadow-text mt">${sents.map((s, j) => `<span class="shadow-line" data-j="${j}">${esc(s)}</span> `).join('')}</div>
    <p class="muted mt" style="font-size:13px">Нажмите на любое предложение, чтобы начать с него.</p></div></div>`;
  const mark = () => el.querySelectorAll('.shadow-line').forEach(x => x.classList.toggle('on', +x.dataset.j === k));
  const play1 = () => {
    if (k >= sents.length) { playing = false; $('#pl', el).innerHTML = `${icons.play} Сначала`; k = 0; return; }
    mark();
    const u = speak(sents[k], { rate });
    if (!u) return;
    const t0 = Date.now();
    u.onend = () => {
      if (!playing) return;
      const pause = gap ? (Date.now() - t0) * gap : 150;
      timer = setTimeout(() => { k++; play1(); }, pause);
    };
  };
  $('#pl', el).onclick = () => {
    if (playing) { playing = false; clearTimeout(timer); speechSynthesis.cancel(); $('#pl', el).innerHTML = `${icons.play} Продолжить`; return; }
    playing = true; $('#pl', el).innerHTML = `${icons.pause} Пауза`; play1();
  };
  $('#rp', el).onclick = () => { speechSynthesis.cancel(); clearTimeout(timer); playing = false; $('#pl', el).innerHTML = `${icons.play} Продолжить`; mark(); speak(sents[k], { rate }); };
  $('#rt', el).onchange = e => rate = +e.target.value;
  $('#gp', el).onchange = e => gap = +e.target.value;
  el.querySelector('.shadow-text').onclick = e => { const l = e.target.closest('[data-j]'); if (!l) return; clearTimeout(timer); speechSynthesis.cancel(); k = +l.dataset.j; playing = true; $('#pl', el).innerHTML = `${icons.pause} Пауза`; play1(); };
  kill.push(() => { playing = false; clearTimeout(timer); });
}

export function render(el, params) {
  kill.forEach(f => f()); kill = [];
  loadDictation();
  const [mode, arg] = params;
  const c = cfg();
  if (!mode || ['theory', 'language', 'drills', 'practice'].includes(mode)) { renderHub(el, c, mode); return; }
  if (mode === 'learn') { renderLesson(el, c, arg); return; }
  if (mode === 'drill') { const d = drills.find(x => x.id === arg); if (d?.href) { location.hash = d.href; return; } if (d) runDrill(el, d, '#/speaking/drills'); return; }
  if (mode === 'jam') renderJam(el);
  else if (mode === 'shadow') renderShadow(el, arg);
  else if (mode === 'part1') {
    const t = arg !== undefined && P1[+arg] ? P1[+arg] : pick(P1);
    runSession(el, `Part 1 · ${t.topic}`, t.qs.map(q => ({ type: 'q', part: 1, text: q, topic: t.topic })), '1');
  } else if (mode === 'part2') {
    const cd = cardById(arg) || pick(CARDS);
    runSession(el, 'Part 2 · ' + cd.title, [{ type: 'cue', card: cd }], '2');
  } else if (mode === 'part3') {
    const cd = cardById(arg) || pick(CARDS);
    runSession(el, 'Part 3 · Discussion', cd.part3.map(q => ({ type: 'q', part: 3, text: q })), '3');
  } else if (mode === 'mock') {
    const t = pick(P1), cd = pick(CARDS);
    runSession(el, 'Speaking Mock Test', [
      ...t.qs.map(q => ({ type: 'q', part: 1, text: q, topic: t.topic })),
      { type: 'cue', card: cd },
      ...shuffle(cd.part3).slice(0, 4).map(q => ({ type: 'q', part: 3, text: q })),
    ], '1–3 (full test)');
  } else renderHub(el, c);
  return () => { kill.forEach(f => f()); kill = []; };
}
