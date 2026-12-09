import { part1Topics, part2Cards, speakingTips } from '../data/speaking.js';
import { state, save, addAttempt } from '../store.js';
import { esc, $, fmtTime, speak, pick, shuffle, toast, bandColor, fmtDate, capability } from '../util.js';
import { gradeSpeaking, hasKey } from '../ai.js';
import { renderFeedback } from '../feedback.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

// Inside Claude the browser microphone is unavailable; the platform's dictation capability replaces it.
let dict = null, dictSink = null, dictWired = false;
function loadDictation() {
  capability('dictation').then(d => {
    dict = d;
    if (d && !dictWired) {
      dictWired = true;
      d.onPartial(({ text }) => dictSink && dictSink.partial(text));
      d.onFinal(({ text }) => dictSink && dictSink.final(text));
    }
  });
}

// ---------- recorder with live transcription ----------
function createRecorder(onTranscript) {
  let stream = null, mr = null, chunks = [], recog = null, active = false, finalText = '', startT = 0, usedDict = false;
  return {
    async start() {
      finalText = ''; chunks = []; startT = Date.now(); active = true;
      usedDict = false;
      if (dict) {
        // must be called synchronously from the click, before any await
        usedDict = true;
        dictSink = {
          partial: t => onTranscript(finalText + t),
          final: t => { finalText += t.trim() + ' '; onTranscript(finalText); },
        };
        dict.start().catch(e => { usedDict = false; dictSink = null; toast(e?.code === 'not_granted' ? 'Диктовка не разрешена — впишите ответ вручную' : 'Не удалось включить диктовку — впишите ответ вручную', 3500); });
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mr = new MediaRecorder(stream);
        mr.ondataavailable = e => e.data.size && chunks.push(e.data);
        mr.start();
      } catch (e) {
        stream = null; mr = null;
        if (!usedDict) toast('Нет доступа к микрофону — можно напечатать ответ вручную', 3500);
      }
      if (SR && !usedDict) {
        recog = new SR();
        recog.lang = 'en-GB'; recog.continuous = true; recog.interimResults = true;
        recog.onresult = (e) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finalText += r[0].transcript.trim() + ' ';
            else interim += r[0].transcript;
          }
          onTranscript(finalText + interim);
        };
        recog.onend = () => { if (active) { try { recog.start(); } catch { } } };
        recog.onerror = (e) => { if (e.error === 'not-allowed') { active = false; } };
        try { recog.start(); } catch { }
      }
    },
    async stop() {
      active = false;
      const dur = (Date.now() - startT) / 1000;
      try { recog && recog.stop(); } catch { }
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
    kill() { if (usedDict && dict) { dict.stop().catch(() => { }); dictSink = null; } active = false; try { recog && recog.abort(); } catch { } try { mr && mr.state !== 'inactive' && mr.stop(); } catch { } stream && stream.getTracks().forEach(t => t.stop()); },
  };
}

