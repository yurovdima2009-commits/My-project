// «Заслужил» · Dubai Night — трекер дня.
// Расписание по времени → каждое дело зажигает этаж башни → все этажи горят → открывается Лаунж (TikTok, YouTube, игры).
// Пропустил дело — фото мечты блекнет и звучит жёсткая правда. Данные: localStorage (zs_v1) + фото в IndexedDB.
(() => {
'use strict';

// ============ Утилиты ============
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dparse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (k, n) => { const d = dparse(k); d.setDate(d.getDate() + n); return dkey(d); };
const mkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
function wkey(k) { const d = dparse(k); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const y = d.getFullYear(); const f = new Date(y, 0, 4, 12); return `${y}-W${pad(1 + Math.round(((d - f) / 864e5 - 3 + ((f.getDay() + 6) % 7)) / 7))}`; }
const weekStart = k => { const d = dparse(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dkey(d); };
const toMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const fromMin = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const fmtDay = k => dparse(k).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = k => dparse(k).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const durShort = m => m >= 60 ? `${Math.floor(m / 60)}ч${m % 60 ? ' ' + (m % 60) + 'м' : ''}` : `${m}м`;
const durTxt = m => m >= 60 ? `${Math.floor(m / 60)} ч${m % 60 ? ' ' + (m % 60) + ' мин' : ''}` : `${m} мин`;
const today = () => dkey();
let toastT;
function toast(m, bad, ms = 2600) { const t = $('#toast'); t.textContent = m; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
const CHECK = '<svg viewBox="0 0 12 12"><path d="M2 6.5l2.6 2.5L10 3.5"/></svg>';
const ICON = {
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
};

// ============ Фото (IndexedDB) ============
const Photos = (() => {
  const mem = new Map(); const urls = new Map(); let dbp = null;
  const open = () => dbp ||= new Promise((res) => { try { const r = indexedDB.open('zs_photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
  const tx = async (mode, fn) => { const db = await open(); if (!db) return null; return new Promise((res) => { const t = db.transaction('p', mode); const st = t.objectStore('p'); const r = fn(st); t.oncomplete = () => res(r && 'result' in r ? r.result : null); t.onerror = () => res(null); }); };
  async function compress(file) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const max = 1400, k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
    return { blob: await new Promise(r => c.toBlob(r, 'image/jpeg', .84)), ar: c.width / c.height };
  }
  return {
    async add(file) { const { blob, ar } = await compress(file); const id = 'ph' + uid(); mem.set(id, blob); await tx('readwrite', st => st.put(blob, id)); return { id, ar }; },
    async url(id) { if (!id) return null; if (id.startsWith('data:') || id.startsWith('img/')) return id; if (urls.has(id)) return urls.get(id); let b = mem.get(id) || await tx('readonly', st => st.get(id)); if (!b) return null; const u = URL.createObjectURL(b); urls.set(id, u); return u; },
    cached: id => urls.get(id) || null,
    async del(id) { mem.delete(id); urls.delete(id); await tx('readwrite', st => st.delete(id)); },
  };
})();
// Подставляет фото во все элементы с data-photo после отрисовки
async function hydratePhotos(root = document) {
  for (const el of $$('[data-photo]', root)) {
    const u = await Photos.url(el.dataset.photo); if (!u) continue;
    if (el.tagName === 'IMG') el.src = u; else el.style.backgroundImage = `url("${u}")`;
    el.classList.remove('empty');
  }
}

// ============ Данные ============
const KEY = 'zs_v1';
const DEFAULT_REWARDS = [
  { id: 'r1', title: 'TikTok', minutes: 30, url: 'https://www.tiktok.com/' },
  { id: 'r2', title: 'YouTube', minutes: 30, url: 'https://m.youtube.com/' },
  { id: 'r3', title: 'Игры', minutes: 45, url: '' },
  { id: 'r4', title: 'Сериал', minutes: 45, url: '' },
  { id: 'r5', title: 'Соцсети', minutes: 20, url: 'https://www.instagram.com/' },
];
const fresh = () => ({
  tasks: [], habits: [], habitLog: {}, dreams: [], promises: [],
  rewards: JSON.parse(JSON.stringify(DEFAULT_REWARDS)), sessions: [], active: null, celebrated: {}, reviewed: {},
  settings: { name: '', base: 60, perTask: 5, tone: 'hard', reviewAt: '21:00', autoReview: true },
  ui: { tab: 'day', plan: 'day', planDate: today(), weekOf: today(), monthOf: mkey(), archive: false },
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || (window.ZS_PRESET ? JSON.stringify(window.ZS_PRESET) : '{}'))); } catch (e) { S = fresh(); }
S.settings = Object.assign(fresh().settings, S.settings); S.ui = Object.assign(fresh().ui, S.ui); S.reviewed ||= {};
// Перенос со старой версии: цели → мечты, время → начало
if (Array.isArray(S.goals)) { S.goals.forEach(g => S.dreams.push({ ...g, photos: [], cover: null, price: '', main: false })); delete S.goals; }
S.tasks.forEach(t => { if (t.time && !t.start) t.start = t.time; if (!t.dur) t.dur = 30; if (t.goalId && !t.dreamId) t.dreamId = t.goalId; if (t.stepRef?.goalId) t.stepRef.dreamId = t.stepRef.goalId; });
S.habits.forEach(h => { if (h.time && !h.start) h.start = h.time; if (!h.dur) h.dur = 30; });
if (!['day', 'plan', 'dreams', 'word', 'lounge'].includes(S.ui.tab)) S.ui.tab = 'day';
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Не удалось сохранить: память переполнена', true); } }, 120); };

// ============ Сферы: на что уходит время ============
const CATS = [
  { id: 'study', name: 'Учёба', c: '#257de0', cd: '#338ced' },
  { id: 'work', name: 'Работа', c: '#f47230', cd: '#e76624' },
  { id: 'sport', name: 'Спорт', c: '#00b894', cd: '#00a888' },
  { id: 'growth', name: 'Развитие', c: '#f2a600', cd: '#d28e05' },
  { id: 'home', name: 'Дом и дела', c: '#ee7fac', cd: '#e24d8b' },
  { id: 'rest', name: 'Отдых', c: '#008a17', cd: '#0aac23' },
  { id: 'other', name: 'Другое', c: '#8a96a3', cd: '#7d8a99' },
];
const CAT = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];
const catColor = id => document.documentElement.dataset.tod === 'night' ? CAT(id).cd : CAT(id).c;
const CAT_RX = [
  ['study', /матем|алгебр|геометр|физик|хими|биолог|географ|истори|обществ|литер|русск|англ|немец|франц|испан|китайск|язык|информат|програм|код|урок|домашк|(?:^|[^а-яё])дз(?![а-яё])|учёб|учеб|учить|выучить|егэ|огэ|экзам|зачёт|зачет|курс|лекци|семинар|(?:^|[^а-яё])пар[аы]?(?![а-яё])|школ|универ|колледж|репетит|олимпиад|контрольн|реферат|доклад|сочинен|задач/i],
  ['sport', /трениров|(?:^|[^а-яё])зал(?![а-яё])|спорт|(?:^|[^а-яё])бег(?![а-яё])|пробеж|бегать|зарядк|отжим|подтяг|присед|пресс|футбол|баскет|волейб|бокс|борьб|плаван|бассейн|качалк|йог|растяж|велосипед|турник|фитнес|кардио|шаги/i],
  ['work', /работ|смен[аы]|клиент|проект|заказ|подработ|офис|созвон|звонок|встреч|отчёт|отчет|бизнес|продаж|фриланс|сайт/i],
  ['growth', /чтени|читать|книг|медитац|дневник|аффирм|планир|подкаст|саморазв|итоги|рефлекс/i],
  ['home', /убор|убрать|посуд|стирк|глажк|магазин|продукт|покупк|готов|приготов|мусор|комнат|по дому|помыть|пылесос|маме|родител|врач|аптек|документ|оплатить|счёт|счет/i],
  ['rest', /отдых|сериал|фильм|кино|(?:^|[^а-яё])игр|прогулк|гулять|погулять|поспать|(?:^|[^а-яё])сон(?![а-яё])|друз|тусов|ютуб|youtube|тикток|tiktok/i],
];
const guessCat = title => (CAT_RX.find(([, rx]) => rx.test(title || '')) || ['other'])[0];
const itemCat = x => x.cat || guessCat(x.title);

// ============ Логика дня ============
const habitOn = (h, k) => h.days.includes(dparse(k).getDay()) && (!h.from || k >= h.from) && !h.archived;
function dayItems(k) {
  const items = S.tasks.filter(t => t.scope === 'day' && t.date === k).map(t => ({ kind: 'task', id: t.id, title: t.title, start: t.start || '', dur: t.dur || 30, key: t.key !== false, done: !!t.done, dreamId: t.dreamId, cat: itemCat(t) }));
  S.habits.filter(h => habitOn(h, k)).forEach(h => items.push({ kind: 'habit', id: h.id, title: h.title, start: h.start || '', dur: h.dur || 30, key: h.key !== false, done: !!S.habitLog[k]?.[h.id], cat: itemCat(h) }));
  items.forEach(i => i.missed = isMissed(i, k));
  return items.sort((a, b) => (toMin(a.start) ?? 9999) - (toMin(b.start) ?? 9999));
}
function isMissed(i, k) {
  if (i.done) return false; const t = today();
  if (k < t) return true;
  if (k > t || !i.start) return false;
  return toMin(i.start) + i.dur < nowMin();
}
function dayStats(k) {
  const items = dayItems(k); const keys = items.filter(i => i.key);
  const done = keys.filter(i => i.done).length;
  return { items, total: keys.length, done, missed: items.filter(i => i.missed && i.key).length, pct: keys.length ? Math.round(done / keys.length * 100) : 0, open: keys.length > 0 && done === keys.length, bonusDone: items.filter(i => !i.key && i.done).length };
}
function streak() { let n = 0, k = today(); if (!dayStats(k).open) k = addDays(k, -1); for (let i = 0; i < 3650 && dayStats(k).open; i++) { n++; k = addDays(k, -1); } return n; }
function bank(k = today()) {
  const st = dayStats(k);
  const steps = S.dreams.reduce((n, g) => n + g.steps.filter(s => s.doneAt && dkey(new Date(s.doneAt)) === k).length, 0);
  const earned = st.open ? S.settings.base + st.bonusDone * S.settings.perTask + steps * 10 : 0;
  const spent = S.sessions.filter(s => s.date === k).reduce((a, s) => a + s.used, 0) + (S.active?.date === k ? Math.min(S.active.minutes, Math.ceil((Date.now() - S.active.start) / 6e4)) : 0);
  return { earned, left: Math.max(0, earned - spent), open: st.open, st };
}
const honesty = () => { const k = S.promises.filter(p => p.status === 'kept').length, b = S.promises.filter(p => p.status === 'broken').length; return k + b ? Math.round(k / (k + b) * 100) : null; };
const mainDream = () => S.dreams.find(d => d.main && !d.doneAt) || S.dreams.find(d => !d.doneAt) || null;
const daysTo = k => Math.ceil((dparse(k) - dparse(today())) / 864e5);

// ============ Дубай: время суток, фото, часы ============
const TOD = () => { const h = new Date().getHours(); return h >= 5 && h < 11 ? 'morning' : h < 17 ? 'day' : h < 20 ? 'sunset' : 'night'; };
const TOD_INFO = {
  morning: { photo: 'desert', label: 'Утро в пустыне', hello: 'Доброе утро' },
  day: { photo: 'jumeirah-beach', label: 'День у моря', hello: 'Хорошего дня' },
  sunset: { photo: 'desert-sunset', label: 'Закат над дюнами', hello: 'Добрый вечер' },
  night: { photo: 'downtown-night', label: 'Огни Даунтауна', hello: 'Доброй ночи' },
};
function applyTheme() {
  const m = S.settings.theme || 'auto'; const t = m === 'light' ? 'day' : m === 'dark' ? 'night' : TOD();
  document.documentElement.dataset.tod = t === 'night' ? 'night' : 'day';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'night' ? '#0b1626' : '#f4f0ea');
}
const dubaiTime = () => { const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 240) * 6e4); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const DX = id => (window.DUBAI || []).find(p => p.id === id) || (window.DUBAI || [])[0];
const img = id => `img/${id}.jpg`;
const credit = p => p ? `Фото: ${esc(p.author)}, ${esc(p.license)}` : '';
const TAB_PHOTO = { plan: 'marina', dreams: 'coast', word: 'al-fahidi', lounge: 'burj-al-arab-night' };
const postcardsOpen = () => Object.keys(S.celebrated).length;
function passPhoto(r, i) {
  const t = (r.title || '').toLowerCase();
  if (/tik/.test(t)) return 'downtown-night'; if (/you/.test(t)) return 'marina'; if (/игр|game|brawl|роблокс|minecraft/.test(t)) return 'waterfront';
  if (/сериал|фильм|кино|netflix/.test(t)) return 'burj-al-arab-night'; if (/соц|insta|вк|telegram/.test(t)) return 'jbr';
  const ids = ['fountain', 'jbr', 'creek-abra', 'camels', 'coast']; return ids[i % ids.length];
}
const settingsBtn = `<button class="round" data-act="settings" aria-label="Настройки"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>`;
const clockChip = () => `<span class="chip"><span class="dot"></span>Дубай <b class="num" data-dxclock>${dubaiTime()}</b></span>`;
const band = (tab, eyebrow, title) => { const p = DX(TAB_PHOTO[tab]); return `<header class="band"><div class="ph" style="background-image:url('${img(p.id)}')"></div><div class="bar">${clockChip()}<span style="flex:1"></span>${settingsBtn}</div><div class="ttl"><small>${esc(eyebrow)}</small><h1>${esc(title)}</h1></div></header>`; };

const HARD = [
  'Пока ты откладываешь, кто-то уже живёт твою мечту.',
  '«{d}» не случится само. Сегодня ты сделал шаг назад.',
  'Каждое «потом» отодвигает «{d}» ещё на один день.',
  'Бурдж-Халифу построили за шесть лет. А ты не сделал одно дело.',
  'Мечта видит, когда ты сливаешься.',
  'Ты выбрал комфорт вместо «{d}». Так мечты и умирают — тихо.',
  'Богатые не ждут настроения. Они просто делают.',
  'Сегодня кто-то другой стал ближе к Дубаю. Не ты.',
];
const SOFT = ['Не страшно — ещё можно успеть. «{d}» ждёт тебя.', 'Одно дело — и ты снова в игре.', 'Сбился? Начни с самого короткого дела прямо сейчас.', 'Мечта никуда не делась. Вернись к ней.'];
function verdict(missed, d) {
  const list = S.settings.tone === 'soft' ? SOFT : HARD;
  const name = d ? d.title : 'твоя мечта';
  return list[(missed + dparse(today()).getDate()) % list.length].replaceAll('{d}', name);
}

function toggleItem(kind, id, k) {
  let nowDone;
  if (kind === 'habit') { S.habitLog[k] ||= {}; nowDone = !S.habitLog[k][id]; if (nowDone) S.habitLog[k][id] = true; else delete S.habitLog[k][id]; }
  else {
    const t = S.tasks.find(x => x.id === id); if (!t) return;
    t.done = !t.done; t.doneAt = t.done ? Date.now() : null; nowDone = t.done;
    if (t.stepRef) { const g = S.dreams.find(x => x.id === t.stepRef.dreamId); const s = g?.steps.find(x => x.id === t.stepRef.stepId); if (s) { s.done = t.done; s.doneAt = t.doneAt; } }
  }
  save();
  if (k === today()) {
    const st = dayStats(k);
    if (nowDone && st.open && !S.celebrated[k]) { S.celebrated[k] = Date.now(); save(); setTimeout(() => { fireworks(); toast('Все этажи горят. Лаунж открыт'); }, 350); }
    else if (!st.open && S.celebrated[k]) { delete S.celebrated[k]; save(); }
  }
  if (nowDone && navigator.vibrate) navigator.vibrate(12);
}

// ============ Башня ============
function towerSvg(total, done, allDone) {
  const n = Math.max(1, total);
  const H = 214, top = 40, fh = Math.min(26, (H - top) / n), base = 252;
  let floors = '';
  for (let i = 0; i < n; i++) {
    const tier = Math.floor(i / Math.max(1, Math.ceil(n / 4)));
    const w = Math.max(16, 62 - tier * 11 - (i % Math.max(1, Math.ceil(n / 4))) * 2);
    const y = base - (i + 1) * fh;
    floors += `<rect class="win ${i < done ? 'lit' : ''}" x="${56 - w / 2}" y="${y + 1.5}" width="${w}" height="${Math.max(3, fh - 3)}" rx="1.5" style="transition-delay:${i * 60}ms"/>`;
  }
  const topY = base - n * fh;
  return `<svg viewBox="0 0 112 262" aria-label="Башня дня: ${done} из ${total}">
    <path d="M2 262V200h12v-30h10v92M110 262V188h-10v-24h-12v98" style="fill:var(--tower);fill-opacity:.12"/>
    <path d="M56 ${topY - 34}L58 ${topY}h-4z" style="fill:${allDone ? 'var(--win)' : 'var(--tower)'};fill-opacity:${allDone ? 1 : .35};transition:fill .8s"/>
    ${allDone ? `<circle cx="56" cy="${topY - 36}" r="3" fill="#fff3cf"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle>` : ''}
    ${floors}
    <rect x="22" y="258" width="68" height="3" rx="1.5" style="fill:var(--sea);fill-opacity:.5"/>
  </svg>`;
}

// ============ Отрисовка ============
const app = $('#app');
let lastTab = null, keepScroll = null;
function render() {
  applyTheme();
  const tab = S.ui.tab; const entering = tab !== lastTab; lastTab = tab;
  const tl = $('.tl-scroll'); keepScroll = !entering && tl ? tl.scrollTop : null;
  ({ day: vDay, plan: vPlan, dreams: vDreams, word: vWord, lounge: vLounge }[tab] || vDay)();
  app.firstElementChild?.classList.toggle('still', !entering);
  moveRunner(); renderTimer(); hydratePhotos(app);
  const tl2 = $('.tl-scroll');
  if (tl2) { if (keepScroll !== null) tl2.scrollTop = keepScroll; else { tl2.style.scrollBehavior = 'auto'; tl2.scrollTop = Math.max(0, (tl2.dataset.focus || 0) - 90); tl2.style.scrollBehavior = ''; } }
  if (entering) window.scrollTo({ top: 0 });
}
function moveRunner() {
  $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === S.ui.tab));
  const on = $('.tab.on'), r = $('#runner'); if (!on || !r) return;
  r.style.width = on.offsetWidth + 'px'; r.style.transform = `translateX(${on.offsetLeft - 5}px)`;
}
window.addEventListener('resize', moveRunner);
const topbar = (eyebrow, title) => `<div class="top"><div class="t"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1></div><button class="iconbtn" data-act="settings" aria-label="Настройки">${ICON.gear}</button></div>`;

// Лента дня по часам
function timeline(k) {
  const items = dayItems(k); const timed = items.filter(i => i.start);
  const PX = 64 / 60;
  let h0 = 7, h1 = 23;
  timed.forEach(i => { const s = toMin(i.start); h0 = Math.min(h0, Math.floor(s / 60)); h1 = Math.max(h1, Math.ceil((s + i.dur) / 60)); });
  h1 = Math.min(24, h1);
  const top = m => (m - h0 * 60) * PX;
  // раскладка пересечений по колонкам
  const sorted = timed.map(i => ({ ...i, s: toMin(i.start), e: toMin(i.start) + i.dur })).sort((a, b) => a.s - b.s);
  let cluster = [], clusterEnd = -1; const out = [];
  const flush = () => { const cols = []; cluster.forEach(it => { let c = cols.findIndex(end => end <= it.s); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = it.e; it.col = c; }); cluster.forEach(it => { it.cols = cols.length; out.push(it); }); cluster = []; };
  sorted.forEach(it => { if (it.s >= clusterEnd && cluster.length) flush(); cluster.push(it); clusterEnd = Math.max(clusterEnd, it.e); });
  if (cluster.length) flush();
  const nm = nowMin(); const isToday = k === today();
  const hours = Array.from({ length: h1 - h0 + 1 }, (_, i) => `<div class="tl-hour" style="top:${i * 64}px"><span>${pad(h0 + i)}:00</span></div>`).join('');
  const blocks = out.map(it => {
    const h = Math.max(28, it.dur * PX - 4); const short = h < 50;
    const now = isToday && !it.done && it.s <= nm && nm < it.e;
    const w = 100 / it.cols;
    return `<div class="slot ${it.done ? 'done' : ''} ${it.missed ? 'missed' : ''} ${now ? 'now' : ''} ${it.key ? '' : 'bonus'} ${short ? 'short' : ''}" data-kind="${it.kind}" data-id="${esc(it.id)}" data-day="${k}" data-act="editItem"
      style="top:${top(it.s) + 2}px;height:${h}px;left:calc(${it.col * w}% + 2px);width:calc(${w}% - 4px)">
      <button class="check" data-act="toggle" aria-label="${it.done ? 'Отменить' : 'Сделано'}">${CHECK}</button>
      <div class="bt">${esc(it.title)}</div><div class="bm">${it.start}–${fromMin(it.e)} · ${durTxt(it.dur)}${it.missed ? ' · упущено' : ''}${it.key ? '' : ' · бонус'}${it.kind === 'habit' ? ' · каждый день' : ''}</div></div>`;
  }).join('');
  const focus = isToday ? top(nm) : (out[0] ? top(out[0].s) : top(9 * 60));
  return `<div class="timeline"><div class="tl-scroll" data-focus="${focus}"><div class="tl-grid" style="height:${(h1 - h0) * 64 + 16}px;margin-top:12px" data-h0="${h0}" data-day="${k}">
    <div class="tl-tap" data-act="tapSlot"></div>${hours}${isToday && nm >= h0 * 60 && nm <= h1 * 60 ? `<div class="tl-now" style="top:${top(nm)}px"></div>` : ''}${blocks}
  </div></div></div>`;
}
function untimedList(k) {
  const list = dayItems(k).filter(i => !i.start);
  if (!list.length) return '';
  return `<div class="sec"><div class="sec-h"><h2>Без времени</h2><span class="aside">${list.filter(i => i.done).length}/${list.length}</span></div><div class="list">${list.map(i => `
    <div class="row-item ${i.done ? 'done' : ''} ${i.missed ? 'missed' : ''}" data-kind="${i.kind}" data-id="${esc(i.id)}" data-day="${k}">
      <button class="check" data-act="toggle" aria-label="Сделано">${CHECK}</button>
      <div class="b"><div class="tt">${esc(i.title)}</div><div class="sm">${i.key ? 'для башни' : 'бонус'}${i.kind === 'habit' ? ' · привычка' : ''}${i.missed ? ' · упущено' : ''}</div></div>
      <button class="more" data-act="editItem" aria-label="Изменить">${ICON.dots}</button></div>`).join('')}</div></div>`;
}
const quickAdd = (form, ph) => `<form class="quick" data-form="${form}"><input name="t" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="done"><input name="s" type="time" aria-label="Время начала"><button class="btn gold" type="submit" aria-label="Добавить">${ICON.plus}</button></form>`;

const QUOTES = ['Дисциплина — это помнить, чего ты хочешь.', 'Город в пустыне построили люди, которые не ждали удобного момента.', 'Сначала дело. Потом — заслуженный отдых.', 'Мечта без расписания — просто желание.', 'Каждое сделанное дело — этаж твоей башни.'];

function vDay() {
  const k = today(); const st = dayStats(k); const b = bank(k); const d = mainDream();
  const y = dayStats(addDays(k, -1)); const sk = streak(); const hon = honesty();
  const gs = Math.min(1, st.missed * .34);
  const left = st.total - st.done;
  const dl = d?.deadline ? daysTo(d.deadline) : null;
  const tod = TOD(); const ti = TOD_INFO[tod]; const cp = DX(ti.photo);
  app.innerHTML = `<div class="view">
  <section class="cover"><div class="ph" style="background-image:url('${img(cp.id)}')"></div>
    <div class="bar"><span class="chip">${esc(ti.label)}</span>${clockChip()}<span class="spacer"></span>${settingsBtn}</div>
    <div class="hello"><small>${esc(fmtDay(k))}</small><h1>${esc(ti.hello)}${S.settings.name ? ', ' + esc(S.settings.name) : ''}</h1></div>
    <span class="credit">${credit(cp)}</span>
  </section>
  <section class="dreamcard ${st.missed ? 'missed' : ''}" style="--gs:${gs}">
    <button class="pic" ${d?.cover ? `data-photo="${esc(d.cover)}"` : ''} data-act="${d ? 'openDream' : 'newDream'}" data-id="${d ? d.id : ''}" aria-label="Мечта">${d?.cover ? '' : d ? '+ фото мечты' : '+ мечта'}</button>
    <div class="mid">
      <div class="eyebrow">${d ? 'Моя мечта' : 'Ради чего всё это?'}</div>
      <div class="dream">${d ? esc(d.title) : 'Добавь мечту с фото'}</div>
      <div class="meta"><span>Башня: <b class="num">${st.done} из ${st.total}</b> этажей</span>
        ${dl !== null ? `<span>До срока: <b class="num">${dl} ${plural(dl, 'день', 'дня', 'дней')}</b></span>` : ''}
        <span>Серия: <b class="num">${sk} ${plural(sk, 'день', 'дня', 'дней')}</b>${hon !== null ? ` · слово <b class="num">${hon}%</b>` : ''}</span></div>
    </div>
    <div class="tower">${towerSvg(st.total, st.done, st.open)}</div>
  </section>
  ${st.missed ? `<div class="verdict"><span class="mark">!</span><div><p>${esc(verdict(st.missed, d))}</p><small>Упущено: ${st.missed} ${plural(st.missed, 'дело', 'дела', 'дел')}. Сделай их — и цвет мечты вернётся.</small></div></div>`
    : y.missed && st.done === 0 ? `<div class="verdict"><span class="mark">!</span><div><p>Вчера упущено ${y.missed} ${plural(y.missed, 'дело', 'дела', 'дел')}.</p><small>Сегодня — новый шанс. Не повторяй вчерашний день.</small></div></div>` : ''}
  ${st.open ? `<button class="btn sunset block" style="margin-top:12px" data-act="tab" data-v="lounge">Лаунж открыт · ${b.left} мин отдыха</button>` : st.total ? `<div class="progress"><div class="bar2"><i style="width:${st.pct}%"></i></div><span class="sec-h" style="margin:0"><span class="aside">ещё ${left} до лаунжа</span></span></div>` : ''}
  ${(() => { const s = summarize('day', k); return `<button class="sum-mini" data-act="summary" data-v="day"><span class="sm-l"><small>Итоги дня</small><b class="num">${s.work ? durTxt(s.work) : '0 мин'}</b> дел${s.rest ? ` · <b class="num">${durTxt(s.rest)}</b> отдыха` : ''}</span><span class="sm-cats">${CATS.filter(c => s.cats[c.id]).map(c => `<i style="background:${catColor(c.id)};flex:${s.cats[c.id].min}"></i>`).join('')}</span><span class="go">›</span></button>`; })()}
  <div class="sec"><div class="sec-h"><h2>Расписание</h2><span class="aside">нажми на час — добавить</span></div>
    ${timeline(k)}
    ${quickAdd('day', 'Дело на сегодня')}
    <div class="row" style="margin-top:8px"><button class="btn sm line" data-act="newTask">Подробнее: длительность, повтор, бонус</button></div>
  </div>
  ${untimedList(k)}
  ${(() => { const due = S.promises.filter(p => p.status === 'active' && p.due && p.due <= k); return due.length ? `<div class="sec"><div class="sec-h"><h2>Слово на сегодня</h2></div><div class="list">${due.map(contract).join('')}</div></div>` : ''; })()}
  <p class="quote">«${QUOTES[dparse(k).getDate() % QUOTES.length]}»</p>
  </div>`;
}

function vPlan() {
  const m = S.ui.plan; let body = '';
  if (m === 'day') {
    const sel = S.ui.planDate; const start = addDays(today(), -3);
    const days = Array.from({ length: 24 }, (_, i) => addDays(start, i));
    const st = dayStats(sel);
    body = `<div class="days">${days.map(k => { const s = dayStats(k); return `<button class="day ${k === sel ? 'on' : ''} ${k === today() ? 'today' : ''}" data-act="pickDay" data-v="${k}"><small>${WD[dparse(k).getDay()]}</small><b>${dparse(k).getDate()}</b><i class="${s.open ? 'full' : s.missed ? 'miss' : s.done ? 'part' : ''}"></i></button>`; }).join('')}</div>
      <div class="sec" style="margin-top:14px"><div class="sec-h"><h2 style="text-transform:capitalize">${esc(fmtDay(sel))}</h2><span class="aside">${st.done}/${st.total}</span></div>
      ${timeline(sel)}${quickAdd('plan', `Дело на ${fmtShort(sel)}`)}</div>${untimedList(sel)}`;
  } else if (m === 'week') {
    const wk = wkey(S.ui.weekOf), ws = weekStart(S.ui.weekOf);
    const list = S.tasks.filter(t => t.scope === 'week' && t.period === wk);
    body = `<div class="row" style="justify-content:space-between;margin:16px 0 12px"><button class="btn sm" data-act="weekNav" data-v="-7" aria-label="Назад">‹</button><b style="font:400 20px var(--display)">${esc(fmtShort(ws))} — ${esc(fmtShort(addDays(ws, 6)))}</b><button class="btn sm" data-act="weekNav" data-v="7" aria-label="Вперёд">›</button></div>
      <div class="panel" style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:130px">${Array.from({ length: 7 }, (_, i) => { const k = addDays(ws, i); const s = dayStats(k); return `<button data-act="openDay" data-v="${k}" style="border:0;background:transparent;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;padding:0"><div style="width:100%;max-width:22px;border-radius:6px;height:${Math.max(4, s.pct * .78)}px;background:${s.open ? 'var(--accent-grad)' : s.missed ? 'var(--red)' : s.done ? 'var(--sand)' : 'var(--line)'};transition:height .8s var(--ease)"></div><small style="color:var(--muted);font-weight:600;font-size:10px;letter-spacing:.12em;text-transform:uppercase">${WD[dparse(k).getDay()]}</small></button>`; }).join('')}</div>
      <div class="sec"><div class="sec-h"><h2>Дела недели</h2><span class="aside">${list.filter(t => t.done).length}/${list.length}</span></div>
      <div class="list">${list.map(t => scopeRow(t)).join('') || '<div class="panel empty">Что важно успеть за эту неделю?</div>'}</div>
      <form class="quick" data-form="week"><input name="t" placeholder="Дело на неделю" autocomplete="off"><button class="btn gold" type="submit" aria-label="Добавить">${ICON.plus}</button></form></div>`;
  } else {
    const mk = S.ui.monthOf; const [y, mo] = mk.split('-').map(Number);
    const lead = (new Date(y, mo - 1, 1).getDay() + 6) % 7; const n = new Date(y, mo, 0).getDate();
    const list = S.tasks.filter(t => t.scope === 'month' && t.period === mk); let full = 0;
    const cells = Array(lead).fill('<div class="c blank"></div>').join('') + Array.from({ length: n }, (_, i) => { const k = `${mk}-${pad(i + 1)}`; const s = dayStats(k); if (s.open) full++; return `<button class="c ${s.open ? 'l3' : s.pct >= 50 ? 'l2' : s.done ? 'l1' : ''} ${s.missed && !s.open ? 'miss' : ''} ${k === today() ? 'today' : ''}" data-act="openDay" data-v="${k}">${i + 1}</button>`; }).join('');
    body = `<div class="row" style="justify-content:space-between;margin:16px 0 12px"><button class="btn sm" data-act="monthNav" data-v="-1" aria-label="Назад">‹</button><b style="font:400 22px var(--display);text-transform:capitalize">${MONTHS[mo - 1]} ${y}</b><button class="btn sm" data-act="monthNav" data-v="1" aria-label="Вперёд">›</button></div>
      <div class="panel"><div class="cal">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(d => `<div class="wd">${d}</div>`).join('')}${cells}</div>
      <div style="margin-top:12px;font-size:12.5px;color:var(--muted)">Башня зажжена полностью: <b style="color:var(--sea)">${full}</b> ${plural(full, 'день', 'дня', 'дней')} из ${n}</div></div>
      <div class="sec"><div class="sec-h"><h2>Цели месяца</h2><span class="aside">${list.filter(t => t.done).length}/${list.length}</span></div>
      <div class="list">${list.map(t => scopeRow(t)).join('') || '<div class="panel empty">Что хочешь сделать в этом месяце?</div>'}</div>
      <form class="quick" data-form="month"><input name="t" placeholder="Дело на месяц" autocomplete="off"><button class="btn gold" type="submit" aria-label="Добавить">${ICON.plus}</button></form></div>`;
  }
  const idx = ['day', 'week', 'month'].indexOf(m);
  app.innerHTML = `<div class="view">${band('plan', 'день · неделя · месяц', 'План')}
    <div class="seg"><span class="pill" style="width:calc((100% - 8px) / 3);transform:translateX(${idx * 100}%)"></span>${[['day', 'День'], ['week', 'Неделя'], ['month', 'Месяц']].map(([v, n]) => `<button class="${m === v ? 'on' : ''}" data-act="planMode" data-v="${v}">${n}</button>`).join('')}</div>
    <button class="btn line block" style="margin-top:12px" data-act="summary" data-v="${m}" data-k="${m === 'day' ? S.ui.planDate : m === 'week' ? S.ui.weekOf : S.ui.monthOf + '-01'}">Итоги ${m === 'day' ? 'дня' : m === 'week' ? 'недели' : 'месяца'}</button>
    ${body}
    <div class="sec"><div class="sec-h"><h2>Привычки</h2><span class="aside">повторяются сами</span></div>
    <div class="list">${S.habits.filter(h => !h.archived).map(h => `<div class="row-item" data-kind="habit" data-id="${h.id}"><div class="b"><div class="tt">${esc(h.title)}</div><div class="sm">${h.start ? h.start + ' · ' : ''}${durTxt(h.dur || 30)} · ${h.days.length === 7 ? 'каждый день' : h.days.map(d => WD[d]).join(', ')}</div></div><button class="more" data-act="editItem" aria-label="Изменить">${ICON.dots}</button></div>`).join('') || '<div class="panel empty">Зарядка в 7:00, чтение перед сном… Создай дело и выбери «Повтор».</div>'}</div></div>
  </div>`;
  if (m === 'day') setTimeout(() => $('.day.on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }), 60);
}
const scopeRow = t => `<div class="row-item ${t.done ? 'done' : ''}" data-kind="task" data-id="${t.id}" data-day=""><button class="check" data-act="toggle" aria-label="Сделано">${CHECK}</button><div class="b"><div class="tt">${esc(t.title)}</div></div><button class="more" data-act="editItem" aria-label="Изменить">${ICON.dots}</button></div>`;

const HORIZONS = { month: 'месяц', year: 'год', '5y': '5 лет', life: 'жизнь' };
function vDreams() {
  const list = S.dreams.slice().sort((a, b) => (b.main - a.main) || (!!a.doneAt - !!b.doneAt));
  app.innerHTML = `<div class="view">${band('dreams', 'доска мечты', 'Мечты')}<div style="height:16px"></div>
    ${list.length ? `<div class="board">${list.map(d => { const done = d.steps.filter(s => s.done).length; const pct = d.steps.length ? done / d.steps.length * 100 : (d.doneAt ? 100 : 0); const ar = d.coverAr ? Math.max(.6, Math.min(1.4, d.coverAr)) : .8;
      return `<button class="dcard" data-act="openDream" data-id="${d.id}">
        ${d.cover ? `<img class="img" data-photo="${esc(d.cover)}" alt="" style="--ar:${ar}">` : `<div class="img" style="--ar:${ar}"></div>`}
        ${d.main && !d.doneAt ? '<span class="star">Главная</span>' : d.doneAt ? '<span class="star">Сбылась</span>' : ''}
        <div class="cap"><b>${esc(d.title)}</b><small>${d.price ? esc(d.price) + ' · ' : ''}${d.deadline ? `${daysTo(d.deadline)} ${plural(daysTo(d.deadline), 'день', 'дня', 'дней')}` : HORIZONS[d.horizon] || ''}</small></div>
        <div class="bar"><i style="width:${pct}%"></i></div></button>`; }).join('')}</div>`
    : `<div class="panel empty"><b>Повесь сюда то, ради чего стараешься</b>Машина, квартира с видом на море, поездка в Дубай. Добавь фото — и каждый пропуск будет стоить тебе цвета этой картинки.</div>`}
    <button class="btn gold block" data-act="newDream" style="margin-top:14px">${ICON.plus} Новая мечта</button></div>`;
}

function contract(p) {
  return `<div class="contract ${p.status}">
    ${p.status === 'kept' ? '<span class="stamp kept">Исполнено</span>' : p.status === 'broken' ? '<span class="stamp broken">Нарушено</span>' : ''}
    <div class="lbl">Обязательство</div>
    <div class="txt">${esc(p.text)}</div>
    <div class="sign"><span>${p.to && p.to !== 'себе' ? 'Перед: ' + esc(p.to) : 'Перед собой'}</span><span>${p.due ? 'Срок: ' + esc(fmtShort(p.due)) : 'Без срока'}</span></div>
    <div class="acts">${p.status === 'active' ? `<button class="btn sm ok" data-act="keep" data-id="${p.id}">Сдержал</button><button class="btn sm" data-act="break" data-id="${p.id}">Не сдержал</button><button class="btn sm" data-act="editPromise" data-id="${p.id}" aria-label="Изменить">${ICON.dots}</button>` : `<button class="btn sm" data-act="reopen" data-id="${p.id}">Вернуть</button><button class="btn sm" data-act="delPromise" data-id="${p.id}">Удалить</button>`}</div>
  </div>`;
}
function vWord() {
  const act = S.promises.filter(p => p.status === 'active').sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const old = S.promises.filter(p => p.status !== 'active').sort((a, b) => (b.closedAt || 0) - (a.closedAt || 0));
  const hon = honesty(); const kept = S.promises.filter(p => p.status === 'kept').length; const broken = S.promises.filter(p => p.status === 'broken').length;
  app.innerHTML = `<div class="view">${band('word', 'обещания', 'Слово')}<div style="height:16px"></div>
    <div class="panel score"><div class="big gold-text num">${hon === null ? '—' : hon + '%'}</div><div style="font-size:13px;color:var(--muted);line-height:1.55">${hon === null ? 'Твой рейтинг слова: сколько обещаний ты держишь.' : `Сдержано ${kept} из ${kept + broken}. ${hon >= 90 ? 'Твоему слову можно верить.' : hon >= 70 ? 'Неплохо. Но настоящие люди держат слово всегда.' : 'Обещай меньше — делай больше.'}`}</div></div>
    <div class="sec"><div class="sec-h"><h2>Действующие</h2><span class="aside">${act.length}</span></div>
    <div class="list" style="gap:14px">${act.map(contract).join('') || '<div class="panel empty">«Не играть после 22:00 всю неделю», «Вернуть долг Саше до пятницы»…</div>'}</div>
    <button class="btn gold block" data-act="newPromise" style="margin-top:14px">Подписать обещание</button></div>
    ${old.length ? `<div class="sec"><button class="btn line block" data-act="archive">${S.ui.archive ? 'Скрыть' : 'Показать'} архив · ${old.length}</button>${S.ui.archive ? `<div class="list" style="margin-top:14px;gap:14px">${old.map(contract).join('')}</div>` : ''}</div>` : ''}
  </div>`;
}

function vLounge() {
  const b = bank(); const st = b.st; const left = st.total - st.done;
  const week = S.sessions.filter(s => s.date >= addDays(today(), -6)); const weekMin = week.reduce((a, s) => a + s.used, 0);
  const got = postcardsOpen(); const all = window.DUBAI || [];
  app.innerHTML = `<div class="view">${band('lounge', b.open ? 'доступ открыт' : 'доступ закрыт', 'Лаунж')}<div style="height:16px"></div>
    <div class="panel wallet"><div class="big num" style="${b.open ? '' : 'color:var(--faint)'}">${b.open ? b.left : 0}</div><div style="flex:1;font-size:13px;color:var(--muted);line-height:1.5">${b.open ? 'минут отдыха на сегодня. Ты их заработал.' : !st.total ? 'Составь расписание на сегодня и выполни его — лаунж откроется.' : `Зажги ещё ${left} ${plural(left, 'этаж', 'этажа', 'этажей')} башни, чтобы войти.`}</div></div>
    <div class="sec"><div class="sec-h"><h2>Пропуска</h2><span class="aside">${S.rewards.length}</span></div>
    <div class="passes">${S.rewards.map((r, i) => `<button class="pass ${b.open && b.left > 0 ? '' : 'locked'}" data-act="useReward" data-id="${r.id}"><div class="ph" style="background-image:url('${img(passPhoto(r, i))}')"></div><div class="main"><div class="kicker">${b.open ? 'Lounge access' : 'Закрыто'}</div><div class="name">${esc(r.title)}</div><div class="sub">${r.url ? 'Откроется сразу' : 'Таймер отдыха'}</div></div><div class="stub"><b class="num">${r.minutes}</b><small>МИН</small></div></button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm" data-act="newReward">${ICON.plus} Свой пропуск</button><button class="btn sm line" data-act="pickReward">Изменить</button></div></div>
    <div class="sec"><div class="sec-h"><h2>Открытки Дубая</h2><span class="aside">${Math.min(got, all.length)} из ${all.length}</span></div>
      <div style="font-size:13px;color:var(--muted);margin:-4px 2px 12px">За каждый день, когда башня горит полностью, открывается новая открытка.</div>
      <div class="cards">${all.map((p, i) => i < got ? `<button class="pc" data-act="postcard" data-id="${p.id}"><img src="${img(p.id)}" alt="${esc(p.name)}" loading="lazy"><span class="no">№${i + 1}</span><span class="lbl">${esc(p.name)}</span></button>`
        : `<button class="pc locked" data-act="lockedCard" data-v="${i + 1 - got}"><img src="${img(p.id)}" alt="" loading="lazy"><span class="no">№${i + 1}</span><span class="lbl">Ещё ${i + 1 - got} ${plural(i + 1 - got, 'идеальный день', 'идеальных дня', 'идеальных дней')}</span></button>`).join('')}</div></div>
    <div class="sec"><div class="sec-h"><h2>Как зарабатываются минуты</h2></div><div class="panel" style="font-size:13.5px;line-height:1.8">
      Все этажи башни → <b class="accent-text">${S.settings.base} мин</b><br>Бонусное дело → <b class="accent-text">+${S.settings.perTask} мин</b><br>Шаг к мечте → <b class="accent-text">+10 мин</b></div></div>
    <div class="sec"><div class="sec-h"><h2>Неделя</h2><span class="aside">${weekMin} мин отдыха</span></div>
      <div class="stats"><div class="stat"><b class="num">${streak()}</b><span>серия</span></div><div class="stat"><b class="num">${Array.from({ length: 7 }, (_, i) => dayStats(addDays(today(), -i))).filter(s => s.open).length}/7</b><span>дней с башней</span></div><div class="stat"><b class="num">${Array.from({ length: 7 }, (_, i) => dayStats(addDays(today(), -i)).missed).reduce((a, x) => a + x, 0)}</b><span>упущено</span></div></div><button class="btn line block" style="margin-top:10px" data-act="summary" data-v="week">Подробные итоги недели</button></div>
    <div class="sec"><div class="panel" style="font-size:13px;line-height:1.6;color:var(--muted)"><b style="color:var(--text);font:400 20px var(--display);display:block;margin-bottom:4px">Хочешь, чтобы TikTok правда был закрыт?</b>Приложения не могут блокировать другие приложения — это умеет только айфон. Включи «Настройки → Экранное время → Лимиты приложений», поставь TikTok и YouTube на 1 минуту и попроси близкого человека придумать код. Открыл лаунж здесь — попроси ввести код.</div></div>
  </div>`;
}
function showPostcard(id) {
  const p = DX(id); const i = (window.DUBAI || []).indexOf(p); const el = document.createElement('div'); el.className = 'postcard';
  el.innerHTML = `<div class="inner"><img src="${img(p.id)}" alt=""><span class="stampmark">DUBAI<br>№${i + 1}</span><h3>${esc(p.name)}</h3><p>${esc(p.fact)}</p><small>${credit(p)}</small></div>`;
  el.addEventListener('click', () => el.remove()); document.body.appendChild(el);
}
// Фокус-режим: полноэкранный таймер на одно дело
let focusT = null;
function startFocus(kind, id, day) {
  const it = dayItems(day || today()).find(x => x.id === id); if (!it) return;
  const p = DX(TOD_INFO[TOD()].photo); const end = Date.now() + it.dur * 6e4;
  const el = document.createElement('div'); el.className = 'focus';
  el.innerHTML = `<div class="ph" style="background-image:url('${img(p.id)}')"></div><small>Фокус · ${durTxt(it.dur)}</small><h2>${esc(it.title)}</h2><div class="big num" id="fcClock"></div><div class="ring"><i id="fcBar"></i></div><div class="row"><button class="btn sea" data-fc="done">Сделано</button><button class="btn" data-fc="exit">Выйти</button></div>`;
  document.body.appendChild(el);
  const upd = () => { const ms = Math.max(0, end - Date.now()); $('#fcClock').textContent = `${pad(Math.floor(ms / 6e4))}:${pad(Math.floor(ms / 1000) % 60)}`; $('#fcBar').style.width = (100 - ms / (it.dur * 6e4) * 100) + '%'; if (!ms) { clearInterval(focusT); beep(); $('#fcClock').textContent = 'Время!'; } };
  upd(); focusT = setInterval(upd, 1000);
  el.addEventListener('click', e => { const a = e.target.closest('[data-fc]')?.dataset.fc; if (!a) return; clearInterval(focusT); if (a === 'done' && !it.done) { toggleItem(kind, id, day || today()); toast('Этаж зажжён'); } el.remove(); render(); });
}

// ============ Таймер отдыха ============
let tick = null, beeped = false;
function renderTimer() {
  const a = S.active; const root = $('#timerRoot');
  if (!a) { root.innerHTML = ''; clearInterval(tick); tick = null; return; }
  const r = S.rewards.find(x => x.id === a.rewardId) || { title: 'Отдых' };
  const ms = a.start + a.minutes * 6e4 - Date.now(); const over = ms <= 0;
  const html = `<div class="timer ${over ? 'over' : ''}"><div class="clock num">${over ? 'Время' : `${pad(Math.floor(ms / 6e4))}:${pad(Math.floor(ms / 1000) % 60)}`}</div><div class="grow">${over ? 'Отдых окончен. Вернись к мечте.' : esc(r.title)}</div>${!over && r.url ? `<a class="btn sm gold" href="${esc(r.url)}" target="_blank" rel="noopener">Открыть</a>` : ''}<button class="btn sm" data-act="stopTimer">${over ? 'Ок' : 'Стоп'}</button></div>`;
  if (!root.firstElementChild) root.innerHTML = html;
  else { const c = root.querySelector('.clock'); if (c && !over && !root.querySelector('.over')) c.textContent = `${pad(Math.floor(ms / 6e4))}:${pad(Math.floor(ms / 1000) % 60)}`; else root.innerHTML = html; }
  if (over && !beeped) { beeped = true; beep(); }
  if (!tick) tick = setInterval(renderTimer, 1000);
}
function startReward(id) {
  const r = S.rewards.find(x => x.id === id); if (!r) return; const b = bank(); const st = b.st;
  if (!b.open) { const left = st.total - st.done; return toast(st.total ? `Закрыто. Зажги ещё ${left} ${plural(left, 'этаж', 'этажа', 'этажей')}` : 'Сначала составь расписание на сегодня', true); }
  if (S.active) return toast('Сначала заверши текущий отдых');
  if (b.left <= 0) return toast('Минуты на сегодня закончились');
  const minutes = Math.min(r.minutes, b.left);
  S.active = { rewardId: r.id, start: Date.now(), minutes, date: today() }; beeped = false; save(); $('#timerRoot').innerHTML = ''; render();
  toast(`${r.title} · ${minutes} мин. Время пошло`);
  if (r.url) window.open(r.url, '_blank', 'noopener');
}
function stopTimer() { const a = S.active; if (!a) return; S.sessions.push({ rewardId: a.rewardId, date: a.date, used: Math.max(1, Math.min(a.minutes, Math.ceil((Date.now() - a.start) / 6e4))), start: a.start }); S.active = null; save(); render(); }
function beep() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .3, .6].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 660 + t * 300; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.16, c.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + .28); o.start(c.currentTime + t); o.stop(c.currentTime + t + .3); }); } catch (e) {} }

// ============ Салют ============
function fireworks() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#fx'), ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  const cols = ['#5dfbe6', '#ffffff', '#ffcf6a', '#ff7b57', '#6cb8ff'];
  const ps = [];
  const burst = (x, y) => { for (let i = 0; i < 70; i++) { const a = Math.random() * Math.PI * 2, s = (2 + Math.random() * 6) * dpr; ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: cols[i % cols.length] }); } };
  [[.3, .25, 0], [.7, .2, 350], [.5, .32, 700], [.22, .4, 1050], [.78, .38, 1300]].forEach(([x, y, t]) => setTimeout(() => burst(W * x, H * y), t));
  const t0 = performance.now();
  (function step(t) {
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .06 * dpr; p.vx *= .985; p.vy *= .985; p.life -= .011; if (p.life > 0) { ctx.globalAlpha = p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * dpr, 0, 7); ctx.fill(); } });
    if (t - t0 < 3800) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
  })(t0);
}

// ============ Итоги: день, неделя, месяц, год ============
const PERS = [['day', 'День'], ['week', 'Неделя'], ['month', 'Месяц'], ['year', 'Год']];
function periodRange(per, k) {
  const [y, m] = k.split('-').map(Number);
  if (per === 'week') { const s = weekStart(k); return [s, addDays(s, 6)]; }
  if (per === 'month') return [`${y}-${pad(m)}-01`, dkey(new Date(y, m, 0, 12))];
  if (per === 'year') return [`${y}-01-01`, `${y}-12-31`];
  return [k, k];
}
function shiftPeriod(per, k, n) {
  const [y, m] = k.split('-').map(Number);
  if (per === 'week') return addDays(k, 7 * n);
  if (per === 'month') return dkey(new Date(y, m - 1 + n, 1, 12));
  if (per === 'year') return `${y + n}-01-01`;
  return addDays(k, n);
}
const reviewKey = (per, k) => per === 'day' ? 'd' + k : per === 'week' ? 'w' + weekStart(k) : per === 'month' ? 'm' + k.slice(0, 7) : 'y' + k.slice(0, 4);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function periodTitle(per, k) {
  const [from, to] = periodRange(per, k); const t = today();
  if (per === 'day') return k === t ? 'Сегодня' : k === addDays(t, -1) ? 'Вчера' : cap(fmtDay(k));
  if (per === 'week') return from === weekStart(t) ? 'Эта неделя' : `${fmtShort(from)} — ${fmtShort(to)}`;
  if (per === 'month') return cap(`${MONTHS[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}`);
  return `${k.slice(0, 4)} год`;
}
function loungeOn(k) {
  const list = S.sessions.filter(s => s.date === k).map(s => ({ title: (S.rewards.find(r => r.id === s.rewardId) || { title: 'Отдых' }).title, min: s.used }));
  if (S.active?.date === k) list.push({ title: (S.rewards.find(r => r.id === S.active.rewardId) || { title: 'Отдых' }).title, min: Math.min(S.active.minutes, Math.ceil((Date.now() - S.active.start) / 6e4)) });
  return list;
}
function summarize(per, k) {
  const [from, to] = periodRange(per, k); const end = to < today() ? to : today();
  const cats = {}; const days = []; const notDone = [];
  let total = 0, done = 0, missed = 0, full = 0, planned = 0;
  const add = (cat, title, min) => { const c = cats[cat] ||= { min: 0, items: {} }; c.min += min; const key = title.trim().toLowerCase(); const it = c.items[key] ||= { title: title.trim(), min: 0, n: 0 }; it.min += min; it.n++; };
  for (let d = from; d <= end; d = addDays(d, 1)) {
    const items = dayItems(d); let work = 0, rest = 0;
    items.forEach(i => {
      total++; if (i.key) planned++;
      if (i.done) { done++; add(i.cat, i.title, i.dur); if (i.cat === 'rest') rest += i.dur; else work += i.dur; }
      else { if (i.missed && i.key) missed++; if (per === 'day') notDone.push(i); }
    });
    loungeOn(d).forEach(l => { add('rest', 'Лаунж: ' + l.title, l.min); rest += l.min; });
    if (dayStats(d).open) full++;
    days.push({ k: d, work, rest, done: items.filter(i => i.done).length, total: items.length });
  }
  const work = Object.entries(cats).filter(([c]) => c !== 'rest').reduce((a, [, c]) => a + c.min, 0);
  const rest = cats.rest?.min || 0;
  const inRange = ts => { if (!ts) return false; const d = dkey(new Date(ts)); return d >= from && d <= to; };
  const steps = S.dreams.reduce((n, g) => n + g.steps.filter(s => s.done && inRange(s.doneAt)).length, 0);
  const kept = S.promises.filter(p => p.status === 'kept' && inRange(p.closedAt)).length;
  const broken = S.promises.filter(p => p.status === 'broken' && inRange(p.closedAt)).length;
  const wks = new Set(); if (per !== 'day') for (let d = from; d <= to; d = addDays(d, 7)) wks.add(wkey(d));
  const goals = S.tasks.filter(t => (t.scope === 'week' && wks.has(t.period)) || (t.scope === 'month' && (per === 'month' ? t.period === from.slice(0, 7) : per === 'year' && !!t.period?.startsWith(from.slice(0, 4)))));
  return { per, from, to, end, cats, days, notDone, total, done, missed, full, planned, work, rest, steps, kept, broken, goals, counted: days.length };
}
const hasActivity = (per, k) => { const s = summarize(per, k); return s.total > 0 || s.rest > 0; };
function pendingReviews() {
  if (!S.settings.autoReview) return [];
  const t = today(); const late = nowMin() >= (toMin(S.settings.reviewAt) ?? 21 * 60);
  const dt = dparse(t); const out = [];
  const isLastOfMonth = addDays(t, 1).slice(5, 7) !== t.slice(5, 7);
  const cand = [
    ['day', late ? t : addDays(t, -1)],
    ['week', late && dt.getDay() === 0 ? t : addDays(weekStart(t), -1)],
    ['month', late && isLastOfMonth ? t : addDays(t.slice(0, 8) + '01', -1)],
    ['year', late && t.slice(5) === '12-31' ? t : addDays(t.slice(0, 4) + '-01-01', -1)],
  ];
  cand.forEach(([per, k]) => { if (!S.reviewed[reviewKey(per, k)] && hasActivity(per, k)) out.push([per, k]); });
  return out;
}
function showNextReview() {
  if (sheet || $('.focus') || $('.postcard') || $('.lightbox')) return;
  const p = pendingReviews()[0]; if (!p) return;
  S.reviewed[reviewKey(...p)] = Date.now(); save();
  openSheet('summary', { per: p[0], k: p[1], auto: true });
}

const PER_WORD = { day: ['день', 'дня'], week: ['неделю', 'недели'], month: ['месяц', 'месяца'], year: ['год', 'года'] };
const PREV_WORD = { day: 'вчера', week: 'на прошлой неделе', month: 'в прошлом месяце', year: 'в прошлом году' };
function summaryVerdict(s, prev) {
  if (!s.total && !s.rest) return 'Здесь пока пусто. Запланируй дела — и в конце будет что подвести.';
  const pct = s.total ? Math.round(s.done / s.total * 100) : 0;
  if (s.per === 'day') {
    if (s.planned && s.done >= s.total) return 'Идеальный день: сделано всё, что задумал. Так строятся башни.';
    if (pct >= 70) return 'Сильный день. Почти всё сделано — завтра добей до конца.';
    if (pct >= 40) return 'Половина пути. Завтра начни с самого трудного дела.';
    return s.rest > s.work ? 'Отдыха было больше, чем дел. Мечта сама себя не купит.' : 'День прошёл мимо плана. Завтра — новый шанс, не повторяй сегодняшний.';
  }
  if (prev && prev.work) { const d = s.work - prev.work; if (d > 0) return `Ты растёшь: на ${durTxt(d)} больше дел, чем ${PREV_WORD[s.per]}.`; if (d < 0) return `Меньше, чем ${PREV_WORD[s.per]}, на ${durTxt(-d)}. Пора вернуть темп.`; }
  return s.full ? `Башня горела полностью ${s.full} ${plural(s.full, 'день', 'дня', 'дней')}. Продолжай.` : 'Ни одного идеального дня. Начни с одного — завтра.';
}
function sumChart(s) {
  let bars;
  if (s.per === 'year') {
    bars = MONTHS.map((n, i) => { const ds = s.days.filter(d => +d.k.slice(5, 7) === i + 1); return { label: n.slice(0, 3), work: ds.reduce((a, d) => a + d.work, 0), rest: ds.reduce((a, d) => a + d.rest, 0), tip: cap(n) }; });
  } else {
    const [from, to] = [s.from, s.to]; bars = [];
    for (let d = from; d <= to; d = addDays(d, 1)) { const x = s.days.find(y => y.k === d) || { work: 0, rest: 0, future: true }; bars.push({ label: s.per === 'week' ? WD[dparse(d).getDay()] : String(dparse(d).getDate()), work: x.work, rest: x.rest, future: x.future, tip: cap(fmtShort(d)), k: d }); }
  }
  const max = Math.max(60, ...bars.map(b => b.work)); const best = bars.reduce((a, b) => b.work > a.work ? b : a, bars[0]);
  const dense = bars.length > 12;
  return `<div class="sum-chart ${dense ? 'dense' : ''}" role="img" aria-label="Время на дела по ${s.per === 'year' ? 'месяцам' : 'дням'}">
    ${bars.map((b, i) => `<button class="sb ${b.future ? 'future' : ''}" data-act="sumBar" data-t="${esc(`${b.tip}: ${b.work ? durTxt(b.work) + ' дел' : 'дел нет'}${b.rest ? ', отдых ' + durTxt(b.rest) : ''}`)}">
      ${b === best && b.work ? `<em class="num">${b.work >= 60 ? String(Math.round(b.work / 6) / 10).replace('.', ',') + ' ч' : b.work + ' м'}</em>` : ''}
      <i style="height:${b.work ? Math.max(4, b.work / max * 100) : 0}%"></i>
      <small>${!dense || i % 5 === 0 || i === bars.length - 1 ? b.label : ''}</small></button>`).join('')}</div>
    <div class="sum-note">Время на дела по ${s.per === 'year' ? 'месяцам' : 'дням'}, без отдыха. Нажми на столбик — подробности.</div>`;
}
function summaryHtml(d) {
  const s = summarize(d.per, d.k); const prevK = shiftPeriod(d.per, d.k, -1); const prev = summarize(d.per, prevK);
  const idx = PERS.findIndex(p => p[0] === d.per); const future = s.from > today();
  const canNext = shiftPeriod(d.per, d.k, 1) <= today() || periodRange(d.per, shiftPeriod(d.per, d.k, 1))[0] <= today();
  const photo = DX(d.per === 'day' ? TOD_INFO[TOD()].photo : d.per === 'week' ? 'marina' : d.per === 'month' ? 'burj-khalifa' : 'fountain');
  const diff = prev.work || s.work ? s.work - prev.work : null;
  const order = CATS.map(c => c.id).filter(id => s.cats[id]).sort((a, b) => (a === 'rest') - (b === 'rest') || s.cats[b].min - s.cats[a].min);
  const maxCat = Math.max(1, ...order.map(id => s.cats[id].min));
  const catRows = order.map(id => { const c = s.cats[id]; const items = Object.values(c.items).sort((a, b) => b.min - a.min);
    return `<div class="cat-row"><div class="cr-h"><i style="background:${catColor(id)}"></i><b>${esc(CAT(id).name)}</b><span class="num">${durTxt(c.min)}</span></div>
      <div class="cr-bar"><i style="width:${c.min / maxCat * 100}%;background:${catColor(id)}"></i></div>
      <div class="cr-items">${items.slice(0, 6).map(it => `<span>${esc(it.title)} <b class="num">${durTxt(it.min)}</b>${it.n > 1 && d.per !== 'day' ? ` <small>×${it.n}</small>` : ''}</span>`).join('')}${items.length > 6 ? `<span>и ещё ${items.length - 6}</span>` : ''}</div></div>`; }).join('');
  const word = PER_WORD[d.per];
  const lead = d.per === 'day' ? (d.k === today() ? 'Сегодня ты занимался делами' : 'В этот день ты занимался делами') : `За ${word[0]} ты занимался делами`;
  return `<div class="sum-hero"><div class="ph" style="background-image:url('${img(photo.id)}')"></div><div class="tx"><small>${d.auto ? 'Время подвести итоги' : 'Итоги'}</small><h3>${esc(periodTitle(d.per, d.k))}</h3></div></div>
    <div class="seg" style="margin-top:14px"><span class="pill" style="width:calc((100% - 8px) / 4);transform:translateX(${idx * 100}%)"></span>${PERS.map(([v, n]) => `<button class="${d.per === v ? 'on' : ''}" data-act="sumPer" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="row sum-nav"><button class="btn sm" data-act="sumNav" data-v="-1" aria-label="Раньше">‹</button><span>${d.per === 'day' ? esc(fmtShort(d.k)) : `${esc(fmtShort(s.from))} — ${esc(fmtShort(s.to))}`}</span><button class="btn sm" data-act="sumNav" data-v="1" aria-label="Позже" ${canNext ? '' : 'disabled'}>›</button></div>
    ${future ? '<div class="panel empty">Этот период ещё не наступил.</div>' : `
    <div class="sum-big"><small>${esc(lead)}</small><b class="num">${s.work ? durTxt(s.work) : '0 мин'}</b>
      ${diff !== null && prev.counted ? `<span class="delta ${diff >= 0 ? 'up' : 'down'}">${diff >= 0 ? '▲' : '▼'} ${durTxt(Math.abs(diff))} ${diff >= 0 ? 'больше' : 'меньше'}, чем ${PREV_WORD[d.per]}</span>` : ''}</div>
    <div class="stats sum-stats">
      <div class="stat"><b class="num">${s.done}<small>/${s.total}</small></b><span>сделано дел</span></div>
      <div class="stat"><b class="num">${s.rest ? durShort(s.rest) : '0'}</b><span>отдых</span></div>
      ${d.per === 'day' ? `<div class="stat ${s.missed ? 'bad' : ''}"><b class="num">${s.missed}</b><span>упущено</span></div>` : `<div class="stat"><b class="num">${s.full}<small>/${s.counted}</small></b><span>${plural(s.full, 'день', 'дня', 'дней')} с башней</span></div>`}
    </div>
    <p class="sum-verdict">${esc(summaryVerdict(s, prev))}</p>
    <div class="sec" style="margin-top:18px"><div class="sec-h"><h2>На что ушло время</h2><span class="aside">${durTxt(s.work + s.rest)}</span></div>
      ${catRows || '<div class="panel empty">Отметь сделанные дела — и тут появится, сколько времени ушло на учёбу, спорт, работу и отдых.</div>'}
      <div class="sum-note">Время считается по длительности отмеченных дел. Отдых — дела «Отдых» и таймер лаунжа.</div></div>
    ${d.per !== 'day' ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>По ${d.per === 'year' ? 'месяцам' : 'дням'}</h2></div>${sumChart(s)}</div>` : ''}
    ${s.notDone.length ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Не сделано</h2><span class="aside">${s.notDone.length}</span></div><div class="cr-items">${s.notDone.map(i => `<span class="${i.missed ? 'miss' : ''}">${esc(i.title)}</span>`).join('')}</div></div>` : ''}
    ${s.steps || s.kept || s.broken || s.goals.length ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Ещё</h2></div><div class="panel sum-more">
      ${s.goals.length ? `<div>Цели ${d.per === 'week' ? 'недели' : d.per === 'month' ? 'месяца' : 'года'}: <b class="num">${s.goals.filter(t => t.done).length} из ${s.goals.length}</b></div>` : ''}
      ${s.steps ? `<div>Шагов к мечте: <b class="num">${s.steps}</b></div>` : ''}
      ${s.kept || s.broken ? `<div>Слово: сдержано <b class="num">${s.kept}</b>, нарушено <b class="num">${s.broken}</b></div>` : ''}</div></div>` : ''}`}
    <div class="row" style="margin-top:20px">${d.per === 'day' && !future ? `<button class="btn sm" data-act="sumLog">${ICON.plus} Записать, чем занимался</button>` : ''}<span style="flex:1"></span><button class="btn gold" data-act="sheetClose">${d.auto ? 'Понял' : 'Закрыть'}</button></div>`;
}

// ============ Шторки ============
let sheet = null;
function openSheet(type, data = {}) { sheet = { type, data: JSON.parse(JSON.stringify(data || {})) }; renderSheet(); }
function closeSheet() { const bg = $('.sheet-bg'); const wasAuto = sheet?.type === 'summary' && sheet.data.auto; sheet = null; if (wasAuto) setTimeout(showNextReview, 700); if (!bg) return; bg.classList.add('closing'); setTimeout(() => { if (!sheet) $('#sheetRoot').innerHTML = ''; }, 280); }
const opt = (g, v, label, on) => `<button type="button" class="opt ${on ? 'on' : ''}" data-act="opt" data-g="${g}" data-v="${v}">${label}</button>`;
function readInputs() { if (!sheet) return; $$('#sheetRoot [id^="f"]').forEach(el => { sheet.data['_' + el.id] = el.value; }); }
function restoreInputs() { $$('#sheetRoot [id^="f"]').forEach(el => { const v = sheet.data['_' + el.id]; if (v !== undefined) el.value = v; }); }
const sheetBtns = (del) => `<div class="row end" style="margin-top:6px">${del ? '<button class="btn danger" data-act="sheetDelete">Удалить</button>' : ''}<span style="flex:1"></span><button class="btn line" data-act="sheetClose">Отмена</button><button class="btn gold" data-act="sheetSave">Сохранить</button></div>`;
function renderSheet(keep) {
  if (!sheet) return;
  const d = sheet.data; let html = '';
  if (sheet.type === 'task') {
    d.when ||= 'today'; d.repeat ||= 'none'; d.dur ||= 30; if (d.key === undefined) d.key = true;
    const scoped = ['week', 'month'].includes(d.when) && d.kind !== 'habit';
    const guess = CAT(guessCat(d._fTitle ?? d.title)).name;
    const catField = `<div class="field"><span>Сфера · для итогов</span><div class="opts">${opt('cat', '', `Авто · ${esc(guess)}`, !d.cat)}${CATS.map(c => opt('cat', c.id, esc(c.name), d.cat === c.id)).join('')}</div></div>`;
    if (d.log) {
      html = `<h3>Чем ты занимался?</h3>
      <label class="field"><span>Занятие</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: математика"></label>
      <div class="grid2"><label class="field"><span>Начало</span><input class="inp" type="time" id="fStart" value="${esc(d.start || '')}"></label>
        <div class="field"><span>Сколько</span><select class="inp" id="fDur">${[15, 30, 45, 60, 90, 120, 180, 240].map(m => `<option value="${m}" ${+d.dur === m ? 'selected' : ''}>${durTxt(m)}</option>`).join('')}</select></div></div>
      ${catField}
      <div style="font-size:12px;color:var(--muted);margin:-6px 2px 14px;line-height:1.55">Запишется как сделанное дело за ${esc(fmtShort(d.date || today()))} и попадёт в итоги.</div>
      ${sheetBtns(false)}`;
    } else
    html = `<h3>${d.id ? 'Изменить дело' : 'Новое дело'}</h3>
      <label class="field"><span>Что сделать</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: тренировка"></label>
      ${d.kind === 'habit' ? '' : `<div class="field"><span>Когда</span><div class="opts">${opt('when', 'today', 'Сегодня', d.when === 'today')}${opt('when', 'tomorrow', 'Завтра', d.when === 'tomorrow')}${opt('when', 'date', 'Дата', d.when === 'date')}${opt('when', 'week', 'На неделю', d.when === 'week')}${opt('when', 'month', 'На месяц', d.when === 'month')}</div>${d.when === 'date' ? `<input class="inp" type="date" id="fDate" value="${esc(d.date || today())}" style="margin-top:8px">` : ''}</div>`}
      ${scoped ? '' : `<div class="grid2"><label class="field"><span>Начало</span><input class="inp" type="time" id="fStart" value="${esc(d.start || '')}"></label>
        <div class="field"><span>Длительность</span><select class="inp" id="fDur">${[15, 30, 45, 60, 90, 120, 180, 240].map(m => `<option value="${m}" ${+d.dur === m ? 'selected' : ''}>${durTxt(m)}</option>`).join('')}</select></div></div>
        ${d.id && d.kind !== 'habit' ? '' : `<div class="field"><span>Повтор</span><div class="opts">${d.kind === 'habit' ? '' : opt('repeat', 'none', 'Один раз', d.repeat === 'none')}${opt('repeat', 'daily', 'Каждый день', d.repeat === 'daily')}${opt('repeat', 'weekdays', 'Будни', d.repeat === 'weekdays')}${opt('repeat', 'weekend', 'Выходные', d.repeat === 'weekend')}</div></div>`}
        <div class="field"><span>Вес</span><div class="opts">${opt('key', '1', 'Этаж башни — обязательно', d.key)}${opt('key', '0', `Бонус · +${S.settings.perTask} мин`, !d.key)}</div></div>
        ${catField}`}
      ${S.dreams.length && d.kind !== 'habit' ? `<label class="field"><span>Ради мечты</span><select class="inp" id="fDream"><option value="">—</option>${S.dreams.map(g => `<option value="${g.id}" ${d.dreamId === g.id ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select></label>` : ''}
      ${d.id && !scoped ? `<button class="btn sea block" data-act="focus" style="margin-bottom:12px">Фокус-режим · ${durTxt(+d.dur)}</button>` : ''}
      ${sheetBtns(!!d.id)}`;
  } else if (sheet.type === 'summary') {
    const own = pendingReviews().find(([per, k]) => per === d.per && reviewKey(per, k) === reviewKey(d.per, d.k));
    if (own) { S.reviewed[reviewKey(d.per, d.k)] = Date.now(); save(); }
    html = summaryHtml(d);
  } else if (sheet.type === 'dreamEdit') {
    d.horizon ||= 'year';
    html = `<h3>${d.id ? 'Изменить мечту' : 'Новая мечта'}</h3>
      <label class="field"><span>Мечта</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: Mercedes G-класс"></label>
      <label class="field"><span>Зачем она мне</span><input class="inp" id="fWhy" value="${esc(d.why || '')}" placeholder="Чтобы мама гордилась"></label>
      <div class="grid2"><label class="field"><span>Стоимость</span><input class="inp" id="fPrice" value="${esc(d.price || '')}" placeholder="15 млн ₽"></label>
      <label class="field"><span>Срок</span><input class="inp" type="date" id="fDeadline" value="${esc(d.deadline || '')}"></label></div>
      <div class="field"><span>Горизонт</span><div class="opts">${Object.entries(HORIZONS).map(([k, n]) => opt('horizon', k, 'На ' + n, d.horizon === k)).join('')}</div></div>
      ${d.id ? '' : `<label class="field"><span>Первые шаги — каждый с новой строки</span><textarea class="inp" id="fSteps" placeholder="Найти подработку&#10;Откладывать 20% с каждой зарплаты&#10;Сдать на права"></textarea></label>`}
      ${sheetBtns(!!d.id)}`;
  } else if (sheet.type === 'dream') {
    const g = S.dreams.find(x => x.id === d.id); if (!g) return closeSheet();
    const done = g.steps.filter(s => s.done).length; const pct = g.steps.length ? Math.round(done / g.steps.length * 100) : 0;
    html = `<div class="dhero">${g.cover ? `<img data-photo="${esc(g.cover)}" alt="">` : '<div class="ph"></div>'}<div class="fade"></div></div>
      <div class="eyebrow">${g.doneAt ? 'Мечта сбылась' : g.main ? 'Главная мечта' : 'Мечта'} · на ${HORIZONS[g.horizon] || 'год'}</div>
      <h3 style="margin-top:6px;font-size:32px">${esc(g.title)}</h3>
      ${g.why || g.price || g.deadline ? `<div style="color:var(--sand);font-size:13px;margin:-6px 0 16px;line-height:1.6">${g.why ? esc(g.why) + '<br>' : ''}${g.price ? 'Стоимость: ' + esc(g.price) : ''}${g.price && g.deadline ? ' · ' : ''}${g.deadline ? `срок ${esc(fmtShort(g.deadline))} (${daysTo(g.deadline)} ${plural(daysTo(g.deadline), 'день', 'дня', 'дней')})` : ''}</div>` : ''}
      <div class="field"><span>Фото · ${g.photos.length}</span><div class="gallery">${g.photos.map(p => `<button data-act="viewPhoto" data-p="${esc(p)}"><img data-photo="${esc(p)}" alt=""></button>`).join('')}<button class="add" data-act="addPhoto">+ Своё фото</button><button class="add" data-act="dubaiPick">+ Фото Дубая</button></div></div>
      <div class="field"><span>Шаги · ${pct}%</span><div class="bar2" style="margin-bottom:6px"><i style="width:${pct}%"></i></div>
        ${g.steps.map(s => `<div class="step ${s.done ? 'done' : ''}"><button class="check" data-act="toggleStep" data-s="${s.id}" aria-label="Шаг выполнен">${CHECK}</button><span>${esc(s.title)}</span>${s.done ? '' : `<button class="btn sm line" data-act="stepToday" data-s="${s.id}">На сегодня</button>`}</div>`).join('')}
        <form class="quick" data-form="step" style="margin-top:10px"><input name="t" placeholder="Следующий шаг" autocomplete="off"><button class="btn" type="submit" aria-label="Добавить шаг">${ICON.plus}</button></form></div>
      <div class="row" style="margin-top:8px">${!g.main && !g.doneAt ? '<button class="btn sm gold" data-act="makeMain">Сделать главной</button>' : ''}<button class="btn sm" data-act="editDream">Изменить</button><button class="btn sm" data-act="dreamDone">${g.doneAt ? 'Ещё не сбылась' : 'Сбылась!'}</button><span style="flex:1"></span><button class="btn sm line" data-act="sheetClose">Закрыть</button></div>`;
  } else if (sheet.type === 'dubaiPick') {
    html = `<h3>Фото Дубая</h3><div class="pickgrid">${(window.DUBAI || []).map(p => `<button data-act="pickDubai" data-id="${p.id}"><img src="${img(p.id)}" alt="" loading="lazy"><span>${esc(p.name)}</span></button>`).join('')}</div>
      <div class="row end" style="margin-top:14px"><button class="btn line" data-act="backToDream">Назад</button></div>`;
  } else if (sheet.type === 'promise') {
    d.toKind ||= d.to && d.to !== 'себе' ? 'other' : 'self';
    html = `<h3>${d.id ? 'Изменить обещание' : 'Подписать обещание'}</h3>
      <label class="field"><span>Я обещаю</span><textarea class="inp" id="fText" placeholder="Не играть после 22:00 всю неделю">${esc(d.text || '')}</textarea></label>
      <div class="field"><span>Перед кем</span><div class="opts">${opt('toKind', 'self', 'Перед собой', d.toKind === 'self')}${opt('toKind', 'other', 'Перед человеком', d.toKind === 'other')}</div>${d.toKind === 'other' ? `<input class="inp" id="fTo" value="${esc(d.to && d.to !== 'себе' ? d.to : '')}" placeholder="Мама, друг Саша…" style="margin-top:8px">` : ''}</div>
      <label class="field"><span>Срок</span><input class="inp" type="date" id="fDue" value="${esc(d.due || '')}"></label>
      ${sheetBtns(!!d.id)}`;
  } else if (sheet.type === 'reward') {
    d.minutes ||= 30;
    html = `<h3>${d.id ? 'Изменить пропуск' : 'Новый пропуск'}</h3>
      <label class="field"><span>Что</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Brawl Stars"></label>
      <label class="field"><span>Минут</span><input class="inp" type="number" inputmode="numeric" min="5" max="240" step="5" id="fMin" value="${d.minutes}"></label>
      <label class="field"><span>Ссылка, чтобы открыть сразу</span><input class="inp" id="fUrl" value="${esc(d.url || '')}" placeholder="https://www.tiktok.com/"></label>
      ${sheetBtns(!!d.id)}`;
  } else if (sheet.type === 'pickReward') {
    html = `<h3>Какой пропуск изменить?</h3><div class="list">${S.rewards.map(r => `<button class="row-item" style="text-align:left" data-act="editReward" data-id="${r.id}"><div class="b"><div class="tt">${esc(r.title)}</div><div class="sm">${r.minutes} мин</div></div><span style="color:var(--gold)">›</span></button>`).join('')}</div><div class="row end" style="margin-top:14px"><button class="btn line" data-act="sheetClose">Готово</button></div>`;
  } else if (sheet.type === 'settings') {
    const st = S.settings; d.tone ||= st.tone;
    html = `<h3>Настройки</h3>
      <label class="field"><span>Имя</span><input class="inp" id="fName" value="${esc(st.name)}" placeholder="Как тебя зовут"></label>
      <div class="grid2"><label class="field"><span>Минут за башню</span><input class="inp" type="number" inputmode="numeric" min="0" max="600" step="5" id="fBase" value="${st.base}"></label>
      <label class="field"><span>За бонусное</span><input class="inp" type="number" inputmode="numeric" min="0" max="120" id="fPer" value="${st.perTask}"></label></div>
      <div class="field"><span>Тон за пропуски</span><div class="opts">${opt('tone', 'hard', 'Жёсткий', d.tone === 'hard')}${opt('tone', 'soft', 'Мягкий', d.tone === 'soft')}</div></div>
      <div class="field"><span>Оформление</span><div class="opts">${opt('theme', 'auto', 'По времени суток', (d.theme || st.theme || 'auto') === 'auto')}${opt('theme', 'light', 'Всегда день', (d.theme || st.theme) === 'light')}${opt('theme', 'dark', 'Всегда ночь', (d.theme || st.theme) === 'dark')}</div></div>
      <div class="field"><span>Итоги дня сами</span><div class="opts">${opt('autoReview', '1', 'Показывать', (d.autoReview ?? (st.autoReview ? '1' : '0')) === '1')}${opt('autoReview', '0', 'Не показывать', (d.autoReview ?? (st.autoReview ? '1' : '0')) === '0')}</div>
        <div class="grid2" style="align-items:center"><input class="inp" type="time" id="fReviewAt" value="${esc(st.reviewAt || '21:00')}" aria-label="Время итогов"><div style="font-size:12px;color:var(--muted);line-height:1.45">Во сколько подводить итоги дня. Итоги недели — в воскресенье, месяца — в последний день.</div></div></div>
      <div class="field"><span>Резервная копия</span><div class="row"><button class="btn sm" data-act="backup">Скопировать копию</button><button class="btn sm" data-act="restore">Вставить копию</button></div>
        <div style="font-size:12px;color:var(--muted);line-height:1.55">Всё хранится внутри этой иконки. Удалишь иконку — всё сотрётся. Раз в неделю копируй копию в «Заметки». Фото в копию не входят.</div></div>
      ${sheetBtns(false)}
      <div class="field" style="margin-top:22px"><span>Фото Дубая</span><div class="credits">Фотографии с Wikimedia Commons по свободным лицензиям:<br>${(window.DUBAI || []).map(p => `${esc(p.name)} — ${esc(p.author)}, <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.license)}</a>`).join('<br>')}</div></div>`;
  } else if (sheet.type === 'restore') {
    html = `<h3>Вставить копию</h3><label class="field"><span>Текст копии</span><textarea class="inp" id="fBackup" rows="6"></textarea></label><div class="row end"><button class="btn line" data-act="sheetClose">Отмена</button><button class="btn gold" data-act="doRestore">Восстановить</button></div>`;
  }
  const exists = $('.sheet-bg');
  if (exists && keep) { exists.querySelector('.sheet').innerHTML = `<div class="grab"></div>${html}`; }
  else $('#sheetRoot').innerHTML = `<div class="sheet-bg" data-act="sheetBg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  restoreInputs(); hydratePhotos($('#sheetRoot'));
}
const DAYS_BY = { daily: [0, 1, 2, 3, 4, 5, 6], weekdays: [1, 2, 3, 4, 5], weekend: [0, 6] };
function sheetSave() {
  readInputs(); const d = sheet.data, t = sheet.type;
  if (t === 'task') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши, что нужно сделать', true);
    const start = d._fStart || '', dur = +(d._fDur || d.dur || 30);
    if (d.kind === 'habit' || (!d.id && d.repeat !== 'none' && !['week', 'month'].includes(d.when))) {
      const h = d.kind === 'habit' ? S.habits.find(x => x.id === d.id) : { id: uid(), from: today(), created: Date.now() };
      Object.assign(h, { title, start, dur, key: d.key, days: DAYS_BY[d.repeat] || DAYS_BY.daily, cat: d.cat || null });
      if (d.kind !== 'habit') { S.habits.push(h); toast('Привычка создана — будет появляться сама'); }
    } else {
      const task = d.id ? S.tasks.find(x => x.id === d.id) : { id: uid(), created: Date.now(), done: false };
      const scope = d.when === 'week' ? 'week' : d.when === 'month' ? 'month' : 'day';
      const date = d.when === 'today' ? today() : d.when === 'tomorrow' ? addDays(today(), 1) : d.when === 'date' ? (d._fDate || d.date || today()) : null;
      Object.assign(task, { title, scope, date, period: scope === 'week' ? wkey(today()) : scope === 'month' ? mkey() : null, key: scope === 'day' ? d.key : true, start: scope === 'day' ? start : '', dur, dreamId: d._fDream || null, cat: d.cat || null });
      if (d.log) Object.assign(task, { done: true, doneAt: Date.now(), key: false, logged: true });
      if (!d.id) S.tasks.push(task);
      if (d.back) { save(); render(); openSheet('summary', d.back); toast(`Записано: ${title} · ${durTxt(dur)}`); return; }
    }
  } else if (t === 'dreamEdit') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши мечту', true);
    const g = d.id ? S.dreams.find(x => x.id === d.id) : { id: uid(), created: Date.now(), steps: [], photos: [], cover: null, main: !S.dreams.some(x => x.main && !x.doneAt) };
    Object.assign(g, { title, why: (d._fWhy || '').trim(), price: (d._fPrice || '').trim(), deadline: d._fDeadline || '', horizon: d.horizon });
    if (!d.id) { (d._fSteps || '').split('\n').map(s => s.trim()).filter(Boolean).forEach(s => g.steps.push({ id: uid(), title: s, done: false })); S.dreams.unshift(g); }
    save(); render(); sheet = null; openSheet('dream', { id: g.id }); return;
  } else if (t === 'promise') {
    const text = (d._fText || '').trim(); if (!text) return toast('Напиши, что обещаешь', true);
    const p = d.id ? S.promises.find(x => x.id === d.id) : { id: uid(), created: Date.now(), status: 'active' };
    Object.assign(p, { text, to: d.toKind === 'other' ? ((d._fTo || '').trim() || 'другу') : 'себе', due: d._fDue || '' });
    if (!d.id) S.promises.unshift(p);
  } else if (t === 'reward') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши название', true);
    let url = (d._fUrl || '').trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    const r = d.id ? S.rewards.find(x => x.id === d.id) : { id: uid() };
    Object.assign(r, { title, minutes: Math.max(5, Math.min(240, parseInt(d._fMin, 10) || 30)), url });
    if (!d.id) S.rewards.push(r);
  } else if (t === 'settings') {
    Object.assign(S.settings, { name: (d._fName || '').trim(), base: Math.max(0, Math.min(600, parseInt(d._fBase, 10) || 0)), perTask: Math.max(0, Math.min(120, parseInt(d._fPer, 10) || 0)), tone: d.tone || 'hard', theme: d.theme || S.settings.theme || 'auto', reviewAt: d._fReviewAt || S.settings.reviewAt || '21:00', autoReview: d.autoReview ? d.autoReview === '1' : S.settings.autoReview });
  }
  save(); closeSheet(); render();
}
function sheetDelete() {
  const d = sheet.data, t = sheet.type;
  if (!d.confirmDel) { d.confirmDel = true; const b = $('[data-act="sheetDelete"]'); if (b) b.textContent = 'Точно удалить?'; return; }
  if (t === 'task' && d.kind === 'habit') { const h = S.habits.find(x => x.id === d.id); if (h) h.archived = true; }
  else if (t === 'task') S.tasks = S.tasks.filter(x => x.id !== d.id);
  else if (t === 'dreamEdit') { const g = S.dreams.find(x => x.id === d.id); g?.photos.forEach(p => Photos.del(p)); S.dreams = S.dreams.filter(x => x.id !== d.id); }
  else if (t === 'promise') S.promises = S.promises.filter(x => x.id !== d.id);
  else if (t === 'reward') { if (S.rewards.length <= 1) return toast('Нужен хотя бы один пропуск', true); S.rewards = S.rewards.filter(x => x.id !== d.id); }
  save(); closeSheet(); render();
}
function openItem(kind, id, day) {
  if (kind === 'habit') { const h = S.habits.find(x => x.id === id); return openSheet('task', { kind: 'habit', day: day || today(), id: h.id, title: h.title, start: h.start, dur: h.dur, key: h.key !== false, cat: h.cat || '', repeat: h.days.length === 7 ? 'daily' : h.days.length === 5 ? 'weekdays' : 'weekend' }); }
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  openSheet('task', { id: t.id, day: t.date, title: t.title, start: t.start, dur: t.dur, key: t.key !== false, cat: t.cat || '', dreamId: t.dreamId, when: t.scope === 'week' ? 'week' : t.scope === 'month' ? 'month' : t.date === today() ? 'today' : t.date === addDays(today(), 1) ? 'tomorrow' : 'date', date: t.date });
}

// Просмотр фото
function lightbox(pid) {
  const g = S.dreams.find(x => x.id === sheet?.data.id); const el = document.createElement('div'); el.className = 'lightbox';
  el.innerHTML = `<img data-photo="${esc(pid)}" alt=""><div class="row"><button class="btn sm gold" data-lb="cover">Сделать обложкой</button><button class="btn sm danger" data-lb="del">Удалить</button><button class="btn sm" data-lb="close">Закрыть</button></div>`;
  document.body.appendChild(el); hydratePhotos(el);
  el.addEventListener('click', async e => {
    const a = e.target.closest('[data-lb]')?.dataset.lb; if (!a && e.target !== el) return;
    if (a === 'cover' && g) { g.cover = pid; save(); toast('Обложка мечты обновлена'); }
    if (a === 'del' && g) { g.photos = g.photos.filter(p => p !== pid); if (g.cover === pid) g.cover = g.photos[0] || null; if (!pid.startsWith('img/')) await Photos.del(pid); save(); }
    el.remove(); renderSheet(true); render();
  });
}

// ============ События ============
document.addEventListener('click', e => {
  const tab = e.target.closest('.tab'); if (tab) { if (S.ui.tab !== tab.dataset.tab) { S.ui.tab = tab.dataset.tab; save(); render(); } return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, v = a.dataset.v, id = a.dataset.id;
  const item = a.closest('[data-kind]');
  switch (act) {
    case 'tab': S.ui.tab = v; save(); render(); break;
    case 'toggle': { e.stopPropagation(); toggleItem(item.dataset.kind, item.dataset.id, item.dataset.day || today()); if (sheet?.type === 'dream') renderSheet(true); render(); break; }
    case 'editItem': openItem(item.dataset.kind, item.dataset.id, item.dataset.day); break;
    case 'tapSlot': { const grid = a.parentElement; const y = e.clientY - grid.getBoundingClientRect().top; const m = Math.max(0, Math.round((+grid.dataset.h0 * 60 + y / (64 / 60)) / 15) * 15); const day = grid.dataset.day; openSheet('task', { start: fromMin(Math.min(m, 23 * 60 + 45)), when: day === today() ? 'today' : day === addDays(today(), 1) ? 'tomorrow' : 'date', date: day }); break; }
    case 'newTask': { const f = $('[data-form="day"]'); openSheet('task', { title: f?.t.value || '', start: f?.s.value || '' }); break; }
    case 'settings': openSheet('settings'); break;
    case 'useReward': startReward(id); break;
    case 'stopTimer': stopTimer(); break;
    case 'pickDay': S.ui.planDate = v; save(); render(); break;
    case 'openDay': S.ui.plan = 'day'; S.ui.planDate = v; save(); render(); break;
    case 'planMode': S.ui.plan = v; save(); render(); break;
    case 'weekNav': S.ui.weekOf = addDays(S.ui.weekOf, +v); save(); render(); break;
    case 'monthNav': { const [y, m] = S.ui.monthOf.split('-').map(Number); S.ui.monthOf = mkey(new Date(y, m - 1 + +v, 1)); save(); render(); break; }
    case 'newDream': openSheet('dreamEdit'); break;
    case 'openDream': openSheet('dream', { id }); break;
    case 'editDream': { const g = S.dreams.find(x => x.id === sheet.data.id); openSheet('dreamEdit', g); break; }
    case 'makeMain': { S.dreams.forEach(x => x.main = x.id === sheet.data.id); save(); renderSheet(true); render(); toast('Теперь это твоя главная мечта'); break; }
    case 'dreamDone': { const g = S.dreams.find(x => x.id === sheet.data.id); g.doneAt = g.doneAt ? null : Date.now(); if (g.doneAt) { g.main = false; fireworks(); toast('Мечта сбылась. Ты сделал это'); } save(); renderSheet(true); render(); break; }
    case 'addPhoto': $('#photoIn').click(); break;
    case 'dubaiPick': openSheet('dubaiPick', { id: sheet.data.id }); break;
    case 'backToDream': openSheet('dream', { id: sheet.data.id }); break;
    case 'pickDubai': { const g = S.dreams.find(x => x.id === sheet.data.id); if (g) { const pid = img(id); if (!g.photos.includes(pid)) g.photos.push(pid); if (!g.cover) { g.cover = pid; g.coverAr = DX(id).ar; } save(); render(); toast('Фото добавлено к мечте'); openSheet('dream', { id: g.id }); } break; }
    case 'summary': openSheet('summary', { per: v, k: a.dataset.k || today() }); break;
    case 'sumPer': sheet.data.per = v; renderSheet(true); break;
    case 'sumNav': { const nk = shiftPeriod(sheet.data.per, sheet.data.k, +v); if (periodRange(sheet.data.per, nk)[0] > today()) break; sheet.data.k = nk > today() && sheet.data.per === 'day' ? today() : nk; renderSheet(true); $('.sheet')?.scrollTo({ top: 0 }); break; }
    case 'sumBar': toast(a.dataset.t); break;
    case 'sumLog': { const b = { per: sheet.data.per, k: sheet.data.k }; openSheet('task', { log: true, when: 'date', date: sheet.data.k, back: b, dur: 60, key: false }); break; }
    case 'postcard': showPostcard(id); break;
    case 'lockedCard': toast(`Открытка откроется через ${v} ${plural(+v, 'идеальный день', 'идеальных дня', 'идеальных дней')}`); break;
    case 'focus': { const dd = sheet.data; closeSheet(); setTimeout(() => startFocus(dd.kind === 'habit' ? 'habit' : 'task', dd.id, dd.day), 200); break; }
    case 'viewPhoto': lightbox(a.dataset.p); break;
    case 'toggleStep': { const g = S.dreams.find(x => x.id === sheet.data.id); const s = g?.steps.find(x => x.id === a.dataset.s); if (s) { s.done = !s.done; s.doneAt = s.done ? Date.now() : null; const t = S.tasks.find(x => x.stepRef?.stepId === s.id); if (t) { t.done = s.done; t.doneAt = s.doneAt; } if (s.done) toast('Шаг к мечте сделан · +10 мин'); save(); renderSheet(true); render(); } break; }
    case 'stepToday': { const g = S.dreams.find(x => x.id === sheet.data.id); const s = g?.steps.find(x => x.id === a.dataset.s); if (!s) break; if (S.tasks.some(t => t.stepRef?.stepId === s.id && t.date === today())) { toast('Этот шаг уже в расписании на сегодня'); break; } S.tasks.push({ id: uid(), title: s.title, scope: 'day', date: today(), start: '', dur: 30, key: true, done: false, dreamId: g.id, stepRef: { dreamId: g.id, stepId: s.id }, created: Date.now() }); save(); render(); toast('Добавлено в сегодняшний день'); break; }
    case 'newPromise': openSheet('promise'); break;
    case 'editPromise': openSheet('promise', S.promises.find(p => p.id === id)); break;
    case 'keep': case 'break': { const p = S.promises.find(x => x.id === id); p.status = act === 'keep' ? 'kept' : 'broken'; p.closedAt = Date.now(); save(); render(); toast(act === 'keep' ? 'Слово сдержано' : 'Слово нарушено. Это запомнится.', act !== 'keep'); break; }
    case 'reopen': { const p = S.promises.find(x => x.id === id); p.status = 'active'; p.closedAt = null; save(); render(); break; }
    case 'delPromise': S.promises = S.promises.filter(x => x.id !== id); save(); render(); break;
    case 'archive': S.ui.archive = !S.ui.archive; save(); render(); break;
    case 'newReward': openSheet('reward'); break;
    case 'pickReward': openSheet('pickReward'); break;
    case 'editReward': openSheet('reward', S.rewards.find(r => r.id === id)); break;
    case 'opt': { readInputs(); const d = sheet.data, g = a.dataset.g; d[g] = g === 'key' ? v === '1' : v; if (g === 'when' && ['week', 'month'].includes(v)) d.repeat = 'none'; renderSheet(true); break; }
    case 'sheetSave': sheetSave(); break;
    case 'sheetDelete': sheetDelete(); break;
    case 'sheetClose': closeSheet(); break;
    case 'sheetBg': if (e.target === a) closeSheet(); break;
    case 'backup': { const txt = JSON.stringify(S); (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast('Копия скопирована — вставь её в «Заметки»')).catch(() => toast('Не получилось скопировать', true)); break; }
    case 'restore': openSheet('restore'); break;
    case 'doRestore': try { const j = JSON.parse($('#fBackup').value); if (!Array.isArray(j.tasks)) throw 0; S = Object.assign(fresh(), j); save(); closeSheet(); render(); toast('Данные восстановлены'); } catch (err) { toast('Это не похоже на копию', true); } break;
  }
});
$('#photoIn').addEventListener('change', async e => {
  const g = S.dreams.find(x => x.id === sheet?.data.id); const files = [...e.target.files]; e.target.value = '';
  if (!g || !files.length) return;
  toast('Загружаю фото…');
  for (const f of files.slice(0, 12)) { try { const { id, ar } = await Photos.add(f); g.photos.push(id); if (!g.cover) { g.cover = id; g.coverAr = ar; } } catch (err) { toast('Не получилось загрузить фото', true); } }
  save(); renderSheet(true); render(); toast('Фото добавлены');
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  const title = (f.t?.value || '').trim(); if (!title) return;
  const start = f.s?.value || ''; const kind = f.dataset.form;
  const base = { id: uid(), title, done: false, key: true, dur: 30, created: Date.now() };
  if (kind === 'day') S.tasks.push({ ...base, scope: 'day', date: today(), start });
  else if (kind === 'plan') S.tasks.push({ ...base, scope: 'day', date: S.ui.planDate, start });
  else if (kind === 'week') S.tasks.push({ ...base, scope: 'week', period: wkey(S.ui.weekOf) });
  else if (kind === 'month') S.tasks.push({ ...base, scope: 'month', period: S.ui.monthOf });
  else if (kind === 'step') { const g = S.dreams.find(x => x.id === sheet?.data.id); g?.steps.push({ id: uid(), title, done: false }); save(); renderSheet(true); $('[data-form="step"] input')?.focus(); return; }
  if (S.celebrated[today()] && !dayStats(today()).open) delete S.celebrated[today()];
  save(); render(); $(`[data-form="${kind}"] input`)?.focus();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const lb = $('.lightbox'); if (lb) lb.remove(); else if (sheet) closeSheet(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); setTimeout(showNextReview, 900); } });
// Каждую минуту: пропуски по времени, линия «сейчас», смена дня
let lastMin = nowMin(), lastDay = today();
setInterval(() => { if (today() !== lastDay) { lastDay = today(); S.ui.planDate = today(); render(); } else if (nowMin() !== lastMin) { lastMin = nowMin(); $$('[data-dxclock]').forEach(e => e.textContent = dubaiTime()); if (!sheet && !$('.focus') && ['day', 'plan'].includes(S.ui.tab)) render(); showNextReview(); } }, 20000);

render();
requestAnimationFrame(moveRunner);
setTimeout(showNextReview, 1200);
})();
