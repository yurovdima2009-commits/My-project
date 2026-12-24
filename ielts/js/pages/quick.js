// «Answers»: practise WHAT to say and write. Ideas first, then the learner's answer, a content check, a sample and a second try.
import { QUESTIONS, FRAMES, frameFor, ANGLES, RESCUE, IDEAS, PARAGRAPHS } from '../data/quick.js';
import { part2Cards } from '../data/speaking.js';
import { moreCards, modelAnswers } from '../data/course-speaking.js';
import { essayPrompts } from '../data/prompts.js';
import { state, save, logMinutes, today } from '../store.js';
import { esc, $, $$, fmtTime, speak, pick, shuffle, toast, wordCount } from '../util.js';
import { createRecorder, loadDictation } from './speaking.js';
import { checkContent, contentPrompt, hasKey } from '../ai.js';
import { icons } from '../icons.js';

const CARDS = [...part2Cards, ...moreCards].filter(c => modelAnswers[c.id]);
const ESSAYS = essayPrompts.filter(p => IDEAS[p.id]);

// ---------- progress: state.quick.hist = [{ k: drill, d: 'YYYY-MM-DD', v: checks passed, n: checks in total }] ----------
function store() {
  const q = state.quick && typeof state.quick === 'object' ? state.quick : (state.quick = {});
  if (!Array.isArray(q.hist)) q.hist = [];
  return q;
}
function record(k, checks, sec) {
  const q = store();
  q.hist.push({ k, d: today(), v: checks.filter(c => c.ok).length, n: checks.length });
  q.hist = q.hist.slice(-300);
  logMinutes(Math.min(sec, 900) / 60); // also saves
}
const runs = k => store().hist.filter(h => h.k === k && h.n);
const doneToday = k => runs(k).some(h => h.d === today());

const DRILLS = [
  { id: 'answer', skill: 'Speaking', title: 'Answer a question', desc: 'Part 1 and Part 3. Get three ideas, choose one, say your answer. See what was missing, compare with a sample and try again.' },
  { id: 'story', skill: 'Speaking', title: 'Tell a story', desc: 'Part 2. Turn the card into five short notes, then speak from your notes for one to two minutes.' },
  { id: 'develop', skill: 'Writing', title: 'Develop an idea', desc: 'Task 2. Take one idea and add a reason and an example. This is what fills a body paragraph.' },
  { id: 'paragraph', skill: 'Writing', title: 'Write one paragraph', desc: 'Task 2. Choose an idea, write 60–100 words, check the structure and compare with a sample.' },
  { id: 'outline', skill: 'Writing', title: 'Plan an essay', desc: 'Your opinion, two main ideas and useful phrases. Then open the essay with this plan already in it.' },
];
const DAILY = ['answer', 'develop', 'paragraph'];

// ---------- timers ----------
let kills = [];
function stopAll() { kills.forEach(f => f()); kills = []; window.speechSynthesis?.cancel(); }
function every(ms, fn) { const h = setInterval(fn, ms); kills.push(() => clearInterval(h)); }