// ---------- hub ----------
function renderHub(el) {
  const hist = state.attempts.filter(a => a.skill === 'speaking').slice(-6).reverse();
  el.innerHTML = `
  <div class="page-head"><div><h1>🎤 Speaking</h1><p>Экзаменатор задаёт вопросы голосом, вы отвечаете в микрофон. Запись + автоматический транскрипт + AI-оценка.</p></div></div>
  ${SR || dict ? '' : '<div class="callout warn">Ваш браузер не поддерживает распознавание речи (лучше всего работает в Chrome/Edge). Запись голоса работает, а текст ответа можно вписать вручную.</div>'}
  <div class="grid grid-2">
    <div class="card test-card"><h3>🎯 Полный мок-тест</h3><p class="muted">Part 1 (4 вопроса) → Part 2 (карточка, 1 мин подготовки + 2 мин) → Part 3 (4 вопроса). ~12 минут.</p><div class="row"><a class="btn primary" href="#/speaking/mock">Начать</a></div></div>
    <div class="card test-card"><h3>Part 1 · Интервью</h3><p class="muted">4 вопроса на знакомую тему. Отвечайте 2–3 предложениями.</p>
      <div class="row"><select id="p1topic"><option value="">Случайная тема</option>${part1Topics.map((t, i) => `<option value="${i}">${esc(t.topic)}</option>`).join('')}</select><button class="btn primary" id="p1go">Начать</button></div></div>
  </div>
  <div class="card mt"><h3>Part 2 · Карточки (cue cards)</h3><p class="muted">1 минута на подготовку, затем 2 минуты монолога. После — вопросы Part 3 по той же теме.</p>
    <div class="grid grid-2">${part2Cards.map(c => `<div class="list-item"><span>${esc(c.title)}</span><span class="row"><a class="btn sm" href="#/speaking/part3/${c.id}">Part 3</a><a class="btn sm primary" href="#/speaking/part2/${c.id}">Part 2</a></span></div>`).join('')}</div>
    <div class="row mt"><a class="btn" href="#/speaking/part2/${pick(part2Cards).id}">🎲 Случайная карточка</a></div>
  </div>
  <div class="card mt"><h3>💡 Как набрать высокий балл</h3>${speakingTips.map(([h, t]) => `<div class="list-item" style="display:block"><b>${esc(h)}</b><br><span class="muted">${esc(t)}</span></div>`).join('')}</div>
  ${hist.length ? `<div class="card mt"><h3>История</h3>${hist.map(a => `<div class="list-item"><span>${esc(a.title)} <small class="muted">${fmtDate(a.date)}</small></span>${a.band != null ? `<span class="tag ${bandColor(a.band)}">Band ${a.band}</span>` : '<span class="tag">без оценки</span>'}</div>`).join('')}</div>` : ''}`;
  $('#p1go', el).onclick = () => { const v = $('#p1topic', el).value; location.hash = '#/speaking/part1' + (v ? '/' + v : ''); };
}

// ---------- session runner ----------
let kill = [];

