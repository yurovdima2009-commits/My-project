// Drill engine. A drill: { id, title, desc, type, items?: [], gen?: () => item, count, infinite }
// Item formats by type:
//  mcq   { q, o: [..], a: index, why, ctx? }          — choose one
//  error { s: 'text with |wrong part| inside', fix, why } — click the wrong segment
//  order { title, lines: [...in correct order], why }   — put sentences in order
//  gap   { s: 'text with ___', a: ['accepted', ...], hint, why } — type the answer
//  say   { say: 'text to speak', a: [...], label, why }  — listen and type (dictation)
import { state, save, logMinutes } from './store.js';
import { esc, $, $$, shuffle, speak, englishVoices } from './util.js';
import { md } from './course.js';
import { icons } from './icons.js';

const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim();

export function runDrill(el, drill, backHref) {
  const n = drill.count || 10;
  const pool = drill.gen ? Array.from({ length: n }, () => drill.gen()) : shuffle(drill.items).slice(0, n);
  let i = 0, score = 0;
  const t0 = Date.now();
  const mistakes = [];

  function frame(inner) {
    el.innerHTML = `
    <div class="lesson">
      <div class="crumbs"><a href="${backHref}">Тренажёры</a><span>/</span><span>${esc(drill.title)}</span></div>
      <div class="drill-card sheet">
        <div class="row between"><span class="kicker" style="margin:0">Задание ${Math.min(i + 1, pool.length)} из ${pool.length}</span><span class="score-line">верно: <b>${score}</b></span></div>
        <div class="meter mt" style="margin-bottom:18px"><div style="width:${i / pool.length * 100}%"></div></div>
        ${inner}
      </div>
    </div>`;
  }

  function next() {
    i++;
    if (i >= pool.length) return finish();
    show();
  }

  function after(ok, explain) {
    if (ok) score++; else mistakes.push(pool[i]);
    const box = $('#fb', el);
    box.innerHTML = `<div class="callout ${ok ? '' : 'red'}"><b>${ok ? 'Верно.' : 'Ошибка.'}</b> ${explain || ''}</div>
      <div class="row mt"><button class="btn primary" id="nx">${i + 1 >= pool.length ? 'Результат' : 'Дальше'} ${icons.arrow}</button></div>`;
    $('.score-line b', el).textContent = score;
    const nx = $('#nx', el); nx.focus(); nx.onclick = next;
  }

  function show() {
    const it = pool[i];
    const t = it.type || drill.type;
    if (t === 'mcq') {
      const order = it.fixed ? it.o.map((o, k) => k) : shuffle(it.o.map((o, k) => k));
      frame(`${it.say ? `<div class="row mb"><button class="btn primary" id="play">${icons.speaker} Слушать</button><button class="btn ghost sm" id="slow">Медленнее</button></div>` : ''}${it.ctx ? `<div class="drill-text">${md(it.ctx)}</div>` : ''}<p class="q-big" style="font-size:22px">${md(it.q)}</p>
        <div class="stack">${order.map(k => `<button class="drill-opt" data-k="${k}">${md(it.o[k])}</button>`).join('')}</div><div id="fb" class="mt"></div>`);
      if (it.say) {
        const lines = Array.isArray(it.say) ? it.say : [it.say];
        const play = r => {
          speechSynthesis.cancel();
          const ev = englishVoices();
          lines.forEach(l => { const b = /^B:/.test(l); speak(l.replace(/^[AB]:\s*/, ''), { rate: r, voice: b ? (ev[1] || ev[0]) : ev[0], pitch: b ? 0.85 : 1.05 }); });
        };
        $('#play', el).onclick = () => play(0.95); $('#slow', el).onclick = () => play(0.75);
        setTimeout(() => play(0.95), 250);
      }
      $$('[data-k]', el).forEach(b => b.onclick = () => {
        $$('[data-k]', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.a) x.classList.add('right'); });
        const ok = +b.dataset.k === it.a;
        if (!ok) b.classList.add('wrong');
        after(ok, md(it.why || '') + (it.say ? `<div class="note en mt">${(Array.isArray(it.say) ? it.say : [it.say]).map(l => esc(l.replace(/^A:/, '— ').replace(/^B:/, '— '))).join('<br>')}</div>` : ''));
      });
    } else if (t === 'error') {
      const parts = it.s.split('|');
      let segs = [];
      parts.forEach((p, k) => {
        if (k % 2) segs.push({ t: p, bad: true });
        else p.split(/\s+/).filter(Boolean).forEach(w => segs.push({ t: w }));
      });
      frame(`<p class="muted">Нажмите на слово или фрагмент с ошибкой.</p>
        <div class="drill-text">${segs.map((s, k) => `<span class="seg" data-s="${k}">${esc(s.t)}</span>`).join(' ')}</div><div id="fb" class="mt"></div>`);
      $$('.seg', el).forEach(b => b.onclick = () => {
        if ($('.seg.picked', el)) return;
        const bad = $$('.seg', el).find(x => segs[+x.dataset.s].bad);
        b.classList.add('picked');
        const ok = segs[+b.dataset.s].bad;
        bad.classList.add('bad');
        bad.insertAdjacentHTML('beforeend', `<sup>${esc(it.fix)}</sup>`);
        after(ok, `Правильно: <b class="en">${esc(it.fix)}</b>. ${md(it.why || '')}`);
      });
    } else if (t === 'order') {
      let cur = shuffle(it.lines.map((l, k) => k));
      if (cur.every((v, k) => v === k)) cur.reverse();
      const draw = () => {
        $('#ol', el).innerHTML = cur.map((k, p) => `<li><span class="n">${p + 1}</span><span>${md(it.lines[k])}</span><span class="mv"><button class="btn sm ghost" data-up="${p}" aria-label="Выше">${icons.up}</button><button class="btn sm ghost" data-dn="${p}" aria-label="Ниже">${icons.down}</button></span></li>`).join('');
      };
      frame(`<p class="q-big" style="font-size:22px">${md(it.title || 'Расставьте части в правильном порядке')}</p><ol class="order-list" id="ol"></ol>
        <div class="row mt" id="chkRow"><button class="btn primary" id="chk">Проверить порядок</button></div><div id="fb" class="mt"></div>`);
      draw();
      $('#ol', el).onclick = e => {
        const u = e.target.closest('[data-up]'), d = e.target.closest('[data-dn]');
        if (u && +u.dataset.up > 0) { const p = +u.dataset.up; [cur[p - 1], cur[p]] = [cur[p], cur[p - 1]]; draw(); }
        if (d && +d.dataset.dn < cur.length - 1) { const p = +d.dataset.dn; [cur[p + 1], cur[p]] = [cur[p], cur[p + 1]]; draw(); }
      };
      $('#chk', el).onclick = () => {
        const ok = cur.every((v, k) => v === k);
        $('#chkRow', el).remove();
        $('#ol', el).innerHTML = it.lines.map((l, k) => `<li class="${cur[k] === k ? 'ok' : 'no'}"><span class="n">${k + 1}</span><span>${md(l)}</span></li>`).join('');
        after(ok, (ok ? '' : 'Выше показан правильный порядок. ') + md(it.why || ''));
      };
    } else if (t === 'gap' || t === 'say') {
      const isSay = t === 'say';
      frame(`${isSay ? `<p class="muted">${esc(it.label || 'Прослушайте и запишите')}</p><div class="row"><button class="btn primary" id="play">${icons.speaker} Слушать</button><button class="btn ghost sm" id="slow">Медленнее</button></div>`
        : `<div class="drill-text">${md(it.s.replace('___', '@@GAP@@')).replace('@@GAP@@', '<input class="gap" id="ans" autocomplete="off" spellcheck="false" style="width:180px">')}</div>${it.hint ? `<p class="muted">${md(it.hint)}</p>` : ''}`}
        ${isSay ? '<input class="gap mt" id="ans" autocomplete="off" spellcheck="false" style="width:100%;max-width:420px;font-size:22px" placeholder="Ваш ответ">' : ''}
        <div class="row mt" id="chkRow"><button class="btn primary" id="chk">Проверить</button></div><div id="fb" class="mt"></div>`);
      const inp = $('#ans', el);
      if (isSay) {
        const play = r => speak(it.say, { rate: r });
        $('#play', el).onclick = () => play(0.95); $('#slow', el).onclick = () => play(0.7);
        setTimeout(() => play(0.95), 250);
      }
      inp.focus();
      const check = () => {
        const v = norm(inp.value);
        if (!v) return;
        const ok = it.a.some(a => norm(a) === v);
        inp.disabled = true; inp.classList.add(ok ? 'right' : 'wrong');
        $('#chkRow', el).remove();
        after(ok, `${ok ? '' : `Правильный ответ: <b class="en">${esc(it.a[0])}</b>. `}${md(it.why || '')}`);
      };
      $('#chk', el).onclick = check;
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#chk', el) ? check() : $('#nx', el)?.click(); } };
    }
  }

  function finish() {
    const pct = Math.round(score / pool.length * 100);
    const rec = state.drills[drill.id] || { best: 0, total: 0, runs: 0 };
    const newBest = pct > rec.best;
    state.drills[drill.id] = { best: Math.max(rec.best, pct), total: rec.total + pool.length, runs: rec.runs + 1, last: pct };
    save(); logMinutes((Date.now() - t0) / 60000);
    const verdict = pct >= 90 ? 'Отлично' : pct >= 70 ? 'Хорошо' : pct >= 50 ? 'Неплохо' : 'Ещё раз';
    el.innerHTML = `
    <div class="lesson">
      <div class="crumbs"><a href="${backHref}">Тренажёры</a><span>/</span><span>${esc(drill.title)}</span></div>
      <div class="sheet">
        <div class="result-hero">
          <div class="stamp ${pct >= 70 ? 'ok' : ''}"><span class="stamp-word">${verdict}</span><b>${score}/${pool.length}</b></div>
          <div><span class="kicker">Результат</span><h2 style="margin:4px 0">${pct}% верно${newBest && rec.runs ? ' — новый рекорд' : ''}</h2>
          <p class="muted" style="margin:0">Лучший результат: ${Math.max(rec.best, pct)}% · попыток: ${rec.runs + 1}</p></div>
        </div>
        ${mistakes.length ? `<div class="perf"></div><h3>Работа над ошибками</h3>${mistakes.map(m => `<div class="example">${reviewLine(m, drill.type)}</div>`).join('')}` : '<p class="pen-note mt">Без единой ошибки!</p>'}
        <div class="row mt"><a class="btn ghost" href="${backHref}">${icons.back} Ко всем тренажёрам</a><button class="btn primary" id="again">${drill.gen ? 'Новый набор' : 'Ещё раз'} ${icons.shuffle}</button></div>
      </div>
    </div>`;
    $('#again', el).onclick = () => runDrill(el, drill, backHref);
  }

  show();
}

function reviewLine(m, type) {
  const t = m.type || type;
  if (t === 'mcq') return `${m.ctx ? `<div class="muted">${md(m.ctx)}</div>` : ''}<b>${md(m.q)}</b><div class="mt">→ <b class="en">${md(m.o[m.a])}</b></div>${m.why ? `<div class="note">${md(m.why)}</div>` : ''}`;
  if (t === 'error') return `<span class="en">${esc(m.s.replace(/\|(.+?)\|/, '«$1»'))}</span><div class="mt">→ <b class="en">${esc(m.fix)}</b></div>${m.why ? `<div class="note">${md(m.why)}</div>` : ''}`;
  if (t === 'order') return `<b>${md(m.title || '')}</b><ol>${m.lines.map(l => `<li>${md(l)}</li>`).join('')}</ol>`;
  if (t === 'say') return `<span class="en">${esc(m.say)}</span><div class="mt">→ <b class="en">${esc(m.a[0])}</b></div>`;
  return `<span class="en">${md(m.s.replace('___', '@@GAP@@')).replace('@@GAP@@', '<u>' + esc(m.a[0]) + '</u>')}</span>${m.why ? `<div class="note">${md(m.why)}</div>` : ''}`;
}
