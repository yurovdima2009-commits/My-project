import { state, save } from './store.js';
import { $$, inClaude } from './util.js';
import { icons } from './icons.js';
import * as dashboard from './pages/dashboard.js';
import * as reading from './pages/reading.js';
import * as listening from './pages/listening.js';
import * as writing from './pages/writing.js';
import * as speaking from './pages/speaking.js';
import * as quick from './pages/quick.js';
import * as vocab from './pages/vocab.js';
import * as progress from './pages/progress.js';
import * as tips from './pages/tips.js';
import * as settings from './pages/settings.js';

const routes = { '': dashboard, reading, listening, writing, speaking, quick, vocab, progress, tips, setup: settings };
const app = document.getElementById('app');

const NAV = [
  ['', 'Главная', 'home'], 'sep',
  ['listening', 'Listening', 'listening'], ['reading', 'Reading', 'reading'], ['writing', 'Writing', 'writing'], ['speaking', 'Speaking', 'speaking'], ['quick', 'Скорость', 'quick'], 'sep',
  ['vocab', 'Словарь', 'vocab'], ['progress', 'Прогресс', 'progress'], ['tips', 'Об экзамене', 'tips'], ['setup', 'Настройки', 'settings'],
];
document.getElementById('nav').innerHTML = NAV.map(n => n === 'sep' ? '<div class="nav-sep"></div>' : `<a href="#/${n[0]}" data-route="${n[0]}">${icons[n[2]]}<span>${n[1]}</span></a>`).join('');
document.getElementById('themeToggle').innerHTML = icons.moon;
let cleanup = null;

function applyTheme() {
  const t = state.settings.theme;
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.body.classList.toggle('fs-lg', !!state.settings.fontLarge);
}
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
document.getElementById('themeToggle').onclick = () => {
  const cur = document.documentElement.dataset.theme;
  state.settings.theme = cur === 'dark' ? 'light' : 'dark';
  save(); applyTheme();
};
window.addEventListener('app:theme', applyTheme);

function route() {
  if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
  cleanup = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const name = parts[0] || '';
  const page = routes[name] || dashboard;
  $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.route === (routes[name] ? name : '')));
  app.innerHTML = '';
  window.scrollTo(0, 0);
  try {
    cleanup = page.render(app, parts.slice(1));
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="card"><h2>Ошибка</h2><pre>${String(e.message)}</pre></div>`;
  }
}

window.addEventListener('hashchange', route);
route();

// Installable app (iPhone «На экран Домой»): service worker scoped to this folder only.
if ('serviceWorker' in navigator && location.protocol === 'https:' && !inClaude()) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './' }).catch(e => console.warn('sw', e)));
}
