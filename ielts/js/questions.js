// Shared question rendering / grading for Reading & Listening.
// Group types: tfng, ynng, mcq, gap, match
import { esc, $$ } from './util.js';

const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'];
const YNNG = ['YES', 'NO', 'NOT GIVEN'];

export function countQuestions(groups) {
  return groups.reduce((n, g) => n + g.items.length, 0);
}

// Assign question numbers starting from `start`
export function numberGroups(groups, start = 1) {
  let n = start;
  return groups.map(g => ({ ...g, items: g.items.map(it => ({ ...it, num: n++ })) }));
}

export function renderGroups(groups) {
  return groups.map(g => {
    const first = g.items[0].num, last = g.items[g.items.length - 1].num;
    let head = `<div class="instr"><b>Questions ${first}${last !== first ? '–' + last : ''}</b><br>${esc(g.instructions || defaultInstr(g))}</div>`;
    if (g.title) head += `<h4>${esc(g.title)}</h4>`;
    if (g.type === 'match' && g.options) {
      head += `<div class="match-list">${g.options.map(o => `<div><b>${esc(o.key)}</b>&nbsp; ${esc(o.text)}</div>`).join('')}</div>`;
    }
    return `<div class="qgroup">${head}${g.items.map(it => renderItem(g, it)).join('')}</div>`;
  }).join('');
}

function defaultInstr(g) {
  switch (g.type) {
    case 'tfng': return 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE or NOT GIVEN.';
    case 'ynng': return "Do the following statements agree with the claims of the writer? Choose YES, NO or NOT GIVEN.";
    case 'mcq': return 'Choose the correct letter, A, B, C or D.';
    case 'gap': return `Complete the notes. Write ${g.limit || 'NO MORE THAN TWO WORDS'} for each answer.`;
    case 'match': return 'Choose the correct option from the list.';
    default: return '';
  }
}

function renderItem(g, it) {
  const name = `q${it.num}`;
  const num = `<span class="qnum">${it.num}</span>`;
  if (g.type === 'tfng' || g.type === 'ynng') {
    const opts = g.type === 'tfng' ? TFNG : YNNG;
    return `<div class="q" id="${name}" data-num="${it.num}">${num}${esc(it.text)}
      <div class="opts inline">${opts.map(o => `<label><input type="radio" name="${name}" value="${o}"> ${o}</label>`).join('')}</div></div>`;
  }
  if (g.type === 'mcq') {
    return `<div class="q" id="${name}" data-num="${it.num}">${num}${esc(it.text)}
      <div class="opts">${it.options.map((o, i) => {
        const L = 'ABCDEFG'[i];
        return `<label><input type="radio" name="${name}" value="${L}"> <span><b>${L}</b>&nbsp; ${esc(o)}</span></label>`;
      }).join('')}</div></div>`;
  }
  if (g.type === 'gap') {
    const parts = esc(it.text).split('___');
    const input = `<input class="gap" type="text" name="${name}" autocomplete="off" spellcheck="false" placeholder="${it.num}">`;
    return `<div class="q" id="${name}" data-num="${it.num}">${num}${parts[0]}${input}${parts[1] || ''}</div>`;
  }
  if (g.type === 'match') {
    return `<div class="q" id="${name}" data-num="${it.num}">${num}${esc(it.text)}
      <div class="opts"><select name="${name}"><option value="">—</option>${g.options.map(o => `<option value="${esc(o.key)}">${esc(o.key)}${o.short ? ' — ' + esc(o.short) : ''}</option>`).join('')}</select></div></div>`;
  }
  return '';
}

export function collectAnswers(root) {
  const ans = {};
  $$('input[type=radio]:checked', root).forEach(i => { ans[i.name] = i.value; });
  $$('input.gap, select', root).forEach(i => { if (i.name && i.value.trim()) ans[i.name] = i.value.trim(); });
  return ans;
}

export function restoreAnswers(root, ans) {
  Object.entries(ans || {}).forEach(([k, v]) => {
    const radio = root.querySelector(`input[type=radio][name="${k}"][value="${CSS.escape(v)}"]`);
    if (radio) { radio.checked = true; return; }
    const el = root.querySelector(`[name="${k}"]`);
    if (el) el.value = v;
  });
}

const norm = s => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[.,;:!?"]/g, '').replace(/\s+/g, ' ').replace(/^(the|a|an) /, '').trim();

export function isCorrect(g, it, user) {
  if (!user) return false;
  const accepted = Array.isArray(it.answer) ? it.answer : [it.answer];
  if (g.type === 'gap') return accepted.some(a => norm(a) === norm(user));
  return accepted.some(a => String(a).toUpperCase() === String(user).toUpperCase());
}

export function grade(groups, answers) {
  const results = [];
  groups.forEach(g => g.items.forEach(it => {
    const user = answers[`q${it.num}`] || '';
    results.push({ num: it.num, user, correct: Array.isArray(it.answer) ? it.answer[0] : it.answer, ok: isCorrect(g, it, user), explanation: it.explain || '' });
  }));
  return results;
}

// Lock inputs and show feedback inline
export function showFeedback(root, results) {
  results.forEach(r => {
    const q = root.querySelector(`#q${r.num}`);
    if (!q) return;
    q.classList.add(r.ok ? 'ok' : 'bad');
    q.querySelectorAll('input, select').forEach(i => i.disabled = true);
    const fb = document.createElement('div');
    fb.className = 'fb';
    fb.innerHTML = (r.ok ? `<b class="ok">✓ Верно</b>` : `<b class="bad">✗ ${r.user ? 'Ваш ответ: ' + esc(r.user) : 'Нет ответа'}</b> · Правильно: <b>${esc(r.correct)}</b>`) +
      (r.explanation ? `<div class="muted" style="margin-top:4px">${esc(r.explanation)}</div>` : '');
    q.appendChild(fb);
  });
}

export function renderQNav(groups, results) {
  const map = {}; (results || []).forEach(r => map[r.num] = r.ok ? 'ok' : 'bad');
  return `<div class="qnav">${groups.flatMap(g => g.items).map(it => `<a href="#" data-goto="q${it.num}" class="${map[it.num] || ''}">${it.num}</a>`).join('')}</div>`;
}

export function wireQNav(root) {
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-goto]');
    if (!a) return;
    e.preventDefault();
    root.querySelector('#' + a.dataset.goto)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const update = () => {
    const ans = collectAnswers(root);
    $$('.qnav a', root).forEach(a => { if (!a.classList.contains('ok') && !a.classList.contains('bad')) a.classList.toggle('done', !!ans[a.dataset.goto]); });
  };
  root.addEventListener('input', update);
  root.addEventListener('change', update);
}
