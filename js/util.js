export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function toast(msg, ms = 2600) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

// Countdown/count-up timer. Returns {stop, elapsed, remaining}
export function createTimer(el, seconds, onEnd) {
  const start = Date.now();
  let stopped = false;
  const tick = () => {
    if (stopped) return;
    const el2 = (Date.now() - start) / 1000;
    if (seconds) {
      const rem = seconds - el2;
      el.textContent = '⏱ ' + fmtTime(rem);
      el.classList.toggle('low', rem < 120);
      if (rem <= 0) { stopped = true; clearInterval(h); onEnd && onEnd(); }
    } else el.textContent = '⏱ ' + fmtTime(el2);
  };
  const h = setInterval(tick, 500); tick();
  return {
    stop() { stopped = true; clearInterval(h); },
    elapsed: () => (Date.now() - start) / 1000,
  };
}

// IELTS raw score (out of 40) -> band
const READING_AC = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];
const READING_GT = [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [3, 2], [1, 1], [0, 0]];
const LISTENING = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];

export function rawToBand(correct, total, skill, module = 'academic') {
  const raw40 = total ? Math.round(correct / total * 40) : 0;
  const table = skill === 'listening' ? LISTENING : module === 'general' ? READING_GT : READING_AC;
  for (const [min, band] of table) if (raw40 >= min) return band;
  return 0;
}

// Overall band: average rounded to nearest half (x.25 -> x.5, x.75 -> x+1)
export function overallBand(scores) {
  const v = scores.filter(x => typeof x === 'number' && !isNaN(x));
  if (!v.length) return null;
  const avg = v.reduce((a, b) => a + b, 0) / v.length;
  const fl = Math.floor(avg), frac = avg - fl;
  if (frac < 0.25) return fl;
  if (frac < 0.75) return fl + 0.5;
  return fl + 1;
}

export function roundHalf(x) { return Math.round(x * 2) / 2; }

export function wordCount(text) {
  return (text.trim().match(/[A-Za-z0-9'’-]+/g) || []).length;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// Text-to-speech
let voicesCache = [];
export function voices() {
  if (!('speechSynthesis' in window)) return [];
  const v = speechSynthesis.getVoices();
  if (v.length) voicesCache = v;
  return voicesCache;
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => voices();

export function englishVoices() {
  const all = voices().filter(v => /^en[-_]/i.test(v.lang));
  const pref = ['en-GB', 'en-AU', 'en-NZ', 'en-IE', 'en-US', 'en-CA', 'en-ZA', 'en-IN'];
  return all.sort((a, b) => {
    const ia = pref.findIndex(p => a.lang.replace('_', '-').startsWith(p));
    const ib = pref.findIndex(p => b.lang.replace('_', '-').startsWith(p));
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}

export function speak(text, opts = {}) {
  if (!('speechSynthesis' in window)) { toast('Озвучка не поддерживается этим браузером'); return null; }
  const u = new SpeechSynthesisUtterance(text);
  const ev = englishVoices();
  if (opts.voice) u.voice = opts.voice; else if (ev[0]) u.voice = ev[0];
  u.lang = u.voice?.lang || 'en-GB';
  u.rate = opts.rate || 0.95;
  u.pitch = opts.pitch || 1;
  speechSynthesis.speak(u);
  return u;
}

// Simple bounded markdown-ish formatter for AI text (escaped first)
export function fmtText(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
}

export function bandColor(b) {
  if (b == null) return '';
  if (b >= 7) return 'ok';
  if (b >= 5.5) return 'warn';
  return 'bad';
}

// In-page confirm dialog (window.confirm is blocked inside sandboxed frames)
export function confirmDialog(msg, okText = 'Да', cancelText = 'Отмена') {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-back';
    wrap.innerHTML = `<div class="modal card" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-v="0">${esc(cancelText)}</button><button class="btn primary" data-v="1">${esc(okText)}</button></div></div>`;
    const done = v => { wrap.remove(); document.removeEventListener('keydown', key); resolve(v); };
    const key = e => { if (e.key === 'Escape') done(false); if (e.key === 'Enter') done(true); };
    wrap.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === '1'); else if (e.target === wrap) done(false); });
    document.addEventListener('keydown', key);
    document.body.appendChild(wrap);
    wrap.querySelector('[data-v="1"]').focus();
  });
}

// Platform capabilities when running as a Claude artifact; resolves null elsewhere.
const capCache = {};
export function inClaude() { return typeof window.claude?.use === 'function'; }
export function capability(name) {
  if (!inClaude()) return Promise.resolve(null);
  if (!capCache[name]) capCache[name] = window.claude.use(name).catch(() => null);
  return capCache[name];
}