function runSession(el, title, steps, partLabel) {
  const answers = [];
  let i = 0;
  const rec = createRecorder(t => { const lt = $('#live', el); if (lt) lt.textContent = t || '…'; });
  kill.push(() => rec.kill());
  let intervals = [];
  const clearInt = () => { intervals.forEach(clearInterval); intervals = []; };
  kill.push(clearInt);

  function header() {
    return `<div class="test-bar"><div class="row"><a class="btn sm ghost" href="#/speaking">← Выйти</a><b>${esc(title)}</b></div><span class="tag blue">Шаг ${Math.min(i + 1, steps.length)} из ${steps.length}</span></div>`;
  }

  function step() {
    clearInt();
    if (i >= steps.length) return review();
    const s = steps[i];
    if (s.type === 'q') return questionStep(s);
    return cueStep(s);
  }

  function questionStep(s) {
    el.innerHTML = `${header()}
    <div class="card" style="max-width:760px;margin:0 auto">
      <span class="tag">Part ${s.part}${s.topic ? ' · ' + esc(s.topic) : ''}</span>
      <h2 class="mt">${esc(s.text)}</h2>
      <div class="row"><button class="btn sm" id="say">🔊 Повторить вопрос</button></div>
      <div class="mt" id="recArea"><button class="btn primary" id="rec">🎙 Начать ответ</button></div>
    </div>`;
    const ask = () => speak(s.text, { rate: 0.95 });
    $('#say', el).onclick = ask; setTimeout(ask, 300);
    $('#rec', el).onclick = async () => {
      speechSynthesis.cancel();
      await rec.start();
      const t0 = Date.now();
      $('#recArea', el).innerHTML = `<div class="row"><span class="rec-dot"></span><b id="el">00:00</b><small class="muted">${s.part === 1 ? 'рекомендуется 15–30 сек' : 'рекомендуется 40–60 сек'}</small></div>
        <div class="live-transcript mt" id="live">…</div><button class="btn primary mt" id="stop">⏹ Закончить ответ</button>`;
      intervals.push(setInterval(() => { const e = $('#el', el); if (e) e.textContent = fmtTime((Date.now() - t0) / 1000); }, 500));
      $('#stop', el).onclick = async () => { const r = await rec.stop(); answers.push({ part: s.part, q: s.text, ...r }); i++; step(); };
    };
  }

  function cueStep(s) {
    const c = s.card;
    el.innerHTML = `${header()}
    <div class="grid grid-2">
      <div class="cue"><span class="tag blue">Part 2</span><h2 class="mt">${esc(c.title)}</h2><p>You should say:</p><ul>${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="card"><div class="muted" id="phase">Подготовка</div><div class="big-timer" id="bt">01:00</div>
        <textarea id="notes" style="width:100%;min-height:120px" placeholder="Заметки (ключевые слова по каждому пункту)…"></textarea>
        <div class="row mt"><button class="btn primary" id="go">Начать говорить сейчас</button></div>
        <div class="live-transcript mt" id="live" style="display:none">…</div>
      </div>
    </div>`;
    speak('Here is your topic. You have one minute to prepare. ' + c.title, { rate: 0.95 });
    let left = 60;
    const tick = setInterval(() => {
      left--; $('#bt', el).textContent = fmtTime(Math.max(0, left));
      if (left <= 0) {
        if (dict) { clearInt(); $('#phase', el).innerHTML = '<b>Время подготовки вышло — нажмите «Начать говорить»</b>'; speak('Please start speaking now.'); }
        else startTalk();
      }
    }, 1000);
    intervals.push(tick);
    let talking = false;
    async function startTalk() {
      if (talking) return; talking = true; clearInt(); speechSynthesis.cancel();
      $('#phase', el).innerHTML = '<span class="rec-dot"></span> Говорите (до 2 минут)';
      $('#live', el).style.display = '';
      const go = $('#go', el); go.textContent = '⏹ Закончить';
      await rec.start();
      const t0 = Date.now();
      const finish = async () => { clearInt(); const r = await rec.stop(); answers.push({ part: 2, q: c.title + ' — ' + c.points.join('; '), ...r }); i++; step(); };
      go.onclick = finish;
      intervals.push(setInterval(() => {
        const e = (Date.now() - t0) / 1000;
        $('#bt', el).textContent = fmtTime(120 - e);
        if (e >= 120) { toast('2 минуты прошли'); finish(); }
      }, 500));
    }
    $('#go', el).onclick = startTalk;
  }

  function review() {
    const totalDur = answers.reduce((s, a) => s + a.dur, 0);
    const att = addAttempt({ skill: 'speaking', testId: partLabel, title, band: null, duration: totalDur, details: { answers: answers.map(a => ({ part: a.part, q: a.q, transcript: a.transcript, dur: a.dur })) } });
    el.innerHTML = `${header()}
    <div class="card"><h2>Ваши ответы</h2><p class="muted">Прослушайте запись и проверьте транскрипт — его можно исправить перед AI-оценкой (распознавание иногда ошибается).</p>
      ${answers.map((a, k) => `<div class="list-item" style="display:block">
        <div class="row between"><b>Part ${a.part}: ${esc(a.q)}</b><small class="muted">${fmtTime(a.dur)}</small></div>
        ${a.url ? `<audio controls src="${a.url}" style="width:100%;margin-top:6px"></audio>` : ''}
        <textarea data-k="${k}" style="width:100%;min-height:70px;margin-top:6px" placeholder="Транскрипт пуст — впишите ответ вручную">${esc(a.transcript)}</textarea>
        ${a.part === 2 && a.dur < 90 ? '<small class="tag warn">Монолог короче 1.5 минут — старайтесь говорить все 2 минуты</small>' : ''}
      </div>`).join('')}
    </div>
    <div class="card mt"><h3>🤖 AI-оценка</h3>
      ${hasKey() ? '<button class="btn primary" id="ai">Оценить ответы</button>' : '<p class="muted">Добавьте API-ключ в <a href="#/setup">Настройках</a>, чтобы получить балл по Fluency, Lexical Resource, Grammar и Pronunciation.</p>'}
      <div class="row mt"><label class="field">Или оцените себя сами<select id="selfBand"><option value="">—</option>${[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map(b => `<option>${b}</option>`).join('')}</select></label></div>
      <div id="aiStatus" class="mt"></div></div>
    <div id="aiResult"></div>
    <div class="row mt"><a class="btn" href="#/speaking">К Speaking</a>${steps.some(s => s.type === 'cue') && !steps.some(s => s.part === 3) ? `<a class="btn primary" href="#/speaking/part3/${steps.find(s => s.type === 'cue').card.id}">Продолжить: Part 3 →</a>` : ''}</div>`;
    el.querySelectorAll('textarea[data-k]').forEach(t => t.oninput = () => { answers[+t.dataset.k].transcript = t.value; att.details.answers[+t.dataset.k].transcript = t.value; save(); });
    $('#selfBand', el).onchange = e => { if (att.details.feedback) return; att.band = e.target.value ? +e.target.value : null; save(); toast('Оценка сохранена'); };
    const btn = $('#ai', el);
    if (btn) btn.onclick = async () => {
      const filled = answers.filter(a => a.transcript.trim());
      if (!filled.length) { toast('Транскрипт пуст — впишите ответ'); return; }
      btn.disabled = true;
      $('#aiStatus', el).innerHTML = '<span class="spinner"></span> Экзаменатор анализирует ответы…';
      try {
        const fb = await gradeSpeaking({
          part: partLabel,
          questions: filled.map((a, k) => `${k + 1}. (Part ${a.part}) ${a.q}`).join('\n'),
          transcript: filled.map((a, k) => `[Answer ${k + 1}, ${Math.round(a.dur)}s] ${a.transcript}`).join('\n\n'),
          durationSec: totalDur,
        });
        att.band = typeof fb.overall === 'number' ? fb.overall : parseFloat(fb.overall);
        att.details.feedback = fb; save();
        $('#aiStatus', el).innerHTML = '<span class="tag ok">Готово</span>';
        $('#aiResult', el).innerHTML = `<div class="mt">${renderFeedback(fb)}</div>`;
      } catch (e) { $('#aiStatus', el).innerHTML = `<span class="tag bad">${esc(e.message)}</span>`; btn.disabled = false; }
    };
  }

  step();
}