// ---------- content check (rules, no network) ----------
const COMMON = new Set('about above after again also although always another answer because been before being better between both cannot could does doing down even every example from good have having here into itself just know like main make many matter mean more most much must never often only other over people person really same should since some something such take than that their them then there these they thing things think this those though through time under used usually very want well were what when where whether which while whose will with without would your yours'.split(' '));
const stems = t => new Set((t.toLowerCase().match(/[a-z]{4,}/g) || []).filter(w => !COMMON.has(w)).map(w => w.slice(0, 5)));
const RX = {
  reason: /\b(because|since|(main|biggest|another|one) (reason|problem)|that's (why|how)|that is why|due to|as it|so|thanks to|leads? to|means?|the problem is|if|helps? (me|us|you|people|them)|what matters)\b/i,
  example: /\b(for example|for instance|such as|especially|imagine|exception|recently|last|once|yesterday|at weekends?|on (mon|tues|wednes|thurs|fri|satur|sun)days?|when i|my (friend|friends|mum|mother|dad|father|parents|brother|sister|cousin|teacher|\w+ teacher|neighbour|house|school)|(some )?of (my|mine)|two|three|four|five|ten|half|\d+|(a|an) \w+ (who|that|which)|in (my|popular|big|many|narrow) (city|cities|country|town|family|school|streets)|parks|flats|same café|electricity|messages)\b/i,
  second: /\b(but|however|although|though|on the other hand|whereas|another|also|apart from|that said|besides|on top of that|in addition|on the negative side|what i don't like|the only|apart|instead|more than)\b/i,
  result: /\b(as a result|therefore|consequently|this means|which means|that means|this shows|for this reason|so that|thus|this would|this could)\b/i,
  feeling: /\b(felt|feel|feeling|proud|happy|excited|nervous|surprised|grateful|relaxed|sad|scared|afraid|love[ds]?|enjoy(ed)?|important to me|changed my|influenced|useful|matters?|special|favourite|mean(s|t)? (a lot|so much)|glad|fun|peaceful|calm|impress(ed|ion)|moved|made me|inspir\w+|best|proud of|hope|dream)\b/i,
  past: /\b(was|were|had|went|did|got|took|told|made|met|found|came|began|started|learned|learnt|decided|helped|bought|saw|used|\w{3,}ed)\b/i,
  order: /\b(first|at first|then|after that|later|in the end|finally|eventually|when|while|before|as soon as|now|every|usually|since|until)\b/i,
};
const SLIPS = [
  [/\bi am agree\b|\bi'm agree\b/i, 'I am agree → I agree'], [/\bdepends? (of|from)\b/i, 'depends of → depends on'], [/\bpeoples\b/i, 'peoples → people'],
  [/\b(informations|advices|knowledges|equipments|homeworks)\b/i, 'information, advice, knowledge, equipment, homework have no plural'], [/\bmore (better|easier|cheaper|faster)\b/i, 'more better → better'],
  [/\b(people|they|we|you) (is|was|has|does)\b/i, 'people is → people are'], [/\b(he|she) (don't|have|go|like|want)\b/i, 'he don\'t → he doesn\'t; he like → he likes'], [/\bdiscuss about\b/i, 'discuss about → discuss'],
  [/\bexplain me\b/i, 'explain me → explain to me'], [/\bi very like\b/i, 'I very like → I really like'], [/\bfor to\b/i, 'for to → to'], [/\bin internet\b|\bin the internet\b/i, 'in the internet → on the internet'],
];
// One word from the question itself is enough; otherwise two words from the ideas and the sample.
const onTopic = (text, ref, question = '') => { const a = [...stems(text)], b = stems(ref), q = stems(question); return a.some(x => q.has(x)) || a.filter(x => b.has(x)).length >= 2; };
const latin = t => !/[а-яё]/i.test(t);
const C = (ok, name, fix) => ({ ok: !!ok, name, fix });

function checkAnswer(t, item) {
  const n = wordCount(t), min = item.p === 1 ? 25 : 45;
  return [
    C(onTopic(t, [item.q, item.model, ...item.ideas].join(' '), item.q), 'Topic words', `Use words from the topic. The question was: “${item.q}”`),
    C(RX.reason.test(t), 'A reason', 'Say why: “…because…” or “The main reason is that…”'),
    C(RX.example.test(t), 'An example or a detail', 'Add one real moment: “Last week, for example, …” or “A friend of mine…”'),
    C(RX.second.test(t), 'A second thought', 'Add another side: “On the other hand, …” or “Another thing is that…”'),
    C(n >= min, `Length: ${n} words`, `Aim for at least ${min} words. A reason and an example will get you there.`),
  ];
}
function checkStory(t, card) {
  const n = wordCount(t);
  return [
    C(onTopic(t, [card.title, ...card.points, modelAnswers[card.id]].join(' ')), 'Topic words', 'Name the person, place or thing in your first sentence.'),
    C(RX.past.test(t), 'Past tense verbs', 'Talk about one moment in the past: “It was last summer when I…”'),
    C(RX.order.test(t), 'Words that show order', 'Lead the listener: “At first…, then…, in the end…”'),
    C(RX.feeling.test(t), 'A feeling or why it matters', 'Finish with a feeling: “I felt proud because…”'),
    C(n >= 130, `Length: ${n} words`, 'Aim for 130 words or more. Add what you saw, heard or said.'),
  ];
}
function checkParagraph(t, p) {
  const n = wordCount(t);
  return [
    C(onTopic(t, [p.prompt, ...IDEAS[p.id].flat()].join(' ')), 'Topic words', 'Use key words from the question in your first sentence.'),
    C(RX.reason.test(t) || /\bif\b/i.test(t), 'A reason', 'Add a reason: “This is because…”'),
    C(RX.example.test(t), 'An example', 'Add: “For example, a student who…”'),
    C(RX.result.test(t), 'A result', 'Finish with: “As a result, …” or “This means that…”'),
    C(n >= 60 && n <= 130, `Length: ${n} words`, n > 130 ? 'More than 130 words is too long. Keep one idea only.' : 'Aim for 60–100 words.'),
  ];
}

// ---------- shared HTML ----------
const crumbs = t => `<div class="crumbs"><a href="#/quick">Answers</a><span>/</span><span>${esc(t)}</span></div>`;
const wrap = (title, inner) => `<div class="lesson">${crumbs(title)}<div class="sheet">${inner}</div></div>`;
const stepsHTML = f => `<ol class="q-steps">${f.steps.map(([n, en]) => `<li><b>${esc(n)}</b><span class="en">${esc(en)}</span></li>`).join('')}</ol>`;
const ideasHTML = list => list.map(([role, idea, dev]) => `<div class="q-idea"><span class="tag">${esc(role)}</span><div><b class="en">${esc(idea)}</b><div class="en muted">${esc(dev)}</div></div></div>`).join('');
const promptHTML = p => `<div class="example"><span class="ex-title">${esc(p.kind)} · ${esc(p.topic)}</span>${p.prompt.split('\n\n').slice(0, 2).map(esc).join('<br><b>')}</b></div>`;
const checksHTML = (checks, text) => {
  const slips = SLIPS.filter(([re]) => re.test(text)).map(([, m]) => m);
  return `${checks.map(c => `<div class="pen-line ${c.ok ? 'good' : 'mid'}"><span class="pen-mark">${c.ok ? '✓' : '?'}</span><div><b>${esc(c.name)}</b>${c.ok || /^Length/.test(c.name) ? '' : ' <span class="muted">not found</span>'}${c.ok ? '' : `<div class="en">${esc(c.fix)}</div>`}</div></div>`).join('')}
    ${slips.map(m => `<div class="pen-line mid"><span class="pen-mark">!</span><div><b>Check this grammar</b><div class="en">${esc(m)}</div></div></div>`).join('')}`;
};

// Claude reads the meaning. With a key it answers here, without a key the request can be copied into a chat.
function wireAI(box, get) {
  box.innerHTML = `<h3>Does it make sense?</h3><p class="muted">The check above looks for topic words, reasons and examples. It can miss things, and it cannot understand your meaning. Claude can: it will say if you answered the question and what to improve.</p>
    <div class="row">${hasKey() ? '<button class="btn" data-ask>Ask Claude</button>' : '<button class="btn" data-copy>Copy request for Claude</button><a class="btn ghost" href="#/setup">Add an API key</a>'}</div><div data-out class="mt"></div>`;
  const out = $('[data-out]', box);
  const ask = $('[data-ask]', box), copy = $('[data-copy]', box);
  if (ask) ask.onclick = async () => {
    const p = get(); if (!p.text.trim()) { toast('Write or say your answer first'); return; }
    ask.disabled = true; out.innerHTML = '<span class="spinner"></span> Claude is reading your answer…';
    try {
      const r = await checkContent(p);
      const arr = x => Array.isArray(x) ? x : [];
      out.innerHTML = `<div class="callout ${r.on_topic ? '' : 'red'}"><b>${r.on_topic ? 'You answered the question.' : 'You did not really answer the question.'}</b> ${esc(r.summary)}</div>
        ${arr(r.add).length ? `<h4>What to add</h4><ul>${arr(r.add).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${arr(r.corrections).length ? `<h4>Corrections</h4><ul class="diff">${arr(r.corrections).map(c => `<li><del>${esc(c.original)}</del> → <ins>${esc(c.corrected)}</ins> <span class="muted">${esc(c.why)}</span></li>`).join('')}</ul>` : ''}
        ${r.better ? `<h4>Your ideas in better English</h4><div class="example">${esc(r.better)}</div>` : ''}`;
    } catch (e) { out.innerHTML = `<div class="callout warn">${esc(e.message)}</div>`; }
    ask.disabled = false;
  };
  if (copy) copy.onclick = async () => {
    const p = get(); if (!p.text.trim()) { toast('Write or say your answer first'); return; }
    const t = `You are a friendly IELTS teacher. Check WHAT I say, not only my grammar.\n\n${contentPrompt(p)}\nPlease tell me in simple English:\n1. Did I answer the question? Is my idea clear?\n2. What should I add or change?\n3. My most important mistakes, with corrections.\n4. A better version (band 7-8) that keeps my ideas.`;
    try { await navigator.clipboard.writeText(t); out.innerHTML = '<div class="callout">Copied. Open claude.ai, paste it and send.</div>'; }
    catch { out.innerHTML = `<p>Copy this text and paste it into claude.ai:</p><textarea readonly style="width:100%;min-height:140px">${esc(t)}</textarea>`; }
  };
}

// ---------- home, ideas bank, method ----------
const TABS = [['', 'Practice'], ['bank', 'Idea bank'], ['method', 'How it works']];
function shell(el, tab, body) {
  el.innerHTML = `<div class="page-head"><div><h1>Answers</h1><p>Learn what to say and what to write when your mind goes blank.</p></div></div>
  <div class="tabs">${TABS.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? 'active' : ''}">${t}</button>`).join('')}</div>${body}`;
  $$('[data-tab]', el).forEach(b => b.onclick = () => { location.hash = '#/quick' + (b.dataset.tab ? '/' + b.dataset.tab : ''); });
}
function renderHome(el) {
  const next = DAILY.find(k => !doneToday(k));
  const title = k => DRILLS.find(d => d.id === k).title;
  shell(el, '', `<div class="sheet"><div class="row between"><div><span class="kicker">Every day · about 15 minutes</span><h2>Today</h2></div>
      ${next ? `<a class="btn primary" href="#/quick/${next}">${next === DAILY[0] ? 'Start' : 'Continue'} ${icons.arrow}</a>` : '<span class="stamp-word ok">Done</span>'}</div>
    ${DAILY.map(k => `<div class="plan-item ${doneToday(k) ? 'done' : ''}"><span class="box">${doneToday(k) ? icons.check : ''}</span><span>${title(k)}</span><a class="btn sm" href="#/quick/${k}">${doneToday(k) ? 'Again' : 'Open'}</a></div>`).join('')}</div>
  <div class="grid grid-3 mt">${DRILLS.map(d => {
    const r = runs(d.id), last = r[r.length - 1];
    return `<a class="sheet test-card" href="#/quick/${d.id}" style="color:inherit;text-decoration:none"><div class="row"><span class="tag ${d.skill === 'Speaking' ? 'red' : 'ink'}">${d.skill}</span></div>
      <h3>${d.title}</h3><p class="muted" style="margin:0">${d.desc}</p>${last ? `<small>Last time: <b>${last.v} of ${last.n}</b> checks passed</small>` : ''}
      <div class="row"><span class="btn sm">${last ? 'Again' : 'Start'} ${icons.arrow}</span></div></a>`;
  }).join('')}</div>`);
}
function renderBank(el) {
  shell(el, 'bank', `<div class="sheet"><h2>Seven questions that give you an idea</h2><p class="muted">No ideas? Go down the list and ask yourself each question. Tap an English sentence to hear it.</p>
    ${ANGLES.map(a => `<div class="q-angle"><div><b>${a.name}</b><small class="muted">${a.ask}</small></div><span class="en q-say" data-say="${esc(a.en)}">${esc(a.en)}</span></div>`).join('')}</div>
  <div class="grid grid-2 mt">
    <div class="sheet"><h3>How to start an answer</h3><p class="muted">Find the type of question and use its three steps.</p>${FRAMES.map(f => `<details><summary>${f.name}</summary>${stepsHTML(f)}</details>`).join('')}</div>
    <div class="sheet"><h3>When you are stuck</h3><p class="muted">Learn these by heart.</p>${RESCUE.map(([w, en]) => `<div class="q-rescue"><small class="muted">${w}</small><span class="en q-say" data-say="${esc(en)}">${esc(en)}</span></div>`).join('')}</div>
  </div>
  <div class="sheet mt"><h3>Speaking: ideas for ${QUESTIONS.length} questions</h3>${QUESTIONS.map((x, i) => `<details><summary><span>${esc(x.q)}</span></summary><ul class="en">${x.ideas.map(s => `<li>${esc(s)}</li>`).join('')}</ul><a class="btn sm" href="#/quick/answer/${i}">Answer it ${icons.arrow}</a></details>`).join('')}</div>
  <div class="sheet mt"><h3>Writing: ideas for ${ESSAYS.length} essays</h3>${ESSAYS.map(p => `<details><summary><span>${esc(p.prompt.split('\n')[0])}</span></summary>${ideasHTML(IDEAS[p.id])}<a class="btn sm" href="#/quick/outline/${p.id}">Plan this essay ${icons.arrow}</a></details>`).join('')}</div>`);
  $$('[data-say]', el).forEach(t => t.onclick = () => { window.speechSynthesis?.cancel(); speak(t.dataset.say); });
}
function renderMethod(el) {
  shell(el, 'method', `<div class="lesson"><article class="sheet"><h2>A quick answer is not enough</h2>
    <p>The examiner wants an answer that is easy to follow and has some detail. You do not need a clever opinion. You need a simple idea with support.</p>
    <h2>Answer, reason, example</h2>
    <div class="compare"><div class="bad"><span class="lbl">Weak</span>Yes, I like cooking. It is good and interesting. I like it very much.</div><div class="good"><span class="lbl">Strong</span>Yes, I do, because it helps me relax. Last Sunday, for example, I made soup with my mum, and we talked for two hours.</div></div>
    <p>Both speakers have the same idea. The second one adds a reason and one real moment.</p>
    <h2>How to practise</h2>
    <ol><li>Choose the first idea you can support, not the best one.</li><li>Say it out loud and look at what was missing.</li><li>Read the sample. Take one phrase from it.</li><li><b>Answer the same question again.</b> This second try is the most useful part.</li></ol>
    <h2>You may invent details</h2><p>Nobody checks if your friend or your trip is real. An invented example is better than no example.</p>
    <a class="btn primary mt" href="#/quick/answer">Answer a question ${icons.arrow}</a></article></div>`);
}

// ---------- recording step shared by both speaking drills ----------
const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition || window.claude?.use);
function recordStep(el, { target, limit, onDone }) {
  const box = $('#rec', el);
  box.innerHTML = `<div class="row"><button class="btn primary" id="go">${icons.mic} Start speaking</button><button class="btn ghost" id="type">Type my answer</button></div>
    <p class="muted mt">${canListen() ? 'Speak clearly. Your words will appear here, and you can correct them later.' : 'This browser cannot turn speech into text. Speak, listen to your recording, then type what you said.'}</p>`;
  $('#type', box).onclick = () => { stopAll(); onDone({ text: '', url: null, dur: 0 }); };
  $('#go', box).onclick = () => {
    stopAll();
    let live = '', busy = false;
    const rec = createRecorder(t => {
      if (t.startsWith('[')) t = ''; else live = t; // bracketed text is a service message, not speech
      const l = $('#live', box); if (l) l.textContent = t || '…';
    });
    kills.push(() => rec.kill());
    rec.start(); // must run inside the click
    const t0 = Date.now();
    box.innerHTML = `<div class="row"><span class="rec-dot"></span><b class="timer" id="tm">00:00</b><span class="muted">${target}</span></div><div class="live-transcript mt" id="live">…</div><button class="btn primary q-main mt" id="end">${icons.stop} Finish</button>`;
    const end = async () => {
      if (busy) return; busy = true;
      const r = await rec.stop();
      if (!box.isConnected) return;
      stopAll();
      onDone({ text: (live.trim().length > r.transcript.length ? live : r.transcript).trim(), url: r.url, dur: r.dur });
    };
    $('#end', box).onclick = end;
    every(250, () => { const s = (Date.now() - t0) / 1000; const tm = $('#tm', box); if (tm) tm.textContent = fmtTime(Math.floor(s)); if (s >= limit) end(); });
  };
}

// Feedback screen shared by both speaking drills.
function speakingReview(el, o) {
  const { title, drill, heading, model, r, check, kind, task, prev, again, next } = o;
  let checks = check(r.text), saved = false;
  const t0 = Date.now();
  el.innerHTML = wrap(title, `<p class="q-big en">${esc(heading)}</p>
    ${r.url ? `<audio controls src="${r.url}" style="width:100%"></audio>` : ''}
    <label class="field mt">Your answer. Correct the text if the app heard you wrong.<textarea id="ta" style="min-height:120px" spellcheck="false" placeholder="Type what you said…">${esc(r.text)}</textarea></label>
    <div id="fb" class="mt"></div><div id="ai" class="mt"></div>
    <details class="mt"><summary>Show a sample answer</summary><div class="example">${esc(model)}</div><button class="btn sm" id="say">${icons.speaker} Listen</button></details>
    <div class="row mt"><button class="btn primary" id="again">Try again and improve it</button><button class="btn" id="next">${icons.shuffle} Next</button></div>`);
  const ta = $('#ta', el);
  const draw = () => {
    checks = check(ta.value);
    const ok = checks.filter(c => c.ok).length;
    $('#fb', el).innerHTML = ta.value.trim() ? `<h3>${ok} of ${checks.length}${prev != null ? ` <small class="muted">last try: ${prev}</small>` : ''}</h3>${checksHTML(checks, ta.value)}` : '<div class="callout warn">There is no text to check yet. Type what you said.</div>';
  };
  // One attempt is saved once, with its final corrected text.
  const commit = () => { if (!saved && ta.value.trim()) { saved = true; record(drill, checks, r.dur + (Date.now() - t0) / 1000); } };
  ta.oninput = draw; draw();
  wireAI($('#ai', el), () => ({ kind, task, text: ta.value }));
  $('#say', el).onclick = () => { window.speechSynthesis?.cancel(); speak(model); };
  $('#again', el).onclick = () => { commit(); stopAll(); again(ta.value.trim() ? checks : null); };
  $('#next', el).onclick = () => { commit(); stopAll(); next(); };
  kills.push(commit);
}
const missingHTML = prev => {
  const m = (prev || []).filter(c => !c.ok);
  return m.length ? `<div class="callout"><b>Add this time</b><ul style="margin:6px 0 0">${m.map(c => `<li class="en">${esc(c.fix)}</li>`).join('')}</ul></div>` : '';
};

// ---------- Speaking: answer a question ----------
let lastQ = -1, part = 0;
function renderAnswer(el, arg, prev) {
  stopAll();
  const pool = QUESTIONS.map((x, i) => i).filter(i => i !== lastQ && (!part || QUESTIONS[i].p === part));
  const idx = QUESTIONS[+arg] && arg != null ? +arg : pick(pool);
  lastQ = idx;
  const it = QUESTIONS[idx], f = frameFor(it.q);
  el.innerHTML = wrap('Answer a question', `<div class="filters mb">${[[0, 'All'], [1, 'Part 1'], [3, 'Part 3']].map(([v, t]) => `<button class="chip ${part === v ? 'on' : ''}" data-p="${v}">${t}</button>`).join('')}</div>
    <span class="kicker">Speaking Part ${it.p}</span><p class="q-big en">${esc(it.q)}</p>
    <button class="btn sm ghost" id="hear">${icons.speaker} Listen to the question</button>
    ${missingHTML(prev)}
    <h3 class="mt">1. Choose an idea</h3><div class="stack">${it.ideas.map((s, i) => `<button class="drill-opt en" data-i="${i}">${esc(s)}</button>`).join('')}<button class="drill-opt" data-i="own">I have my own idea</button></div>
    <h3 class="mt">2. Follow three steps</h3>${stepsHTML(f)}
    <h3 class="mt">3. Say it</h3><div id="rec"></div>`);
  $$('[data-p]', el).forEach(b => b.onclick = () => { part = +b.dataset.p; renderAnswer(el); });
  $$('[data-i]', el).forEach(b => b.onclick = () => $$('[data-i]', el).forEach(x => x.classList.toggle('right', x === b)));
  $('#hear', el).onclick = () => { window.speechSynthesis?.cancel(); speak(it.q); };
  recordStep(el, {
    target: it.p === 1 ? 'Aim for 15–30 seconds' : 'Aim for 30–60 seconds', limit: 120,
    onDone: r => speakingReview(el, {
      title: 'Answer a question', drill: 'answer', heading: it.q, model: it.model, r, check: t => checkAnswer(t, it), kind: `IELTS Speaking Part ${it.p}`, task: it.q,
      prev: prev ? prev.filter(c => c.ok).length : null, again: ch => renderAnswer(el, idx, ch), next: () => renderAnswer(el),
    }),
  });
}

// ---------- Speaking: tell a story ----------
let lastCard = null;
function renderStory(el, id, prev, notes = {}) {
  stopAll();
  const c = CARDS.find(x => x.id === id) || pick(CARDS.filter(x => x.id !== lastCard));
  lastCard = c.id;
  const slots = [...c.points.map(p => p.replace(/^and /, '')), 'one small detail: what you saw, heard or said'];
  el.innerHTML = wrap('Tell a story', `<div class="cue"><span class="kicker">Speaking Part 2</span><h2 class="en">${esc(c.title)}</h2></div>
    ${missingHTML(prev)}
    <h3 class="mt" style="margin-top:28px">1. Make short notes</h3><p class="muted">Two to five words in each box. Choose one real moment, not your whole life. In the exam you have one minute.</p>
    ${slots.map((s, i) => `<label class="field mb"><span>${esc(s[0].toUpperCase() + s.slice(1))}</span><input type="text" data-n="${i}" value="${esc(notes[i] || '')}" autocomplete="off"></label>`).join('')}
    <h3 class="mt">2. Speak from your notes</h3><div id="rec"></div>`);
  $$('[data-n]', el).forEach(x => x.oninput = () => { notes[x.dataset.n] = x.value; });
  recordStep(el, {
    target: 'Aim for 1–2 minutes', limit: 150,
    onDone: r => speakingReview(el, {
      title: 'Tell a story', drill: 'story', heading: c.title, model: modelAnswers[c.id], r, check: t => checkStory(t, c), kind: 'IELTS Speaking Part 2', task: `${c.title}\nYou should say: ${c.points.join('; ')}`,
      prev: prev ? prev.filter(x => x.ok).length : null, again: ch => renderStory(el, c.id, ch, notes), next: () => renderStory(el),
    }),
  });
}

// ---------- Writing helpers ----------
let lastEssay = null;
function nextEssay(list = ESSAYS) { const p = pick(list.filter(x => x.id !== lastEssay)); lastEssay = p.id; return p; }
const english = t => { if (latin(t)) return true; toast('Please write in English'); return false; };

// ---------- Writing: develop an idea ----------
function renderDevelop(el) {
  stopAll();
  const p = nextEssay(), t0 = Date.now();
  const [role, idea, dev] = pick(IDEAS[p.id]);
  const F = [['why', 'Why? Explain the idea.', 'This is because…', 4], ['ex', 'Give an example. Who? Where? What happens?', 'For example, a student who…', 5], ['res', 'So what? What is the result?', 'As a result, …', 4]];
  el.innerHTML = wrap('Develop an idea', `${promptHTML(p)}<div class="q-chain"><small>${esc(role)}</small><b class="en">${esc(idea)}</b></div>
    ${F.map(([k, q, ph]) => `<label class="field mb">${q}<textarea data-f="${k}" style="min-height:64px" placeholder="${ph}"></textarea></label>`).join('')}
    <div class="row"><button class="btn primary" id="chk">Check</button><button class="btn ghost" id="help">I have no ideas</button></div><div id="hints"></div><div id="out"></div>`);
  const angles = shuffle(ANGLES);
  $('#help', el).onclick = e => { const a = angles.pop(); if (a) $('#hints', el).insertAdjacentHTML('beforeend', `<div class="q-hint"><b>${a.name}.</b> ${a.ask}</div>`); if (!angles.length) e.currentTarget.disabled = true; };
  let saved = false;
  $('#chk', el).onclick = () => {
    const v = Object.fromEntries($$('[data-f]', el).map(t => [t.dataset.f, t.value.trim()]));
    const all = Object.values(v).join(' ');
    if (!all.trim()) { toast('Write something first'); return; }
    if (!english(all)) return;
    const ref = [p.prompt, ...IDEAS[p.id].flat()].join(' ');
    const checks = [
      C(wordCount(v.why) >= 4, 'A reason', 'Explain why the idea is true. One full sentence is enough.'),
      C(wordCount(v.ex) >= 6 && v.ex !== v.why, 'An example', 'Name a person, a place or a situation: “For example, a family with three children…”'),
      C(wordCount(v.res) >= 4 && v.res !== v.ex, 'A result', 'Say what changes in the end: “As a result, people…”'),
      C(onTopic(all, ref), 'Topic words', 'Use at least two key words from the question or the idea.'),
    ];
    if (!saved) { saved = true; record('develop', checks, (Date.now() - t0) / 1000); }
    $('#out', el).innerHTML = `<h3 class="mt">${checks.filter(c => c.ok).length} of ${checks.length}</h3>${checksHTML(checks, all)}
      <h3 class="mt">Your three sentences together</h3><div class="example">${esc([idea + '.', v.why, v.ex, v.res].filter(Boolean).map(s => /[.!?]$/.test(s) ? s : s + '.').join(' '))}</div>
      <h3>One way to continue</h3><div class="example">${esc(idea)}. ${esc(dev)}</div><div id="ai"></div>
      <div class="row mt"><button class="btn primary" id="next">${icons.shuffle} Next idea</button><a class="btn" href="#/quick/paragraph">Write a paragraph ${icons.arrow}</a></div>`;
    wireAI($('#ai', el), () => ({ kind: 'IELTS Writing Task 2, developing one idea', task: `${p.prompt}\n\nIdea to develop: ${idea}`, text: $$('[data-f]', el).map(t => t.value).join('\n') }));
    $('#next', el).onclick = () => { renderDevelop(el); window.scrollTo(0, 0); };
    $('#out', el).scrollIntoView({ behavior: 'smooth' });
  };
}

// ---------- Writing: one paragraph ----------
function renderParagraph(el) {
  stopAll();
  const p = nextEssay(ESSAYS.filter(x => PARAGRAPHS[x.id])), t0 = Date.now();
  const [k, sample] = PARAGRAPHS[p.id];
  el.innerHTML = wrap('Write one paragraph', `${promptHTML(p)}<h3>1. Choose an idea</h3><div class="stack">${IDEAS[p.id].map(([role, idea], i) => `<button class="drill-opt" data-i="${i}"><span class="tag">${role}</span> <span class="en">${esc(idea)}</span></button>`).join('')}</div>
    <h3 class="mt">2. Write 60–100 words</h3>${stepsHTML({ steps: [['Point', 'One clear advantage is that…'], ['Reason', 'This is because…'], ['Example', 'For example, a person who…'], ['Result', 'As a result, …']] })}
    <textarea class="editor" id="ta" style="min-height:230px" spellcheck="false" aria-label="Your paragraph" placeholder="Start with your point…"></textarea><p class="muted"><b id="wc">0</b> words</p>
    <button class="btn primary" id="chk">Check</button><div id="out"></div>`);
  $$('[data-i]', el).forEach(b => b.onclick = () => $$('[data-i]', el).forEach(x => x.classList.toggle('right', x === b)));
  const ta = $('#ta', el);
  ta.oninput = () => { $('#wc', el).textContent = wordCount(ta.value); };
  let saved = false, prev = null;
  $('#chk', el).onclick = () => {
    if (wordCount(ta.value) < 10) { toast('Write a little more first'); return; }
    if (!english(ta.value)) return;
    const checks = checkParagraph(ta.value, p), ok = checks.filter(c => c.ok).length;
    if (!saved) { saved = true; record('paragraph', checks, (Date.now() - t0) / 1000); }
    $('#out', el).innerHTML = `<h3 class="mt">${ok} of ${checks.length}${prev != null ? ` <small class="muted">last check: ${prev}</small>` : ''}</h3>${checksHTML(checks, ta.value)}
      <p class="muted mt">Change your text above and press Check again.</p><div id="ai"></div>
      <details class="mt"><summary>Show a sample paragraph</summary><p class="muted">Idea: ${esc(IDEAS[p.id][k][1])}</p><div class="example">${esc(sample)}</div></details>
      <div class="row mt"><button class="btn" id="next">${icons.shuffle} New topic</button><a class="btn ghost" href="#/quick/outline/${p.id}">Plan the whole essay ${icons.arrow}</a></div>`;
    prev = ok;
    wireAI($('#ai', el), () => ({ kind: 'IELTS Writing Task 2, one body paragraph', task: p.prompt, text: ta.value }));
    $('#next', el).onclick = () => { renderParagraph(el); window.scrollTo(0, 0); };
    $('#out', el).scrollIntoView({ behavior: 'smooth' });
  };
}

// ---------- Writing: plan an essay ----------
// Field names match the planner on the Writing task page, so the plan is already there when the essay opens.
function renderOutline(el, id) {
  stopAll();
  const p = ESSAYS.find(x => x.id === id) || nextEssay(), t0 = Date.now();
  lastEssay = p.id;
  const val = { ...(state.drafts[p.id]?.plan || {}) };
  const F = [['pos', 'Your answer to the question, in one sentence', 'I partly agree, because…'], ['i1', 'Paragraph 1: idea, reason, example', 'cleaner air, because fewer cars; for example, …'], ['i2', 'Paragraph 2: a different idea, reason, example', 'shops lose customers, because…; for example, …'], ['ph', 'Three phrases you will use', 'as a result, a serious issue, …']];
  el.innerHTML = wrap('Plan an essay', `<div class="row between"><span class="kicker" style="margin:0">Aim for 5 minutes</span><span class="timer" id="tm">00:00</span></div>${promptHTML(p)}
    <details class="mb"><summary>I need ideas</summary>${ideasHTML(IDEAS[p.id])}</details>
    ${F.map(([k, l, ph]) => `<label class="field mb">${l}<textarea data-k="${k}" style="min-height:70px" placeholder="${ph}">${esc(val[k] || '')}</textarea></label>`).join('')}
    <button class="btn primary" id="chk">Check my plan</button><div id="out"></div>`);
  every(500, () => { const tm = $('#tm', el); if (tm) tm.textContent = fmtTime(Math.floor((Date.now() - t0) / 1000)); });
  const persist = () => { const d = state.drafts[p.id] || (state.drafts[p.id] = { text: '' }); d.plan = { ...(d.plan || {}), ...val }; d.updated = Date.now(); save(); };
  $$('[data-k]', el).forEach(t => t.oninput = () => { val[t.dataset.k] = t.value; persist(); });
  let saved = false;
  $('#chk', el).onclick = () => {
    const g = k => (val[k] || '').trim(), all = F.map(([k]) => g(k)).join(' ');
    if (!all.trim()) { toast('Write something first'); return; }
    if (!english(all)) return;
    const support = t => wordCount(t) >= 6 && (RX.reason.test(t) || RX.example.test(t));
    const checks = [
      C(wordCount(g('pos')) >= 5, 'Your opinion', 'Write a full sentence that answers the question.'),
      C(support(g('i1')), 'Support for idea 1', 'Add “because…” or “for example…” to the first idea.'),
      C(support(g('i2')) && g('i1') !== g('i2'), 'Support for idea 2', 'Add “because…” or “for example…” to the second idea.'),
      C(wordCount(g('ph')) >= 4, 'Useful phrases', 'Write three phrases, for example “as a result”.'),
    ];
    if (!saved) { saved = true; record('outline', checks, (Date.now() - t0) / 1000); }
    $('#out', el).innerHTML = `<h3 class="mt">${checks.filter(c => c.ok).length} of ${checks.length}</h3>${checksHTML(checks, all)}<div id="ai" class="mt"></div>
      <div class="row mt"><a class="btn primary" href="#/writing/t/${p.id}">${icons.writing} Write this essay</a><button class="btn" id="next">${icons.shuffle} Another topic</button></div>`;
    wireAI($('#ai', el), () => ({ kind: 'IELTS Writing Task 2, essay plan (notes, not full text)', task: p.prompt, text: F.map(([k, l]) => `${l}: ${g(k)}`).join('\n') }));
    $('#next', el).onclick = () => { if (id) location.hash = '#/quick/outline'; else renderOutline(el); window.scrollTo(0, 0); };
    $('#out', el).scrollIntoView({ behavior: 'smooth' });
  };
}

export function render(el, params) {
  stopAll();
  loadDictation();
  const [mode, arg] = params;
  const pages = { bank: renderBank, method: renderMethod, answer: e => renderAnswer(e, arg), story: e => renderStory(e, arg), develop: renderDevelop, paragraph: renderParagraph, outline: e => renderOutline(e, arg) };
  (Object.hasOwn(pages, mode ?? '') ? pages[mode] : renderHome)(el);
  return stopAll;
}