export function render(el, params) {
  kill.forEach(f => f()); kill = [];
  loadDictation();
  const [mode, arg] = params;
  if (!mode) { renderHub(el); return; }
  if (mode === 'part1') {
    const t = arg !== undefined && part1Topics[+arg] ? part1Topics[+arg] : pick(part1Topics);
    runSession(el, `Part 1 · ${t.topic}`, t.qs.map(q => ({ type: 'q', part: 1, text: q, topic: t.topic })), '1');
  } else if (mode === 'part2') {
    const c = part2Cards.find(x => x.id === arg) || pick(part2Cards);
    runSession(el, 'Part 2 · Cue card', [{ type: 'cue', card: c }], '2');
  } else if (mode === 'part3') {
    const c = part2Cards.find(x => x.id === arg) || pick(part2Cards);
    runSession(el, 'Part 3 · Discussion', c.part3.map(q => ({ type: 'q', part: 3, text: q })), '3');
  } else if (mode === 'mock') {
    const t = pick(part1Topics); const c = pick(part2Cards);
    runSession(el, 'Speaking Mock Test', [
      ...t.qs.map(q => ({ type: 'q', part: 1, text: q, topic: t.topic })),
      { type: 'cue', card: c },
      ...shuffle(c.part3).slice(0, 4).map(q => ({ type: 'q', part: 3, text: q })),
    ], '1–3 (full test)');
  } else renderHub(el);
  return () => { kill.forEach(f => f()); kill = []; };
}
