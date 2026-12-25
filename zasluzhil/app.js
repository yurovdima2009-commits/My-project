// «Заслужил» · Dubai Night — трекер дня.
// Расписание по времени → каждое дело зажигает этаж башни → все этажи горят → идеальный день, трофеи и открытки Дубая.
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
// День заканчивается не в полночь, а в settings.dayEnd (по умолчанию 04:00): 00:40 — это ещё вчерашний вечер.
const DAY_END = () => S?.settings?.dayEnd ?? 240;
const nowMin = () => { const d = new Date(); const m = d.getHours() * 60 + d.getMinutes(); return m < DAY_END() ? m + 1440 : m; };
const startMin = t => { const m = toMin(t); return m === null ? null : m < DAY_END() ? m + 1440 : m; };
const dayOf = ts => dkey(new Date(ts - DAY_END() * 6e4));
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const fmtDay = k => dparse(k).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = k => dparse(k).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const durShort = m => m >= 60 ? `${Math.floor(m / 60)}ч${m % 60 ? ' ' + (m % 60) + 'м' : ''}` : `${m}м`;
const durTxt = m => m >= 60 ? `${Math.floor(m / 60)} ч${m % 60 ? ' ' + (m % 60) + ' мин' : ''}` : `${m} мин`;
const today = () => dayOf(Date.now());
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
const fresh = () => ({
  tasks: [], school: {}, finish: {}, dreams: [], promises: [],
  celebrated: {}, trophies: null, sleep: {}, sleepNow: null,
  settings: { name: '', tone: 'hard', dayEnd: 240, sleepGoal: 8 },
  ui: { tab: 'day', plan: 'day', planDate: today(), weekOf: today(), monthOf: today().slice(0, 7), archive: false },
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || (window.ZS_PRESET ? JSON.stringify(window.ZS_PRESET) : '{}'))); } catch (e) { S = fresh(); }
S.settings = Object.assign(fresh().settings, S.settings); S.sleep ||= {}; Object.keys(S.sleep).forEach(k => { const r = S.sleep[k]; const m = r && r.bed && r.wake ? (toMin(r.wake) - toMin(r.bed) + 1440) % 1440 : 0; if (m < 15) { if (r?.naps?.length) { delete r.bed; delete r.wake; } else delete S.sleep[k]; } }); if ((S.settings.sleepGoal || 8) < 8) S.settings.sleepGoal = 8; S.ui = Object.assign(fresh().ui, S.ui);
// Перенос со старой версии: цели → мечты, время → начало
if (Array.isArray(S.goals)) { S.goals.forEach(g => S.dreams.push({ ...g, photos: [], cover: null, price: '', main: false })); delete S.goals; }
S.tasks.forEach(t => { if (t.time && !t.start) t.start = t.time; if (!t.dur) t.dur = 30; if (t.goalId && !t.dreamId) t.dreamId = t.goalId; if (t.stepRef?.goalId) t.stepRef.dreamId = t.stepRef.goalId; });
// Привычек больше нет: то, что уже было по дням, становится обычными делами, чтобы итоги и трофеи не изменились.
// Школа теперь пишется на каждый день: S.school['2026-12-25'] = { from: '08:30', to: '13:20' } или { off: true }
function migrate() {
  S.school ||= {}; S.finish ||= {}; const t = today();
  if (S.habits) {
    if (S.habits.length) try { localStorage.setItem(KEY + '_do_privychek', JSON.stringify(S)); } catch (e) {}
    const log = S.habitLog || {}, first = Object.keys(log).sort()[0] || t;
    S.habits.filter(h => !h.archived).forEach(h => {
      let k = h.from || first; if (k < addDays(t, -730)) k = addDays(t, -730);
      for (; k <= t; k = addDays(k, 1)) {
        if (!(h.days || []).includes(dparse(k).getDay())) continue; const done = !!log[k]?.[h.id], brk = S.habitBrk?.[k]?.[h.id];
        S.tasks.push({ id: `h_${h.id}_${k}`, title: h.title, scope: 'day', date: k, start: h.start || h.time || '', dur: h.dur || 30, key: h.key !== false, cat: h.cat || null, done, doneAt: done ? dparse(k).getTime() : null, created: h.created || Date.now(), ...(brk ? { brk } : {}) });
      }
    });
    delete S.habits; delete S.habitLog; delete S.habitBrk;
  }
  if (S.burj && S.burj.v !== 2) {
    const o = S.settings.school || { on: true, from: '08:00', to: '14:30', days: 5 };
    for (let k = S.burj.from; k <= t; k = addDays(k, 1)) { if (S.school[k]) continue; const wd = dparse(k).getDay(), off = S.burj.off?.[k];
      if (k < t) S.school[k] = o.on && !off && wd >= 1 && wd <= +o.days ? { from: o.from, to: o.to } : { off: true }; else if (off) S.school[k] = { off: true }; }
    delete S.burj.off; delete S.burj.seen; S.burj.v = 2;
  }
  if (S.studyNow) { const m = Math.floor((Date.now() - S.studyNow) / 6e4), b = new Date(S.studyNow);
    if (m >= 5 && m <= 240) S.tasks.push({ id: 'st_' + S.studyNow, title: 'Учёба', cat: 'study', scope: 'day', date: dkey(new Date(S.studyNow - DAY_END() * 6e4)), start: `${pad(b.getHours())}:${pad(b.getMinutes())}`, dur: m, done: true, doneAt: Date.now(), created: Date.now(), key: false, logged: true }); }
  delete S.studyNow; if (S.settings) { delete S.settings.school; delete S.settings.burjNorm; }
}
migrate();
if (S.ui.tab === 'lounge') S.ui.tab = 'trophy';
if (!['day', 'plan', 'dreams', 'word', 'trophy'].includes(S.ui.tab)) S.ui.tab = 'day';
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { checkTrophies(); } catch (e) {} try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Не удалось сохранить: память переполнена', true); } }, 120); };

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

// Перерывы внутри дела: { away, rest, other } в минутах
const BRK = [['away', 'Отходил'], ['rest', 'Отдыхал'], ['other', 'Другое']];
const brkSum = b => BRK.reduce((a, [id]) => a + (+b?.[id] || 0), 0);
const brkTxt = b => BRK.filter(([id]) => b?.[id]).map(([id, n]) => `${n.toLowerCase()} ${durTxt(b[id])}`).join(' · ');
function dayItems(k) {
  const items = S.tasks.filter(t => t.scope === 'day' && t.date === k).map(t => ({ kind: 'task', id: t.id, title: t.title, start: t.start || '', dur: t.dur || 30, key: t.key !== false, done: !!t.done, dreamId: t.dreamId, cat: itemCat(t), brk: t.brk }));
  // dur — сколько заняло всего, net — чистое время без перерывов
  items.forEach(i => { i.off = Math.min(brkSum(i.brk), i.dur); i.net = i.dur - i.off; i.missed = isMissed(i, k); });
  return items.sort((a, b) => (startMin(a.start) ?? 9999) - (startMin(b.start) ?? 9999));
}
function isMissed(i, k) {
  if (i.done) return false; const t = today();
  if (k < t) return true;
  if (k > t || !i.start) return false;
  return startMin(i.start) + i.dur < nowMin();
}
function dayStats(k) {
  const items = dayItems(k); const keys = items.filter(i => i.key);
  const done = keys.filter(i => i.done).length;
  return { items, total: keys.length, done, missed: items.filter(i => i.missed && i.key).length, pct: keys.length ? Math.round(done / keys.length * 100) : 0, open: keys.length > 0 && done === keys.length, bonusDone: items.filter(i => !i.key && i.done).length };
}
function streak() { let n = 0, k = today(); if (!dayStats(k).open) k = addDays(k, -1); for (let i = 0; i < 3650 && dayStats(k).open; i++) { n++; k = addDays(k, -1); } return n; }
const honesty = () => { const k = S.promises.filter(p => p.status === 'kept').length, b = S.promises.filter(p => p.status === 'broken').length; return k + b ? Math.round(k / (k + b) * 100) : null; };
const mainDream = () => S.dreams.find(d => d.main && !d.doneAt) || S.dreams.find(d => !d.doneAt) || null;
const daysTo = k => Math.ceil((dparse(k) - dparse(today())) / 864e5);

// ============ Дубай: время суток, фото, часы ============
const TOD = () => { const h = new Date().getHours(); return h < 5 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : h < 20 ? 'sunset' : 'night'; };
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
const TAB_PHOTO = { plan: 'marina', dreams: 'coast', word: 'al-fahidi', trophy: 'burj-al-arab-night' };
const postcardsOpen = () => Object.keys(S.celebrated).length;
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
  {
    const t = S.tasks.find(x => x.id === id); if (!t) return;
    t.done = !t.done; t.doneAt = t.done ? Date.now() : null; nowDone = t.done;
    if (t.stepRef) { const g = S.dreams.find(x => x.id === t.stepRef.dreamId); const s = g?.steps.find(x => x.id === t.stepRef.stepId); if (s) { s.done = t.done; s.doneAt = t.doneAt; } }
  }
  save();
  if (k === today()) {
    const st = dayStats(k);
    if (nowDone && st.open && !S.celebrated[k]) { S.celebrated[k] = Date.now(); save(); setTimeout(() => { fireworks(); toast('Все этажи горят. Идеальный день'); }, 350); }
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

// ============ Бурдж-Халифа: строится, пока время занято делом, и рушится в пустых промежутках ============
// Высота не хранится, а каждый раз считается по плану с S.burj.from — поэтому забытое дело можно дописать позже.
const BURJ = { floors: 163, perFloor: 15, dayFrom: 600, noInfo: 900, dayTo: '22:00', minGap: 15, skip: 5 };
const schoolAt = k => { const s = S.school[k]; return s && !s.off ? { a: toMin(s.from), b: toMin(s.to) } : null; };
const isWeekend = k => [0, 6].includes(dparse(k).getDay());
// Со скольки свободен: после школы; без школы — с 10:00 или как проснулся; школа не вписана — в будни с 15:00
function freeFrom(k) {
  const s = schoolAt(k); if (s) return s.b;
  const w = spanMin(S.sleep[k]) ? toMin(S.sleep[k].wake) : 0;
  return Math.max(!S.school[k] && !isWeekend(k) ? BURJ.noInfo : BURJ.dayFrom, w < 18 * 60 ? w : 0);
}
// Флажок «конец дня»: S.finish[день] = '23:00'. После него башня не рушится. Не поставил — берётся последний прошлый
const finishAt = k => S.finish[k] || S.finish[Object.keys(S.finish).filter(x => x < k).sort().pop()] || BURJ.dayTo;
function finishMin(k) { // лёг раньше флажка — день закончился тогда, когда лёг
  const f = startMin(finishAt(k)), n = S.sleep[addDays(k, 1)], bed = spanMin(n) ? startMin(n.bed) : 0;
  return bed >= 18 * 60 ? Math.min(f, bed) : f;
}
function burjDay(k) {
  const t = today(), isT = k === t, now = nowMin(), sc = schoolAt(k); let min = 0, loose = 0, live = null, forgot = null; const busy = [];
  const out = (st, dur) => sc && st !== null && dur > 0 ? 1 - Math.max(0, Math.min(sc.b, st + dur) - Math.max(sc.a, st)) / dur : 1; // часы в школе не строят
  dayItems(k).forEach(i => {
    const st = startMin(i.start), on = isT && !i.done && st !== null && st <= now && now < st + i.dur;
    if (!i.done && !on) { if (isT && st !== null && st + i.dur <= now && st + i.dur > freeFrom(k)) forgot = i; return; }
    const len = i.done ? i.dur : now - st; if (on) live = i;
    if (i.cat !== 'rest') min += len * i.net / i.dur * out(st, len);
    if (st === null) loose += i.net; else busy.push([st, st + len]);
  });
  (S.sleep[k]?.naps || []).forEach(n => busy.push([startMin(n.bed), startMin(n.bed) + spanMin(n)]));
  if (isT && S.sleepNow) busy.push([now - (Date.now() - S.sleepNow) / 6e4, now]);
  const from = freeFrom(k), a = k === S.burj.from ? Math.max(from, S.burj.at) : from, fin = finishMin(k), to = isT ? Math.min(now, fin) : k < t ? fin : a;
  const gaps = []; let p = a, tail = 0;
  busy.sort((x, y) => x[0] - y[0]).forEach(([x, y]) => { if (Math.min(x, to) - p >= BURJ.minGap) gaps.push([p, Math.min(x, to)]); p = Math.max(p, y); });
  tail = Math.max(0, to - p); if (tail >= BURJ.minGap) gaps.push([p, to]);
  const idle = Math.max(0, gaps.reduce((n, [x, y]) => n + y - x, 0) - loose);
  return { from, gaps, tail, live, forgot, idle, gain: min / BURJ.perFloor, loss: idle / 60 + (k < t && k > S.burj.from && !min ? BURJ.skip : 0) };
}
function burjInit() {
  if (S.burj) return; const t = today(); // старт: фундамент из уже сделанного, но не выше 100 этажей
  let past = 0; for (let k = addDays(t, -180); k < t; k = addDays(k, 1)) dayItems(k).forEach(i => { if (i.done && i.cat !== 'rest') past += i.net; });
  S.burj = { v: 2, from: t, at: nowMin(), base: Math.round(Math.min(100, Math.max(10, past / BURJ.perFloor))) }; save();
}
function burj() {
  burjInit(); const t = today(), n = nowMin(), sc = schoolAt(t);
  const cap = x => Math.min(BURJ.floors, Math.max(0, x)); let lv = S.burj.base, d;
  for (let k = S.burj.from; k <= t; k = addDays(k, 1)) { d = burjDay(k); lv = cap(lv + d.gain - d.loss); }
  d ||= burjDay(t);
  const state = sc && n >= sc.a && n < sc.b ? 'school' : d.live ? (d.live.cat === 'rest' ? 'rest' : 'build') : lv >= BURJ.floors ? 'done' : S.sleepNow ? 'sleep'
    : n < d.from ? (sc ? 'school' : S.school[t] ? 'early' : 'ask') : n >= finishMin(t) ? 'night' : d.tail >= BURJ.minGap ? 'fall' : d.tail > 0 || !d.gain ? 'grace' : 'safe';
  return { ...d, lv, n: Math.floor(lv + 1e-6), state };
}
const floorsTxt = n => `${n} ${plural(n, 'этаж', 'этажа', 'этажей')}`;
// Силуэт: ступени разной высоты вокруг стержня, как у настоящей башни. [сдвиг, ширина, высота]
const SLABS = [[-37, 9, .13], [29, 9, .18], [-31, 9, .25], [23, 9, .31], [-25, 9, .37], [17, 9, .43], [-19, 9, .49], [11.5, 9, .55], [-13.5, 9, .61], [6, 8, .67], [-8, 16, .74], [-5.5, 11, .82], [-3, 6, .89], [-1.4, 2.8, .95], [-.7, 1.4, 1]];
const burjSky = () => { const m = S.settings.theme || 'auto'; return m === 'light' ? 'day' : m === 'dark' ? 'night' : TOD(); };
function burjSvg(b) {
  const G = 250, H = 218, C = 160, y = G - H * b.lv / BURJ.floors, fall = b.state === 'fall', build = b.state === 'build', done = b.state === 'done', sky = burjSky();
  const slabs = SLABS.map(([x, w, h]) => `<rect x="${C + x}" y="${G - H * h}" width="${w}" height="${H * h + 12}" rx="${w / 2}"/>`).join('');
  const stars = sky === 'night' ? [[24, 92], [52, 60], [88, 102], [112, 40], [206, 34], [232, 78], [262, 104], [292, 86], [300, 130], [70, 132]].map(([x, q], n) => `<circle cx="${x}" cy="${q}" r="${n % 3 ? .8 : 1.3}"/>`).join('') : '';
  const orb = sky === 'night' ? '<circle cx="262" cy="150" r="11" class="orb"/>' : `<circle cx="${sky === 'sunset' ? 76 : 254}" cy="${sky === 'sunset' ? 214 : 150}" r="${sky === 'sunset' ? 20 : 13}" class="orb"/>`;
  const palm = (x, k) => `<g transform="translate(${x} ${G}) scale(${k} 1)"><path d="M0 1C1-7 0-13 2-19" class="trunk"/><path d="M2-19c-4-4-9-3-11 1 4-2 7-2 11-1 -3 1-6 4-6 8 3-4 5-6 6-8 1 3 4 5 7 8 0-4-3-7-7-8 4-1 8 0 10 2-1-5-6-6-10-2z" class="leaf"/></g>`;
  // Обломанный верх: неровный край, трещины вниз и погасшие окна под ним
  const broken = b.lv > 0 && (fall || (b.loss >= 1 && !build && !done)), J = [0, 9, 3, 13, 6, 1, 11, 4, 14, 7, 2, 10, 5, 12, 3];
  const edge = broken ? `<polygon points="${J.map((q, n) => `${(C - 42 + n * 6)},${(y + q).toFixed(1)}`).join(' ')} ${C + 42},300 ${C - 42},300" fill="#fff"/>` : `<rect y="${y}" width="320" height="${300 - y}" fill="#fff"/>`;
  const cracks = broken ? `<rect y="${y}" width="320" height="30" fill="url(#bjdark)"/><path class="crack ${fall ? 'glow' : ''}" d="M${C - 5} ${y + 2}l4 9-6 8 5 10-4 8 3 7M${C + 5} ${y + 8}l-4 8 5 7-3 9M${C - 17} ${y + 8}l4 8-3 7 4 6M${C + 18} ${y + 9}l-4 7 3 8"/>` : '';
  // Башня рассыпается в песок пустыни: струйки из облома, дюны у подножия и метка с отсчётом
  const f = b.lv / BURJ.floors, wide = SLABS.filter(q => q[2] > f - .001), L = C + Math.min(-1, ...wide.map(q => q[0])), R = C + Math.max(1, ...wide.map(q => q[0] + q[1]));
  const sand = fall && b.lv > 0 ? [[L + 1, 5], [L + (R - L) * .34, 9], [L + (R - L) * .7, 4], [R - 1, 8]].map(([x, q], n) => `<path class="sand" d="M${x.toFixed(1)} ${(y + q).toFixed(1)}V${G}"/><path class="grain g${n}" d="M${x.toFixed(1)} ${(y + q).toFixed(1)}V${G}"/>`).join('') : '';
  const dh = 7 + Math.min(17, b.loss * 1.6), dunes = b.loss >= 1 && !done ? `<path class="dune" d="M98 ${G}q20 ${-dh * .5} 32 ${-dh} q16 ${dh * .7} 30 ${dh * .75} q14 ${-dh * .1} 26 ${-dh * .6} q14 ${dh * .55} 36 ${dh * .85}z"/><path class="dune2" d="M130 ${G - dh}q16 ${dh * .7} 30 ${dh * .75} l-6 ${dh * .25}h-22q4 ${-dh * .5} -2 ${-dh}z"/>` : '';
  const ty = Math.max(126, Math.min(196, y + 4)), lead = fall && b.lv > 0 ? `<path class="lead" d="M${R + 3} ${y + 6}L${Math.max(R + 12, 206)} ${ty}H216"/><circle cx="${R + 3}" cy="${y + 6}" r="2.2" class="dot"/>` : '';
  const crane = build ? `<path class="crane" d="M${C + 4} ${y}V${y - 20}M${C - 14} ${y - 15}H${C + 32}M${C + 4} ${y - 20}L${C - 12} ${y - 15}M${C + 4} ${y - 20}L${C + 28} ${y - 15}M${C + 27} ${y - 15}v9"/>` : '';
  const jets = build || done ? `<g class="jets">${[-58, -46, -34, 34, 46, 58].map((x, n) => `<path d="M${C + x} 268q${x < 0 ? 5 : -5} ${-26 + (n % 3) * 5} ${x < 0 ? 11 : -11} 0"/>`).join('')}</g>` : '';
  return `<svg viewBox="0 0 320 300" class="sky-${sky}" role="img" aria-label="Бурдж-Халифа: ${b.n} из ${BURJ.floors} этажей">
    <defs><clipPath id="bjs">${slabs}</clipPath><clipPath id="bjl"><rect x="0" y="0" width="320" height="${G}"/></clipPath>
      <linearGradient id="bjsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="s1"/><stop offset=".55" class="s2"/><stop offset="1" class="s3"/></linearGradient>
      <linearGradient id="bjwater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="w1"/><stop offset="1" class="w2"/></linearGradient>
      <linearGradient id="bjg" x1="0" x2="1"><stop offset="0" class="g1"/><stop offset=".38" class="g2"/><stop offset="1" class="g3"/></linearGradient>
      <linearGradient id="bjdark" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0f2436" stop-opacity=".6"/><stop offset="1" stop-color="#0f2436" stop-opacity="0"/></linearGradient>
      <linearGradient id="bjr" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${G}" y2="300"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="bjh" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="300">${edge}</mask>
      <mask id="bjf" maskUnits="userSpaceOnUse" x="0" y="${G}" width="320" height="50"><rect x="0" y="${G}" width="320" height="50" fill="url(#bjr)"/></mask>
      <pattern id="bjw" width="9" height="11" patternUnits="userSpaceOnUse"><path d="M0 2.5h9M0 6.2h9M0 9.9h9" class="fl"/><g class="lit"><rect x="1" y="3.3" width="1.6" height="2"/><rect x="5.6" y="3.3" width="1.6" height="2" opacity=".55"/><rect x="3.2" y="7" width="1.6" height="2" opacity=".85"/><rect x="7.4" y="7" width="1.3" height="2" opacity=".4"/><rect x="1.6" y=".1" width="1.6" height="1.7" opacity=".5"/><rect x="6.2" y=".1" width="1.6" height="1.7"/></g></pattern></defs>
    <rect width="320" height="${G}" fill="url(#bjsky)"/><g class="stars">${stars}</g>${orb}
    <path class="far" d="M0 ${G}v-38h11v-18h9v28h13v-44l4-8 4 8v50h12v-26h14v36h13v-20h11v32zM229 ${G}v-30h12v-22h12v34h10v-50l5-9 5 9v44h13v-22h12v30h12v-16h10v32z"/>
    <path class="near" d="M0 ${G}v-20h16v-14h12v22h16v-12h14v16h20v8zM246 ${G}v-10h18v-15h13v17h12v-24h13v16h18v16z"/>
    <g clip-path="url(#bjl)"><rect width="320" height="${G}" clip-path="url(#bjs)" class="ghost"/>
      <g id="bjt" mask="url(#bjh)"><g fill="url(#bjg)" class="body">${slabs}</g><g clip-path="url(#bjs)"><rect width="320" height="${G}" fill="url(#bjw)"/>${[.16, .34, .52, .7].map(q => `<rect x="110" y="${G - H * q}" width="100" height="2.6" class="belt"/>`).join('')}${cracks}</g></g></g>
    ${build && b.lv < BURJ.floors ? `<rect y="${y - 1}" width="320" height="2.4" clip-path="url(#bjs)" class="edge"/>` : ''}${crane}
    <rect y="${G}" width="320" height="50" fill="url(#bjwater)"/><g mask="url(#bjf)"><use href="#bjt" transform="matrix(1 0 0 -1 0 ${2 * G})"/></g>
    <path class="wave" d="M34 263h38M104 272h26M186 266h34M244 276h42M60 285h52M172 288h36"/>${jets}
    <path class="bank" d="M0 ${G - 1}h320v3H0zM112 ${G - 4}h96v4h-96z"/>${palm(92, 1)}${palm(80, -.8)}${palm(230, -1)}${palm(243, .8)}${sand}${dunes}${lead}
    ${done ? `<circle cx="${C}" cy="${G - H}" r="7" class="halo"/><circle cx="${C}" cy="${G - H}" r="2.4" class="beacon"/>` : ''}</svg>`;
}
function burjCard() {
  const b = burj(), t = today(), free = fromMin(b.from);
  const next = Math.max(1, Math.ceil((b.n + 1 - b.lv) * BURJ.perFloor));
  const line = { build: b.live && (b.lv >= BURJ.floors ? 'Башня достроена до шпиля' : `Строится: «${esc(b.live.title)}». Новый этаж через ${next} мин`),
    rest: 'Отдых по плану — башня стоит', done: 'Достроена! Теперь удержи её', school: `Школа. Свободен с ${free} — тогда и начнётся стройка`, ask: 'Впиши, до скольки сегодня школа, — башня поймёт, когда ты свободен',
    sleep: 'Ты спишь — башня ждёт', night: `День закончен в ${fromMin(finishMin(t))} — башня стоит до завтра`, early: `Счёт времени начнётся в ${free}`, safe: 'Время занято делом — башня цела',
    fall: 'От башни остался один песок. Впиши дело — и начнёшь заново', grace: `Впиши, чем занят: через ${Math.max(1, Math.ceil(BURJ.minGap - b.tail))} мин начнёт рушиться` }[b.state];
  const up = Math.floor(b.gain + 1e-6), down = Math.floor(b.loss + 1e-6), gap = b.gaps[b.gaps.length - 1];
  const fill = gap ? `<button class="btn ${b.state === 'fall' ? 'gold' : 'sm line'}" data-act="fillGap" data-v="${t}" data-s="${Math.round(gap[0])}" data-e="${Math.round(gap[1])}">Вписать, что делал</button>` : '';
  const now = ['build', 'rest', 'school', 'sleep', 'ask'].includes(b.state) ? '' : `<button class="btn ${b.state === 'fall' ? 'sm line' : 'gold'}" data-act="planNow">Вписать дело на сейчас</button>`;
  return `<section class="burj ${b.state}"><div class="bj-h"><span class="eyebrow">Моя Бурдж-Халифа</span><button class="btn sm line" data-act="burjSet">Правила</button></div>
    <div class="bj-scene sc-${burjSky()}">${burjSvg(b)}<div class="bj-n"><b class="num">${b.n}</b><small>из ${BURJ.floors} этажей</small></div>
      <div class="bj-d">${up ? `<span class="up num">+${up}</span>` : ''}${down ? `<span class="dn num">−${down}</span>` : ''}${up || down ? '<small>сегодня</small>' : ''}</div>
      ${b.state === 'fall' && b.lv > 0 ? `<div class="bj-tag" style="top:${(Math.max(126, Math.min(196, 254 - 218 * b.lv / BURJ.floors)) / 3).toFixed(1)}%"><b>Рушится</b><small>−1 этаж через <span class="num">${Math.max(1, Math.ceil((b.lv - b.n) * 60 - 1e-6))} мин</span></small></div>` : ''}</div>
    ${b.state === 'fall' && b.lv > 0 ? '<div style="height:12px"></div>' : `<p class="bj-t">${line}</p>`}${b.forgot ? `<p class="bj-f">«${esc(b.forgot.title)}» не отмечено — это время считается пустым. Сделал? Поставь галочку в расписании.</p>` : ''}
    <div class="row">${b.state === 'ask' ? `<button class="btn gold" data-act="schoolEdit" data-v="${t}">Вписать школу</button>` : ''}${b.state === 'fall' ? fill + now : now + fill}<button class="btn sm line" data-act="finishEdit" data-v="${t}">🚩 Конец дня ${finishAt(t)}</button></div></section>`;
}
// Школа на конкретный день: только показывает, со скольки свободен, в итоги не идёт
function schoolRow(k) {
  const s = S.school[k];
  return `<div class="school"><div><b>${!s ? 'Школа не вписана' : s.off ? 'Без школы' : `Школа ${s.from}–${s.to}`}</b><small>${!s ? (k < today() ? 'на этот день' : 'впиши время или отметь, что её нет') : `свободен с ${fromMin(freeFrom(k))}`}</small></div>
    ${s ? '' : `<button class="btn sm line" data-act="schoolNone" data-v="${k}">Нет школы</button>`}<button class="btn sm ${s ? 'line' : 'gold'}" data-act="schoolEdit" data-v="${k}">${s ? 'Изменить' : 'Вписать'}</button></div>
    <div class="school"><div><b>🚩 Конец дня ${finishAt(k)}</b><small>после флажка башня не рушится</small></div><button class="btn sm line" data-act="finishEdit" data-v="${k}">Изменить</button></div>`;
}
// Что изменилось с прошлого раза: обвал, рост или достроенная башня
function burjNews() {
  const b = burj(), was = S.burj.seen; if (was === b.n) return;
  S.burj.seen = b.n; save();
  if (b.n >= BURJ.floors && !S.burj.doneAt) { S.burj.doneAt = Date.now(); save(); setTimeout(() => { fireworks(); toast('Бурдж-Халифа достроена. 163 этажа!', false, 4000); }, 400); return; }
  if (was === undefined) return;
  if (b.n < was) toast(`Минус ${floorsTxt(was - b.n)}`, false, 3200);
  else $('.burj')?.classList.add('grew');
}

// ============ Отрисовка ============
const app = $('#app');
let lastTab = null, keepScroll = null;
function render() {
  applyTheme();
  const tab = S.ui.tab; const entering = tab !== lastTab; lastTab = tab;
  const tl = $('.tl-scroll'); keepScroll = !entering && tl ? tl.scrollTop : null;
  ({ day: vDay, plan: vPlan, dreams: vDreams, word: vWord, trophy: vTrophies }[tab] || vDay)();
  app.firstElementChild?.classList.toggle('still', !entering);
  moveRunner(); hydratePhotos(app);
  const tl2 = $('.tl-scroll');
  if (tl2) { if (keepScroll !== null) tl2.scrollTop = keepScroll; else { tl2.style.scrollBehavior = 'auto'; tl2.scrollTop = Math.max(0, (tl2.dataset.focus || 0) - 90); tl2.style.scrollBehavior = ''; } }
  if (entering) window.scrollTo({ top: 0 });
  if (tab === 'day') burjNews();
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
  const sc = schoolAt(k); if (sc) { h0 = Math.min(h0, Math.floor(sc.a / 60)); h1 = Math.max(h1, Math.ceil(sc.b / 60)); }
  const fin = startMin(finishAt(k)); h0 = Math.min(h0, Math.floor(fin / 60)); h1 = Math.max(h1, Math.ceil((fin + 30) / 60));
  timed.forEach(i => { const s = startMin(i.start); h0 = Math.min(h0, Math.floor(s / 60)); h1 = Math.max(h1, Math.ceil((s + i.dur) / 60)); });
  h1 = Math.min(24 + Math.ceil(DAY_END() / 60), h1);
  const top = m => (m - h0 * 60) * PX;
  // раскладка пересечений по колонкам
  const sorted = timed.map(i => ({ ...i, s: startMin(i.start), e: startMin(i.start) + i.dur })).sort((a, b) => a.s - b.s);
  let cluster = [], clusterEnd = -1; const out = [];
  const flush = () => { const cols = []; cluster.forEach(it => { let c = cols.findIndex(end => end <= it.s); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = it.e; it.col = c; }); cluster.forEach(it => { it.cols = cols.length; out.push(it); }); cluster = []; };
  sorted.forEach(it => { if (it.s >= clusterEnd && cluster.length) flush(); cluster.push(it); clusterEnd = Math.max(clusterEnd, it.e); });
  if (cluster.length) flush();
  const nm = nowMin(); const isToday = k === today();
  const hours = Array.from({ length: h1 - h0 + 1 }, (_, i) => `<div class="tl-hour" style="top:${i * 64}px"><span>${pad((h0 + i) % 24)}:00</span></div>`).join('');
  const blocks = out.map(it => {
    const h = Math.max(28, it.dur * PX - 4); const short = h < 50;
    const now = isToday && !it.done && it.s <= nm && nm < it.e;
    const w = 100 / it.cols;
    return `<div class="slot ${it.done ? 'done' : ''} ${it.missed ? 'missed' : ''} ${now ? 'now' : ''} ${it.key ? '' : 'bonus'} ${short ? 'short' : ''}" data-kind="${it.kind}" data-id="${esc(it.id)}" data-day="${k}" data-act="editItem"
      style="top:${top(it.s) + 2}px;height:${h}px;left:calc(${it.col * w}% + 2px);width:calc(${w}% - 4px)">
      <button class="check" data-act="toggle" aria-label="${it.done ? 'Отменить' : 'Сделано'}">${CHECK}</button>
      <div class="bt">${esc(it.title)}</div><div class="bm">${it.start}–${fromMin(it.e)} · ${it.off ? `чистыми ${durTxt(it.net)}` : durTxt(it.dur)}${it.missed ? ' · упущено' : ''}${it.key ? '' : ' · бонус'}</div></div>`;
  }).join('');
  burjInit(); const gaps = k <= today() && k >= S.burj.from ? burjDay(k).gaps : [];
  const bg = (sc ? `<button class="tl-school" data-act="schoolEdit" data-v="${k}" style="top:${top(sc.a) + 1}px;height:${(sc.b - sc.a) * PX - 2}px"><b>Школа</b><small>${S.school[k].from}–${S.school[k].to} · свободен с ${S.school[k].to}</small></button>` : '')
    + gaps.map(([a, b]) => `<button class="tl-gap ${b - a < 40 ? 'short' : ''}" data-act="fillGap" data-v="${k}" data-s="${Math.round(a)}" data-e="${Math.round(b)}" style="top:${top(a) + 1}px;height:${(b - a) * PX - 2}px"><b>Пусто ${durTxt(Math.round(b - a))}</b><small>башня рушится · нажми и впиши, что делал</small></button>`).join('');
  const flag = `<button class="tl-flag" data-act="finishEdit" data-v="${k}" style="top:${top(fin)}px"><span>🚩 Конец дня ${finishAt(k)}</span></button>`;
  const focus = isToday ? top(nm) : (out[0] ? top(out[0].s) : top(9 * 60));
  return `<div class="timeline"><div class="tl-scroll" data-focus="${focus}"><div class="tl-grid" style="height:${(h1 - h0) * 64 + 16}px;margin-top:12px" data-h0="${h0}" data-day="${k}">
    <div class="tl-tap" data-act="tapSlot"></div>${hours}${bg}${isToday && nm >= h0 * 60 && nm <= h1 * 60 ? `<div class="tl-now" style="top:${top(nm)}px"></div>` : ''}${blocks}${flag}
  </div></div></div>`;
}
function untimedList(k) {
  const list = dayItems(k).filter(i => !i.start);
  if (!list.length) return '';
  return `<div class="sec"><div class="sec-h"><h2>Без времени</h2><span class="aside">${list.filter(i => i.done).length}/${list.length}</span></div><div class="list">${list.map(i => `
    <div class="row-item ${i.done ? 'done' : ''} ${i.missed ? 'missed' : ''}" data-kind="${i.kind}" data-id="${esc(i.id)}" data-day="${k}">
      <button class="check" data-act="toggle" aria-label="Сделано">${CHECK}</button>
      <div class="b"><div class="tt">${esc(i.title)}</div><div class="sm">${i.key ? 'для башни' : 'бонус'}${i.missed ? ' · упущено' : ''}</div></div>
      <button class="more" data-act="editItem" aria-label="Изменить">${ICON.dots}</button></div>`).join('')}</div></div>`;
}
const quickAdd = (form, ph) => `<form class="quick" data-form="${form}"><input name="t" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="done"><input name="s" type="time" aria-label="Время начала"><button class="btn gold" type="submit" aria-label="Добавить">${ICON.plus}</button></form>`;

const QUOTES = ['Дисциплина — это помнить, чего ты хочешь.', 'Город в пустыне построили люди, которые не ждали удобного момента.', 'Сначала дело. Потом — заслуженный отдых.', 'Мечта без расписания — просто желание.', 'Каждое сделанное дело — этаж твоей башни.'];

function vDay() {
  const k = today(); const st = dayStats(k); const d = mainDream();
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
  ${st.open ? `<button class="perfect" data-act="tab" data-v="trophy"><span>★</span>Все этажи горят — идеальный день</button>` : st.total ? `<div class="progress"><div class="bar2"><i style="width:${st.pct}%"></i></div><span class="sec-h" style="margin:0"><span class="aside">ещё ${left} до вершины</span></span></div>` : ''}
  ${burjCard()}
  ${(() => { const s = summarize('day', k); return `<button class="sum-mini" data-act="summary" data-v="day"><span class="sm-l"><small>Подвести итоги дня</small><b class="num">${s.work ? durTxt(s.work) : '0 мин'}</b> дел${s.cats.study ? ` · <b class="num">${durTxt(s.cats.study.min)}</b> учёбы` : ''}${s.rest ? ` · <b class="num">${durTxt(s.rest)}</b> отдыха` : ''}</span><span class="sm-cats">${CATS.filter(c => s.cats[c.id]).map(c => `<i style="background:${catColor(c.id)};flex:${s.cats[c.id].min}"></i>`).join('')}</span><span class="go">›</span></button>`; })()}
  ${sleepCard(k)}
  <div class="sec"><div class="sec-h"><h2>Расписание</h2><span class="aside">нажми на час — добавить</span></div>
    ${schoolRow(k)}${timeline(k)}
    ${quickAdd('day', 'Дело на сегодня')}
    <div class="row" style="margin-top:8px"><button class="btn sm line" data-act="newTask">Подробнее: длительность, сфера, бонус</button></div>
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
      ${schoolRow(sel)}${timeline(sel)}${quickAdd('plan', `Дело на ${fmtShort(sel)}`)}</div>${untimedList(sel)}`;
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

// ============ Сон ============
// Ночь записывается на день, в который ты проснулся: S.sleep['2026-12-09'] = { bed: '23:40', wake: '07:20' }
// Меньше 15 минут — это не сон, а случайное нажатие: такие записи не считаются
const spanMin = r => { if (!r || !r.bed || !r.wake) return 0; const m = (toMin(r.wake) - toMin(r.bed) + 1440) % 1440; return m >= 15 ? m : 0; };
// Дневной и любой другой сон сверх ночи: S.sleep[день].naps = [{ bed, wake }] — прибавляется к ночи
const napMin = r => (r?.naps || []).reduce((a, n) => a + spanMin(n), 0);
const sleepMin = r => spanMin(r) + napMin(r);
const sleepOverlap = (a, b) => { const A = spanMin(a), B = spanMin(b); if (!A || !B) return false; const x = toMin(a.bed), y = toMin(b.bed); return (y - x + 1440) % 1440 < A || (x - y + 1440) % 1440 < B; };
const isDayNap = r => { const b = toMin(r.bed); return b >= 10 * 60 && b < 20 * 60; };
const sleepTxt = r => [spanMin(r) ? `${r.bed}–${r.wake}` : '', ...(r?.naps || []).map(n => `ещё ${n.bed}–${n.wake}`)].filter(Boolean).join(', ');
const napSort = r => r.naps.sort((a, b) => (toMin(a.bed) - 240 + 1440) % 1440 - (toMin(b.bed) - 240 + 1440) % 1440);
// Проснулся: первая ночь записывается как ночь, всё остальное — плюсом к ней
function addSleep(k, x) {
  const r = S.sleep[k] ||= {}; const naps = (r.naps || []).filter(n => !sleepOverlap(n, x));
  if (isDayNap(x) || (spanMin(r) && !sleepOverlap(r, x))) { r.naps = [...naps, x]; napSort(r); return true; }
  S.sleep[k] = { bed: x.bed, wake: x.wake, ...(naps.length ? { naps } : {}) }; return false;
}
const sleepGoal = () => Math.max(8, S.settings.sleepGoal || 8) * 60;
function sleepNights(from, to) { const out = []; for (let k = from; k <= to; k = addDays(k, 1)) out.push({ k, r: S.sleep[k], min: sleepMin(S.sleep[k]), night: spanMin(S.sleep[k]) }); return out; }
function sleepAvg(list) { const has = list.filter(n => n.night); return has.length ? Math.round(has.reduce((a, n) => a + n.min, 0) / has.length) : 0; }
// Столбики по ночам с линией цели
function sleepBars(list, dense) {
  const goal = sleepGoal(); const max = Math.max(goal + 60, ...list.map(n => n.min)); const gy = 100 - goal / max * 100;
  return `<div class="slp-bars ${dense ? 'dense' : ''}"><span class="goal" style="top:calc(6px + (100% - 24px) * ${(gy / 100).toFixed(3)})"><em>${durShort(goal)}</em></span>${list.map((n, i) => `<button class="sb2 ${n.min && n.min < goal ? 'low' : ''}" data-act="sumBar" data-t="${esc(`Ночь на ${fmtShort(n.k)}: ${n.min ? `${durTxt(n.min)} (${sleepTxt(n.r)})` : 'не записано'}`)}">
    <i style="height:${n.min ? Math.max(4, n.min / max * 100) : 0}%"></i><small>${!dense || i % 5 === 0 || i === list.length - 1 ? (dense ? dparse(n.k).getDate() : WD[dparse(n.k).getDay()]) : ''}</small></button>`).join('')}</div>`;
}
// Во сколько лёг и встал: каждая ночь — полоска на шкале от вечера до утра
const relMin = t => { const m = toMin(t); return m < 12 * 60 ? m + 1440 : m; };
function sleepTimes(list) {
  const has = list.filter(n => n.night); if (!has.length) return null;
  const bed = Math.round(has.reduce((a, n) => a + relMin(n.r.bed), 0) / has.length);
  const wake = Math.round(has.reduce((a, n) => a + relMin(n.r.bed) + n.night, 0) / has.length);
  return { bed: fromMin(bed % 1440), wake: fromMin(wake % 1440) };
}
function sleepGantt(list) {
  const has = list.filter(n => n.night); if (!has.length) return '';
  let A = Math.min(22 * 60, ...has.map(n => relMin(n.r.bed))), B = Math.max(32 * 60, ...has.map(n => relMin(n.r.bed) + n.night));
  A = Math.floor(A / 120) * 120; B = Math.ceil(B / 120) * 120; const W = B - A; const x = m => (m - A) / W * 100;
  const goal = sleepGoal(); const ticks = []; for (let m = A; m <= B; m += 120) ticks.push(m);
  return `<div class="gantt">${list.map(n => { const lbl = `${WD[dparse(n.k).getDay()]} ${dparse(n.k).getDate()}`;
      if (!n.night) return `<div class="gr empty"><span class="gl">${lbl}</span><div class="gt"></div><span class="gd">${n.min ? durShort(n.min) : '—'}</span></div>`;
      const b = relMin(n.r.bed); return `<button class="gr" data-act="sumBar" data-t="${esc(`Ночь на ${fmtShort(n.k)}: ${sleepTxt(n.r)} · ${durTxt(n.min)}`)}"><span class="gl">${lbl}</span>
        <div class="gt"><i class="${n.min < goal ? 'low' : ''}" style="left:${x(b)}%;width:${x(b + n.night) - x(b)}%"></i></div><span class="gd num">${durShort(n.min)}</span></button>`; }).join('')}
    <div class="gr axis"><span class="gl"></span><div class="gt">${ticks.map(m => `<small style="left:${x(m)}%">${pad(Math.floor(m / 60) % 24)}</small>`).join('')}${ticks.map(m => `<b style="left:${x(m)}%"></b>`).join('')}</div><span class="gd"></span></div></div>`;
}
function sleepCard(k) {
  const r = S.sleep[k]; const min = sleepMin(r); const goal = sleepGoal(); const week = sleepNights(addDays(k, -6), k); const avg = sleepAvg(week);
  const asleep = S.sleepNow; const night = spanMin(r);
  const naps = r?.naps?.length ? `<div class="naps">${r.naps.map((n, i) => `<button class="nap" data-act="napEdit" data-v="${k}" data-i="${i}">☀️ ${n.bed}–${n.wake} <b class="num">+${durTxt(spanMin(n))}</b></button>`).join('')}</div>` : '';
  const napBtn = `<button class="btn sm" data-act="napEdit" data-v="${k}">+ Дневной сон</button>`;
  let main;
  if (asleep) {
    const m = Math.max(0, Math.round((Date.now() - asleep) / 6e4)); const t = new Date(asleep);
    main = `<div class="slp-now"><small>Спишь с ${pad(t.getHours())}:${pad(t.getMinutes())}</small><b class="num">${durTxt(m)}</b></div>
      <div class="row"><button class="btn gold" data-act="wakeUp">☀️ Проснулся</button><button class="btn sm line" data-act="sleepCancel">Отмена</button></div>`;
  } else if (min) {
    main = `<div class="slp-main"><b class="num">${durTxt(min)}</b><span>${night ? `${naps ? `ночь ${durShort(night)} · ` : ''}${r.bed} → ${r.wake}` : 'ночь не записана'}</span></div>${naps}
      <div class="bar2 slp-goal"><i style="width:${Math.min(100, min / goal * 100)}%"></i></div>
      <div class="slp-sub">${min >= goal ? `Выспался — норма ${durShort(goal)} выполнена` : `До нормы ${durShort(goal)} не хватило ${durTxt(goal - min)}`}</div>
      <div class="row"><button class="btn sm" data-act="goSleep">🌙 Иду спать</button>${napBtn}<button class="btn sm line" data-act="sleepEdit" data-v="${k}">${night ? 'Изменить ночь' : 'Вписать ночь'}</button></div>`;
  } else {
    main = `<div class="slp-sub" style="margin:2px 0 10px">Как спал этой ночью?</div>
      <div class="row"><button class="btn sm gold" data-act="sleepEdit" data-v="${k}">Вписать сон</button><button class="btn sm" data-act="goSleep">🌙 Иду спать</button>${napBtn}</div>`;
  }
  return `<section class="slp"><div class="slp-h"><span class="eyebrow">Сон</span>${avg ? `<span class="aside">в среднем ${durShort(avg)} за неделю</span>` : ''}</div>${main}
    ${(() => { const tm = sleepTimes(week); return tm ? `${sleepGantt(week)}<div class="slp-sub" style="margin:10px 0 0">Ложишься в среднем в <b class="num">${tm.bed}</b>, встаёшь в <b class="num">${tm.wake}</b></div>` : ''; })()}</section>`;
}
function sleepSummary(s) {
  if (s.per === 'day') { const r = S.sleep[s.from]; const m = sleepMin(r); return m ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Сон</h2><span class="aside">${m >= sleepGoal() ? 'цель выполнена' : 'меньше цели'}</span></div><div class="dl">${[...(spanMin(r) ? [[r, 'Ночь перед этим днём']] : []), ...(r.naps || []).map(n => [n, 'Ещё сон'])].map(([n, t]) => `<div class="dl-r"><i style="background:var(--sky)"></i><span class="dl-w num">${n.bed}–${n.wake}</span><b>${t}</b><span class="num">${durTxt(spanMin(n))}</span></div>`).join('')}${r.naps?.length ? `<div class="dl-r"><i></i><span class="dl-w"></span><b>Всего сна</b><span class="num">${durTxt(m)}</span></div>` : ''}</div></div>` : ''; }
  const list = sleepNights(s.from, s.end); const has = list.filter(n => n.night); if (!has.length) return '';
  const avg = sleepAvg(list); const goal = sleepGoal(); const ok = has.filter(n => n.min >= goal).length;
  const debt = has.reduce((a, n) => a + Math.max(0, goal - n.min), 0);
  const best = has.reduce((a, n) => n.min > a.min ? n : a); const worst = has.reduce((a, n) => n.min < a.min ? n : a);
  return `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Сон</h2><span class="aside">${has.length} ${plural(has.length, 'ночь', 'ночи', 'ночей')}</span></div>
    <div class="stats"><div class="stat"><b class="num">${durShort(avg)}</b><span>в среднем</span></div><div class="stat"><b class="num">${ok}<small>/${has.length}</small></b><span>норма ${durShort(goal)}</span></div><div class="stat ${debt ? 'bad' : ''}"><b class="num">${debt ? durShort(debt) : '0'}</b><span>недосып</span></div></div>
    ${s.per === 'week' ? `<div class="panel" style="margin-top:8px">${sleepGantt(list)}</div>` : s.per === 'month' ? `<div class="panel" style="margin-top:8px">${sleepBars(list, true)}</div>` : ''}
    ${(() => { const tm = sleepTimes(list); return tm ? `<div class="sum-line" style="margin-top:8px">Ложился в среднем в <b class="num">${tm.bed}</b>, вставал в <b class="num">${tm.wake}</b></div>` : ''; })()}
    <div class="sum-line" style="margin-top:8px">Дольше всего: <b class="num">${durTxt(best.min)}</b> (${esc(fmtShort(best.k))}) · меньше всего: <b class="num">${durTxt(worst.min)}</b> (${esc(fmtShort(worst.k))})</div></div>`;
}

// ============ Трофеи: уровень, достижения, рекорды, город дней ============
const LEVELS = [[0, 'Турист'], [5, 'Гость города'], [15, 'Житель Дейры'], [40, 'Резидент'], [80, 'Владелец виллы'], [150, 'Инвестор'], [250, 'Миллионер'], [400, 'Шейх'], [600, 'Легенда Дубая']];
const ACH = [
  { id: 'first', icon: '🏗️', name: 'Первый этаж', desc: 'Сделать первое дело', ok: s => s.doneN >= 1 },
  { id: 'perfect', icon: '🌇', name: 'Идеальный день', desc: 'Зажечь всю башню', ok: s => s.perfect >= 1 },
  { id: 'week', icon: '🔥', name: 'Неделя огня', desc: '7 идеальных дней подряд', ok: s => s.bestStreak >= 7 },
  { id: 'month', icon: '💎', name: 'Месяц силы', desc: '30 идеальных дней подряд', ok: s => s.bestStreak >= 30 },
  { id: 'night', icon: '🦉', name: 'Ночная сова', desc: 'Закончить дело после полуночи', ok: s => s.night },
  { id: 'early', icon: '🌅', name: 'Ранняя пташка', desc: 'Сделать дело до 7 утра', ok: s => s.early },
  { id: 'deep', icon: '🎯', name: 'Глубокий фокус', desc: 'Одно дело на 3 часа и больше', ok: s => s.deep },
  { id: 'marathon', icon: '🏃', name: 'Марафон', desc: '5 часов дел за один день', ok: s => s.bestDay.min >= 300 },
  { id: 'study10', icon: '📚', name: 'Студент', desc: '10 часов учёбы', ok: s => s.study >= 600 },
  { id: 'study100', icon: '🎓', name: 'Профессор', desc: '100 часов учёбы', ok: s => s.study >= 6000 },
  { id: 'sport10', icon: '💪', name: 'Атлет', desc: '10 тренировок', ok: s => s.sportN >= 10 },
  { id: 'word5', icon: '🤝', name: 'Человек слова', desc: 'Сдержать 5 обещаний', ok: s => s.kept >= 5 },
  { id: 'burj', icon: '🏗️', name: 'Архитектор', desc: 'Достроить свою Бурдж-Халифу', ok: () => !!S.burj?.doneAt },
  { id: 'sleep7', icon: '😴', name: 'Режим', desc: '7 ночей подряд высыпаться', ok: s => s.sleepRun >= 7 },
  { id: 'step', icon: '✨', name: 'Мечтатель', desc: 'Сделать шаг к мечте', ok: s => s.steps >= 1 },
  { id: 'dream', icon: '🏆', name: 'Мечта сбылась', desc: 'Исполнить мечту', ok: s => s.dreamDone },
];
function lifeStats() {
  const t = today(); const set = new Set();
  S.tasks.forEach(x => { if (x.scope === 'day' && x.date) set.add(x.date); });
  let start = [...set].filter(k => k <= t).sort()[0] || t; if (start < addDays(t, -730)) start = addDays(t, -730);
  const st = { work: 0, study: 0, sportN: 0, doneN: 0, perfect: 0, bestStreak: 0, bestDay: { min: 0, k: null }, night: false, early: false, deep: false, days: {} };
  let run = 0;
  for (let k = start; k <= t; k = addDays(k, 1)) {
    const items = dayItems(k); let w = 0;
    items.forEach(i => {
      if (!i.done) return; st.doneN++;
      if (i.cat !== 'rest') { w += i.net; if (i.net >= 180) st.deep = true; }
      if (i.cat === 'study') st.study += i.net; if (i.cat === 'sport') st.sportN++;
      const sm = startMin(i.start); if (sm !== null) { if (sm + i.dur > 1440) st.night = true; if (sm < 7 * 60) st.early = true; }
    });
    st.work += w; st.days[k] = { w, done: items.filter(i => i.done).length, total: items.length };
    if (w > st.bestDay.min) st.bestDay = { min: w, k };
    const keys = items.filter(i => i.key); const open = keys.length > 0 && keys.every(i => i.done); st.days[k].open = open;
    if (open) { st.perfect++; run++; st.bestStreak = Math.max(st.bestStreak, run); } else if (k !== t) run = 0;
  }
  st.kept = S.promises.filter(p => p.status === 'kept').length;
  st.steps = S.dreams.reduce((n, g) => n + g.steps.filter(x => x.done).length, 0);
  st.dreamDone = S.dreams.some(g => g.doneAt);
  let sr = 0; st.sleepRun = 0; Object.keys(S.sleep).sort().forEach((k, i, a) => { const ok = sleepMin(S.sleep[k]) >= sleepGoal(); sr = ok && i && a[i - 1] === addDays(k, -1) ? sr + 1 : ok ? 1 : 0; st.sleepRun = Math.max(st.sleepRun, sr); });
  return st;
}
const levelOf = min => { const h = min / 60; let i = 0; LEVELS.forEach(([need], j) => { if (h >= need) i = j; }); return i; };
// Новые трофеи и уровни — с салютом. В первый раз всё заработанное отмечается молча.
function checkTrophies() {
  const s = lifeStats(); const got = ACH.filter(a => a.ok(s)).map(a => a.id); const lv = levelOf(s.work);
  if (!S.trophies) { S.trophies = { _level: lv }; got.forEach(id => S.trophies[id] = Date.now()); return; }
  const fresh = got.filter(id => !S.trophies[id]); fresh.forEach(id => S.trophies[id] = Date.now());
  const up = lv > (S.trophies._level ?? 0); S.trophies._level = Math.max(lv, S.trophies._level ?? 0);
  if (fresh.length || up) setTimeout(() => { fireworks(); toast(up ? `Новый уровень: ${LEVELS[lv][1]}` : `Новый трофей: ${ACH.find(a => a.id === fresh[0]).icon} ${ACH.find(a => a.id === fresh[0]).name}`, false, 3600); }, 600);
}
function skyline(s) {
  const n = 14, W = 340, H = 150, gap = 5, bw = (W - gap * (n - 1)) / n, base = H - 16;
  const days = Array.from({ length: n }, (_, i) => addDays(today(), i - n + 1));
  const max = Math.max(120, ...days.map(k => s.days[k]?.w || 0));
  return `<svg class="skyline" viewBox="0 0 ${W} ${H}" role="img" aria-label="Твой город за 14 дней: высота дома — время на дела">${days.map((k, i) => {
    const d = s.days[k] || { w: 0, done: 0, total: 0 }; const x = i * (bw + gap); const h = d.w ? 14 + d.w / max * (base - 34) : 6; const y = base - h;
    const rows = Math.max(0, Math.floor((h - 8) / 9)); const lit = d.total ? Math.round(rows * 2 * d.done / d.total) : 0; let win = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) { const idx = r * 2 + c; win += `<rect x="${x + 3 + c * ((bw - 8) / 2 + 2)}" y="${base - 8 - (r + 1) * 9 + 3}" width="${(bw - 8) / 2}" height="4" rx="1" class="${idx < lit ? 'lw' : 'dw'}"/>`; }
    return `<g data-act="skyDay" data-t="${esc(`${cap(fmtShort(k))}: ${d.w ? durTxt(d.w) + ' дел' : 'дел нет'}${d.total ? `, сделано ${d.done} из ${d.total}` : ''}${d.open ? ' · идеальный день' : ''}`)}">
      <rect x="${x}" y="0" width="${bw}" height="${H}" fill="transparent"/>
      ${d.open ? `<path d="M${x + bw / 2} ${y - 16}L${x + bw / 2 + 2} ${y}h-4z" class="spire"/><circle cx="${x + bw / 2}" cy="${y - 17}" r="2" class="lw"/>` : ''}
      <rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" class="bld ${k === today() ? 'now' : ''}"/>${win}
      <text x="${x + bw / 2}" y="${H - 3}" text-anchor="middle">${WD[dparse(k).getDay()]}</text></g>`; }).join('')}
    <line x1="0" y1="${base}" x2="${W}" y2="${base}" class="ground"/></svg>`;
}
function vTrophies() {
  const s = lifeStats(); const lv = levelOf(s.work); const next = LEVELS[lv + 1]; const hours = s.work / 60;
  const pct = next ? (hours - LEVELS[lv][0]) / (next[0] - LEVELS[lv][0]) * 100 : 100;
  const got = postcardsOpen(); const all = window.DUBAI || []; const ach = ACH.map(a => ({ ...a, on: a.ok(s) })); const nOn = ach.filter(a => a.on).length;
  app.innerHTML = `<div class="view">${band('trophy', 'уровень · трофеи · рекорды', 'Трофеи')}<div style="height:16px"></div>
    <div class="panel lvl"><div class="lvl-n"><small>ур.</small><b class="num">${lv + 1}</b></div><div class="lvl-b"><small>Твой статус в Дубае</small><b>${esc(LEVELS[lv][1])}</b>
      <div class="bar2"><i style="width:${Math.min(100, pct)}%"></i></div>
      <span>${next ? `ещё <b class="num">${durTxt(Math.max(1, Math.ceil((next[0] - hours) * 60)))}</b> дел до «${esc(next[1])}»` : 'Высший уровень. Ты легенда.'}</span></div></div>
    <div class="sec"><div class="sec-h"><h2>Твой город</h2><span class="aside">14 дней</span></div>
      <div class="panel city">${skyline(s)}</div>
      <div class="sum-note">Каждый день — дом: чем больше сделал, тем он выше. Идеальный день получает шпиль.</div></div>
    <div class="sec"><div class="sec-h"><h2>Рекорды</h2></div>
      <div class="stats"><div class="stat"><b class="num">${streak()}</b><span>серия</span></div><div class="stat"><b class="num">${s.bestStreak}</b><span>лучшая серия</span></div><div class="stat"><b class="num">${s.perfect}</b><span>идеальных дней</span></div>
      <div class="stat"><b class="num">${s.bestDay.min ? durShort(s.bestDay.min) : '—'}</b><span>лучший день</span></div><div class="stat"><b class="num">${durShort(s.study)}</b><span>учёбы всего</span></div><div class="stat"><b class="num">${s.doneN}</b><span>дел сделано</span></div></div></div>
    <div class="sec"><div class="sec-h"><h2>Достижения</h2><span class="aside">${nOn} из ${ach.length}</span></div>
      <div class="ach">${ach.map(a => `<button class="ac ${a.on ? 'on' : ''}" data-act="ach" data-t="${esc(`${a.name} — ${a.desc}${a.on ? ' · получено' : ''}`)}"><span class="ic">${a.on ? a.icon : '🔒'}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></button>`).join('')}</div></div>
    <div class="sec"><div class="sec-h"><h2>Открытки Дубая</h2><span class="aside">${Math.min(got, all.length)} из ${all.length}</span></div>
      <div style="font-size:13px;color:var(--muted);margin:-4px 2px 12px">За каждый идеальный день открывается новая открытка.</div>
      <div class="cards">${all.map((p, i) => i < got ? `<button class="pc" data-act="postcard" data-id="${p.id}"><img src="${img(p.id)}" alt="${esc(p.name)}" loading="lazy"><span class="no">№${i + 1}</span><span class="lbl">${esc(p.name)}</span></button>`
        : `<button class="pc locked" data-act="lockedCard" data-v="${i + 1 - got}"><img src="${img(p.id)}" alt="" loading="lazy"><span class="no">№${i + 1}</span><span class="lbl">Ещё ${i + 1 - got} ${plural(i + 1 - got, 'идеальный день', 'идеальных дня', 'идеальных дней')}</span></button>`).join('')}</div></div>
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
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function periodTitle(per, k) {
  const [from, to] = periodRange(per, k); const t = today();
  if (per === 'day') return k === t ? 'Сегодня' : k === addDays(t, -1) ? 'Вчера' : cap(fmtDay(k));
  if (per === 'week') return from === weekStart(t) ? 'Эта неделя' : `${fmtShort(from)} — ${fmtShort(to)}`;
  if (per === 'month') return cap(`${MONTHS[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}`);
  return `${k.slice(0, 4)} год`;
}
function summarize(per, k) {
  const [from, to] = periodRange(per, k); const end = to < today() ? to : today();
  const cats = {}; const brk = {}; const days = []; const notDone = [];
  let total = 0, done = 0, missed = 0, full = 0, planned = 0;
  const add = (cat, title, min) => { const c = cats[cat] ||= { min: 0, items: {} }; c.min += min; const key = title.trim().toLowerCase(); const it = c.items[key] ||= { title: title.trim(), min: 0, n: 0 }; it.min += min; it.n++; };
  for (let d = from; d <= end; d = addDays(d, 1)) {
    const items = dayItems(d); let work = 0, rest = 0;
    items.forEach(i => {
      total++; if (i.key) planned++;
      if (i.done) { done++; add(i.cat, i.title, i.net); BRK.forEach(([id]) => { if (i.brk?.[id]) brk[id] = (brk[id] || 0) + i.brk[id]; }); if (i.cat === 'rest') rest += i.net; else work += i.net; }
      else { if (i.missed && i.key) missed++; if (per === 'day') notDone.push(i); }
    });
    if (dayStats(d).open) full++;
    days.push({ k: d, work, rest, done: items.filter(i => i.done).length, total: items.length });
  }
  const work = Object.entries(cats).filter(([c]) => c !== 'rest').reduce((a, [, c]) => a + c.min, 0);
  const rest = cats.rest?.min || 0;
  const inRange = ts => { if (!ts) return false; const d = dayOf(ts); return d >= from && d <= to; };
  const steps = S.dreams.reduce((n, g) => n + g.steps.filter(s => s.done && inRange(s.doneAt)).length, 0);
  const kept = S.promises.filter(p => p.status === 'kept' && inRange(p.closedAt)).length;
  const broken = S.promises.filter(p => p.status === 'broken' && inRange(p.closedAt)).length;
  const wks = new Set(); if (per !== 'day') for (let d = from; d <= to; d = addDays(d, 7)) wks.add(wkey(d));
  const goals = S.tasks.filter(t => (t.scope === 'week' && wks.has(t.period)) || (t.scope === 'month' && (per === 'month' ? t.period === from.slice(0, 7) : per === 'year' && !!t.period?.startsWith(from.slice(0, 4)))));
  return { per, from, to, end, cats, days, notDone, total, done, missed, full, planned, work, rest, brk, steps, kept, broken, goals, counted: days.length };
}
const hasActivity = (per, k) => { const s = summarize(per, k); return s.total > 0 || s.rest > 0; };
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
      <small>${!dense || i % 5 === 0 || i === bars.length - 1 ? b.label : ''}</small></button>`).join('')}</div>`;
}
// Часы дня: круг на 24 часа, полночь сверху, каждое сделанное дело — дуга цвета своей сферы
function dayClock(k) {
  const C = 130, R1 = 104, R0 = 78, items = dayItems(k).filter(i => i.done && i.start);
  const pt = (m, r) => { const a = (m % 1440) / 1440 * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const arc = (m1, m2) => { const big = m2 - m1 > 720 ? 1 : 0; const [x1, y1] = pt(m1, R1), [x2, y2] = pt(m2, R1), [x3, y3] = pt(m2, R0), [x4, y4] = pt(m1, R0);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R1} ${R1} 0 ${big} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}A${R0} ${R0} 0 ${big} 0 ${x4.toFixed(1)} ${y4.toFixed(1)}Z`; };
  const segs = items.map(i => { const s = startMin(i.start); const e = s + Math.min(i.dur, 1439);
    return `<path d="${arc(s, e)}" fill="${catColor(i.cat)}" class="seg" data-act="sumBar" data-t="${esc(`${i.start}–${fromMin(e % 1440)} · ${i.title} · ${durTxt(i.net)}${i.off ? ` · перерывы ${durTxt(i.off)}` : ''}`)}"/>`; }).join('');
  const ticks = Array.from({ length: 24 }, (_, h) => { const [a, b] = pt(h * 60, R1 + 5), [c, d] = pt(h * 60, R1 + (h % 6 ? 9 : 13)); return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" class="tk ${h % 6 ? '' : 'big'}"/>`; }).join('');
  const labels = [0, 6, 12, 18].map(h => { const [x, y] = pt(h * 60, R1 + 24); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${pad(h)}</text>`; }).join('');
  let now = ''; if (k === today()) { const [x1, y1] = pt(nowMin(), R0 - 6), [x2, y2] = pt(nowMin(), R1 + 4); now = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="nowl"/>`; }
  const work = items.filter(i => i.cat !== 'rest').reduce((a, i) => a + i.net, 0);
  const first = items.length ? items.reduce((a, i) => startMin(i.start) < startMin(a.start) ? i : a) : null;
  const last = items.length ? items.reduce((a, i) => startMin(i.start) + i.dur > startMin(a.start) + a.dur ? i : a) : null;
  const cats = CATS.filter(c => items.some(i => i.cat === c.id));
  return `<div class="clock24"><svg viewBox="-12 -12 284 284" role="img" aria-label="Часы дня: когда ты делал дела">
      <circle cx="${C}" cy="${C}" r="${(R0 + R1) / 2}" class="ring" stroke-width="${R1 - R0}"/>${ticks}${labels}${segs}${now}
      <text x="${C}" y="${C - 4}" text-anchor="middle" class="cv">${work ? durShort(work) : '0'}</text><text x="${C}" y="${C + 18}" text-anchor="middle" class="cl">по часам</text></svg>
    ${first ? `<div class="clock-span">Начал в <b class="num">${first.start}</b> · закончил в <b class="num">${fromMin((startMin(last.start) + last.dur) % 1440)}</b></div>` : '<div class="clock-span">Отметь дела со временем — и они появятся на часах.</div>'}
    ${cats.length ? `<div class="legend">${cats.map(c => `<span><i style="background:${catColor(c.id)}"></i>${esc(c.name)}</span>`).join('')}</div>` : ''}</div>`;
}
// Когда ты продуктивнее: сколько минут дел пришлось на каждый час суток за период
function hourProfile(s) {
  const mins = Array(24).fill(0); const start = Math.floor(DAY_END() / 60);
  for (let k = s.from; k <= s.end; k = addDays(k, 1)) dayItems(k).forEach(i => {
    if (!i.done || !i.start || i.cat === 'rest') return; const a = startMin(i.start), b = a + i.dur;
    for (let h = Math.floor(a / 60); h * 60 < b; h++) mins[h % 24] += (Math.min(b, (h + 1) * 60) - Math.max(a, h * 60)) * i.net / i.dur;
  });
  mins.forEach((m, h) => { mins[h] = Math.round(m); });
  if (!mins.some(Boolean)) return '';
  const order = Array.from({ length: 24 }, (_, i) => (start + i) % 24); const max = Math.max(...mins);
  const peak = mins.indexOf(max);
  return `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Когда ты в ударе</h2><span class="aside">пик ${pad(peak)}:00–${pad((peak + 1) % 24)}:00</span></div>
    <div class="hp">${order.map((h, i) => `<button class="hb ${h === peak ? 'pk' : ''}" data-act="sumBar" data-t="${esc(`${pad(h)}:00–${pad((h + 1) % 24)}:00 · ${mins[h] ? durTxt(mins[h]) + ' дел' : 'пусто'}`)}"><i style="height:${mins[h] ? Math.max(4, mins[h] / max * 100) : 0}%"></i><small>${i % 4 === 0 ? pad(h) : ''}</small></button>`).join('')}</div></div>`;
}
function summaryHtml(d) {
  const s = summarize(d.per, d.k); const study = s.cats.study?.min || 0;
  const idx = PERS.findIndex(p => p[0] === d.per); const future = s.from > today();
  const canNext = periodRange(d.per, shiftPeriod(d.per, d.k, 1))[0] <= today();
  const photo = DX(d.per === 'day' ? TOD_INFO[TOD()].photo : d.per === 'week' ? 'marina' : d.per === 'month' ? 'burj-khalifa' : 'fountain');
  const order = CATS.map(c => c.id).filter(id => s.cats[id]).sort((a, b) => (a === 'rest') - (b === 'rest') || s.cats[b].min - s.cats[a].min);
  const maxCat = Math.max(1, ...order.map(id => s.cats[id].min));
  const catRows = order.map(id => { const c = s.cats[id]; const items = Object.values(c.items).sort((a, b) => b.min - a.min);
    return `<div class="cat-row"><div class="cr-h"><i style="background:${catColor(id)}"></i><b>${esc(CAT(id).name)}</b><span class="num">${durTxt(c.min)}</span></div>
      <div class="cr-bar"><i style="width:${c.min / maxCat * 100}%;background:${catColor(id)}"></i></div>
      <div class="cr-items">${items.map(it => `<span>${esc(it.title)} <b class="num">${durTxt(it.min)}</b>${it.n > 1 && d.per !== 'day' ? ` <small>×${it.n}</small>` : ''}</span>`).join('')}</div></div>`; }).join('');
  // День: что именно сделал, по порядку
  let doneList = '';
  if (d.per === 'day') {
    const rows = dayItems(d.k).filter(i => i.done).map(i => ({ s: startMin(i.start), when: i.start ? `${i.start}–${fromMin((startMin(i.start) + i.dur) % 1440)}` : '', title: i.title, cat: i.cat, min: i.net, off: i.off, kind: i.kind, id: i.id }));
    rows.sort((a, b) => (a.s ?? 9999) - (b.s ?? 9999));
    doneList = rows.length ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Что сделал</h2><span class="aside">нажми — изменить</span></div><div class="dl">${rows.map(r => `
      <div class="dl-r" data-act="editItem" data-kind="${r.kind}" data-id="${esc(r.id)}" data-day="${d.k}"><i style="background:${catColor(r.cat)}"></i><span class="dl-w num">${r.when || '—'}</span><b>${esc(r.title)}</b><span class="num">${durTxt(r.min)}${r.off ? `<small>перерыв ${durShort(r.off)}</small>` : ''}</span></div>`).join('')}</div></div>` : '';
  }
  return `<div class="sum-hero"><div class="ph" style="background-image:url('${img(photo.id)}')"></div><div class="tx"><small>Итоги</small><h3>${esc(periodTitle(d.per, d.k))}</h3></div></div>
    <div class="seg" style="margin-top:14px"><span class="pill" style="width:calc((100% - 8px) / 4);transform:translateX(${idx * 100}%)"></span>${PERS.map(([v, n]) => `<button class="${d.per === v ? 'on' : ''}" data-act="sumPer" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="row sum-nav"><button class="btn sm" data-act="sumNav" data-v="-1" aria-label="Раньше">‹</button><span>${d.per === 'day' ? esc(fmtShort(d.k)) : `${esc(fmtShort(s.from))} — ${esc(fmtShort(s.to))}`}</span><button class="btn sm" data-act="sumNav" data-v="1" aria-label="Позже" ${canNext ? '' : 'disabled'}>›</button></div>
    ${future ? '<div class="panel empty">Этот период ещё не наступил.</div>' : `
    <div class="sum-big"><small>Время на дела</small><b class="num">${s.work ? durTxt(s.work) : '0 мин'}</b>
      <span class="sum-line">Сделано <b class="num">${s.done} из ${s.total}</b>${s.rest ? ` · отдых <b class="num">${durTxt(s.rest)}</b>` : ''}${d.per !== 'day' ? ` · башня горела <b class="num">${s.full} ${plural(s.full, 'день', 'дня', 'дней')}</b>` : ''}</span>${brkSum(s.brk) ? `<span class="sum-line">Перерывы <b class="num">${durTxt(brkSum(s.brk))}</b>: ${brkTxt(s.brk)}</span>` : ''}</div>
    <div class="sum-study"><span><small>Из них учёба</small>${study ? `${Math.round(study / s.work * 100)}% от всех дел` : 'пока не было'}</span><b class="num">${durTxt(study)}</b></div>
    ${d.per === 'day' ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>Часы дня</h2><span class="aside">нажми на дугу</span></div>${dayClock(d.k)}</div>` : ''}
    ${doneList}
    ${sleepSummary(s)}
    ${catRows ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>По сферам</h2><span class="aside">${durTxt(s.work + s.rest)}</span></div>${catRows}</div>` : (doneList ? '' : '<div class="panel empty">Пока ничего не отмечено сделанным.</div>')}
    ${d.per !== 'day' && s.work ? `<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>По ${d.per === 'year' ? 'месяцам' : 'дням'}</h2></div>${sumChart(s)}</div>` : ''}
    ${d.per !== 'day' ? hourProfile(s) : ''}`}
    <div class="row" style="margin-top:20px">${d.per === 'day' && !future ? `<button class="btn sm" data-act="sumLog">${ICON.plus} Добавить занятие</button>` : ''}<span style="flex:1"></span><button class="btn gold" data-act="sheetClose">Закрыть</button></div>`;
}

// ============ Шторки ============
let sheet = null;
function openSheet(type, data = {}) { sheet = { type, data: JSON.parse(JSON.stringify(data || {})) }; renderSheet(); }
function closeSheet() { const bg = $('.sheet-bg'); sheet = null; if (!bg) return; bg.classList.add('closing'); setTimeout(() => { if (!sheet) $('#sheetRoot').innerHTML = ''; }, 280); }
const opt = (g, v, label, on) => `<button type="button" class="opt ${on ? 'on' : ''}" data-act="opt" data-g="${g}" data-v="${v}">${label}</button>`;
function readInputs() { if (!sheet) return; $$('#sheetRoot [id^="f"]').forEach(el => { sheet.data['_' + el.id] = el.value; }); }
function restoreInputs() { $$('#sheetRoot [id^="f"]').forEach(el => { const v = sheet.data['_' + el.id]; if (v !== undefined) el.value = v; }); }
const sheetBtns = (del) => `<div class="row end" style="margin-top:6px">${del ? '<button class="btn danger" data-act="sheetDelete">Удалить</button>' : ''}<span style="flex:1"></span><button class="btn line" data-act="sheetClose">Отмена</button><button class="btn gold" data-act="sheetSave">Сохранить</button></div>`;
// Время дела: начало, конец и длительность — вписываются вручную и пересчитываются друг из друга
function timeFields(d) {
  const dur = Math.max(1, +d.dur || 30); const end = d.start ? fromMin((startMin(d.start) + dur) % 1440) : '';
  return `<div class="grid2"><label class="field"><span>Начало</span><input class="inp" type="time" id="fStart" value="${esc(d.start || '')}"></label>
    <label class="field"><span>Конец</span><input class="inp" type="time" id="fEnd" value="${esc(d._fEnd ?? end)}"></label></div>
    <div class="field"><span>Сколько времени</span><div class="durin"><input class="inp" type="number" inputmode="numeric" min="0" max="23" id="fH" value="${esc(d._fH ?? Math.floor(dur / 60))}"><b>ч</b><input class="inp" type="number" inputmode="numeric" min="0" max="59" id="fM" value="${esc(d._fM ?? dur % 60)}"><b>мин</b></div></div>`;
}
// Перерывы: сколько из этого времени отходил, отдыхал и т. д. — вычитается из времени дела
function breakFields(d) {
  return `<div class="field"><span>Из них перерывы, мин</span><div class="brkin">${BRK.map(([id, n]) => `<label><input class="inp" type="number" inputmode="numeric" min="0" max="1439" id="fBrk_${id}" value="${d.brk?.[id] || ''}" placeholder="0"><small>${n}</small></label>`).join('')}</div><div class="brk-net" id="brkNet"></div></div>`;
}
const readBrk = get => { const b = {}; BRK.forEach(([id]) => { const m = Math.max(0, parseInt(get('fBrk_' + id), 10) || 0); if (m) b[id] = m; }); return Object.keys(b).length ? b : null; };
function updNet() {
  const el = $('#brkNet'); if (!el) return;
  const off = brkSum(readBrk(id => $('#' + id)?.value)), dur = (parseInt($('#fH')?.value, 10) || 0) * 60 + (parseInt($('#fM')?.value, 10) || 0);
  const bad = off > 0 && off >= dur; el.classList.toggle('bad', bad);
  el.textContent = !off ? 'Можно оставить пустым и вписать позже' : bad ? 'Перерывов больше, чем самого дела' : `Чистого времени: ${durTxt(dur - off)} из ${durTxt(dur)}`;
}
function readDur(d) {
  const st = toMin(d._fStart), en = toMin(d._fEnd);
  if (st !== null && en !== null && en !== st) return (en - st + 1440) % 1440;
  const m = (parseInt(d._fH, 10) || 0) * 60 + (parseInt(d._fM, 10) || 0);
  return Math.min(1440, Math.max(1, m || +d.dur || 30));
}
function syncTime(e) {
  const id = e.target.id; if (!['fStart', 'fEnd', 'fH', 'fM'].includes(id)) return;
  const st = toMin($('#fStart')?.value), en = toMin($('#fEnd')?.value), H = $('#fH'), M = $('#fM'), E = $('#fEnd');
  if (!H || !M || !E) return;
  if ((id === 'fStart' || id === 'fEnd') && st !== null && en !== null) { const m = (en - st + 1440) % 1440; H.value = Math.floor(m / 60); M.value = m % 60; }
  else if ((id === 'fH' || id === 'fM' || id === 'fStart') && st !== null) { const m = (parseInt(H.value, 10) || 0) * 60 + (parseInt(M.value, 10) || 0); if (m) E.value = fromMin((st + m) % 1440); }
}
document.addEventListener('input', syncTime);
document.addEventListener('input', updNet);
function renderSheet(keep) {
  if (!sheet) return;
  const d = sheet.data; let html = '';
  if (sheet.type === 'task') {
    d.when ||= 'today'; d.dur ||= 30; if (d.key === undefined) d.key = true;
    const scoped = ['week', 'month'].includes(d.when);
    const guess = CAT(guessCat(d._fTitle ?? d.title)).name;
    const catField = `<div class="field"><span>Сфера · для итогов</span><div class="opts">${opt('cat', '', `Авто · ${esc(guess)}`, !d.cat)}${CATS.map(c => opt('cat', c.id, esc(c.name), d.cat === c.id)).join('')}</div></div>`;
    if (d.log) {
      html = `<h3>Чем ты занимался?</h3>
      <label class="field"><span>Занятие</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: математика"></label>
      ${timeFields(d)}
      ${breakFields(d)}
      ${catField}
      <div style="font-size:12px;color:var(--muted);margin:-6px 2px 14px;line-height:1.55">Запишется как сделанное дело за ${esc(fmtShort(d.date || today()))} и попадёт в итоги.</div>
      ${sheetBtns(false)}`;
    } else
    html = `<h3>${d.id ? 'Изменить дело' : 'Новое дело'}</h3>
      <label class="field"><span>Что сделать</span><input class="inp" id="fTitle" value="${esc(d.title || '')}" placeholder="Например: тренировка"></label>
      ${`<div class="field"><span>Когда</span><div class="opts">${opt('when', 'today', 'Сегодня', d.when === 'today')}${opt('when', 'tomorrow', 'Завтра', d.when === 'tomorrow')}${opt('when', 'date', 'Дата', d.when === 'date')}${opt('when', 'week', 'На неделю', d.when === 'week')}${opt('when', 'month', 'На месяц', d.when === 'month')}</div>${d.when === 'date' ? `<input class="inp" type="date" id="fDate" value="${esc(d.date || today())}" style="margin-top:8px">` : ''}</div>`}
      ${scoped ? '' : `${timeFields(d)}
        ${d.id ? breakFields(d) : ''}
        <div class="field"><span>Вес</span><div class="opts">${opt('key', '1', 'Этаж башни — обязательно', d.key)}${opt('key', '0', 'Бонус — по желанию', !d.key)}</div></div>
        ${catField}`}
      ${S.dreams.length ? `<label class="field"><span>Ради мечты</span><select class="inp" id="fDream"><option value="">—</option>${S.dreams.map(g => `<option value="${g.id}" ${d.dreamId === g.id ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select></label>` : ''}
      ${d.id && !scoped ? `<button class="btn sea block" data-act="focus" style="margin-bottom:12px">Фокус-режим · ${durTxt(Math.max(1, +d.dur || 30))}</button>` : ''}
      ${sheetBtns(!!d.id)}`;
  } else if (sheet.type === 'summary') {
    html = summaryHtml(d);
  } else if (sheet.type === 'sleep') {
    const r = S.sleep[d.k] || {}; const nights = [d.k, addDays(d.k, -1), addDays(d.k, -2)];
    html = `<h3>Сон</h3>
      <div class="field"><span>Ночь на</span><div class="opts">${nights.map(n => opt('k', n, n === today() ? 'Сегодня' : n === addDays(today(), -1) ? 'Вчера' : esc(fmtShort(n)), d.k === n)).join('')}</div></div>
      <div class="grid2"><label class="field"><span>Лёг</span><input class="inp" type="time" id="fBed" value="${esc(d._fBed ?? r.bed ?? '23:00')}"></label>
      <label class="field"><span>Проснулся</span><input class="inp" type="time" id="fWake" value="${esc(d._fWake ?? r.wake ?? '07:00')}"></label></div>
      ${sheetBtns(!!spanMin(S.sleep[d.k]))}`;
  } else if (sheet.type === 'burj') {
    html = `<h3>Моя Бурдж-Халифа</h3>
      <div class="bj-rules"><p><b>Когда свободен.</b> Каждый день впиши в расписании, до скольки школа. После неё начинается твоё время. Без школы — с ${fromMin(BURJ.dayFrom)} или когда проснулся. Не вписал — в будни считаю с ${fromMin(BURJ.noInfo)}.</p>
      <p><b>Строится,</b> пока время занято делом из плана: каждые ${BURJ.perFloor} минут — плюс этаж. Когда закончил, поставь галочку, иначе время станет пустым.</p>
      <p><b>Рушится</b> в пустых промежутках от ${BURJ.minGap} минут: минус этаж за час, но только до флажка «Конец дня». За день совсем без дел — ещё минус ${BURJ.skip}.</p>
      <p><b>Стоит</b> после флажка 🚩, в школе, во время сна и отдыха, вписанного в план. Забыл вписать дело — допиши позже, этажи вернутся.</p></div>
      <div class="row end"><button class="btn gold" data-act="sheetClose">Понятно</button></div>`;
  } else if (sheet.type === 'finish') {
    html = `<h3>🚩 Конец дня · ${esc(fmtShort(d.k))}</h3>
      <label class="field"><span>Во сколько заканчиваешь и идёшь спать</span><input class="inp" type="time" id="fFinish" value="${esc(finishAt(d.k))}"></label>
      ${d.k === today() ? '<button class="btn line block" style="margin:-4px 0 12px" data-act="finishNow">Закончить день сейчас</button>' : ''}
      <div class="slp-sub">После флажка башня не рушится, а дела всё равно строят. На следующие дни флажок останется на этом времени, пока не переставишь.</div>
      ${sheetBtns(false)}`;
  } else if (sheet.type === 'school') {
    const cur = S.school[d.k]; const last = Object.keys(S.school).filter(x => !S.school[x].off).sort().reverse().map(x => S.school[x])[0];
    const v = cur && !cur.off ? cur : last || { from: '08:00', to: '14:00' }; d.has ??= cur?.off ? '0' : '1';
    html = `<h3>Школа · ${esc(fmtShort(d.k))}</h3>
      <div class="field"><div class="opts">${opt('has', '1', 'Есть школа', d.has === '1')}${opt('has', '0', 'Нет школы или каникулы', d.has === '0')}</div></div>
      ${d.has === '1' ? `<div class="grid2"><label class="field"><span>Начало</span><input class="inp" type="time" id="fSchFrom" value="${esc(v.from)}"></label>
      <label class="field"><span>Конец</span><input class="inp" type="time" id="fSchTo" value="${esc(v.to)}"></label></div>` : ''}
      <div class="slp-sub">Только на этот день. В итоги и трофеи школа не идёт — она показывает, со скольки ты свободен.</div>
      ${sheetBtns(!!cur)}`;
  } else if (sheet.type === 'nap') {
    const n = d.i !== undefined ? S.sleep[d.k]?.naps?.[d.i] : null; const days = [d.k, today(), addDays(today(), -1)].filter((x, i, a) => a.indexOf(x) === i);
    html = `<h3>${n ? 'Изменить дневной сон' : 'Дневной сон'}</h3>
      ${n ? '' : `<div class="field"><span>День</span><div class="opts">${days.map(x => opt('k', x, x === today() ? 'Сегодня' : x === addDays(today(), -1) ? 'Вчера' : esc(fmtShort(x)), d.k === x)).join('')}</div></div>`}
      <div class="grid2"><label class="field"><span>Уснул</span><input class="inp" type="time" id="fBed" value="${esc(d._fBed ?? n?.bed ?? '14:00')}"></label>
      <label class="field"><span>Проснулся</span><input class="inp" type="time" id="fWake" value="${esc(d._fWake ?? n?.wake ?? '15:00')}"></label></div>
      <div class="slp-sub">Прибавится к тому, что ты уже спал за этот день.</div>
      ${sheetBtns(!!n)}`;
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
  } else if (sheet.type === 'settings') {
    const st = S.settings; d.tone ||= st.tone;
    html = `<h3>Настройки</h3>
      <label class="field"><span>Имя</span><input class="inp" id="fName" value="${esc(st.name)}" placeholder="Как тебя зовут"></label>
      <div class="field"><span>Тон за пропуски</span><div class="opts">${opt('tone', 'hard', 'Жёсткий', d.tone === 'hard')}${opt('tone', 'soft', 'Мягкий', d.tone === 'soft')}</div></div>
      <div class="field"><span>Оформление</span><div class="opts">${opt('theme', 'auto', 'По времени суток', (d.theme || st.theme || 'auto') === 'auto')}${opt('theme', 'light', 'Всегда день', (d.theme || st.theme) === 'light')}${opt('theme', 'dark', 'Всегда ночь', (d.theme || st.theme) === 'dark')}</div></div>
      <div class="field"><span>Норма сна · не меньше 8 ч</span><select class="inp" id="fSleepGoal">${[8, 8.5, 9, 9.5, 10].map(h => `<option value="${h}" ${sleepGoal() === h * 60 ? 'selected' : ''}>${durTxt(h * 60)}</option>`).join('')}</select></div>
      <div class="field"><span>День заканчивается в</span><select class="inp" id="fDayEnd">${[0, 60, 120, 180, 240, 300, 360].map(m => `<option value="${m}" ${DAY_END() === m ? 'selected' : ''}>${fromMin(m)}</option>`).join('')}</select>
        <div style="font-size:12px;color:var(--muted);line-height:1.5">Всё, что до этого времени ночью, считается ещё прошлым днём. Учишься до 2 ночи — ставь 04:00.</div></div>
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
  restoreInputs(); updNet(); hydratePhotos($('#sheetRoot'));
}
function sheetSave() {
  readInputs(); const d = sheet.data, t = sheet.type;
  if (t === 'task') {
    const title = (d._fTitle || '').trim(); if (!title) return toast('Напиши, что нужно сделать', true);
    const start = d._fStart || '', dur = readDur(d);
    const hasBrk = d._fBrk_away !== undefined && !['week', 'month'].includes(d.when), brk = hasBrk ? readBrk(id => d[('_' + id)]) : null;
    if (brk && brkSum(brk) >= dur) return toast('Перерывов больше, чем самого дела', true);
    {
      const task = d.id ? S.tasks.find(x => x.id === d.id) : { id: uid(), created: Date.now(), done: false };
      const scope = d.when === 'week' ? 'week' : d.when === 'month' ? 'month' : 'day';
      const date = d.when === 'today' ? today() : d.when === 'tomorrow' ? addDays(today(), 1) : d.when === 'date' ? (d._fDate || d.date || today()) : null;
      Object.assign(task, { title, scope, date, period: scope === 'week' ? wkey(today()) : scope === 'month' ? today().slice(0, 7) : null, key: scope === 'day' ? d.key : true, start: scope === 'day' ? start : '', dur, dreamId: d._fDream || null, cat: d.cat || null });
      if (brk) task.brk = brk; else delete task.brk;
      if (d.log) Object.assign(task, { done: true, doneAt: Date.now(), key: false, logged: true });
      if (!d.id) S.tasks.push(task);
    }
    if (d.back) { save(); render(); openSheet('summary', d.back); toast(`Записано: ${title} · ${durTxt(dur - brkSum(brk))}`); return; }
  } else if (t === 'sleep') {
    if (!d._fBed || !d._fWake) return toast('Впиши, во сколько лёг и проснулся', true);
    if (!sleepMin({ bed: d._fBed, wake: d._fWake })) return toast('Сон должен быть дольше 15 минут', true);
    const x = { bed: d._fBed, wake: d._fWake }, naps = S.sleep[d.k]?.naps;
    if (naps?.some(n => sleepOverlap(n, x))) return toast('Это время пересекается с дневным сном', true);
    S.sleep[d.k] = { ...x, ...(naps?.length ? { naps } : {}) }; toast(`Сон: ${durTxt(sleepMin(S.sleep[d.k]))}`);
  } else if (t === 'finish') {
    if (!d._fFinish) return toast('Впиши время конца дня', true);
    if (startMin(d._fFinish) <= freeFrom(d.k)) return toast(`Конец дня должен быть позже ${fromMin(freeFrom(d.k))}`, true);
    S.finish[d.k] = d._fFinish; toast(`Флажок стоит на ${d._fFinish}`);
  } else if (t === 'school') {
    if (d.has === '1') {
      if (!d._fSchFrom || !d._fSchTo) return toast('Впиши начало и конец школы', true);
      if (toMin(d._fSchTo) <= toMin(d._fSchFrom)) return toast('Школа должна заканчиваться позже, чем начинается', true);
      S.school[d.k] = { from: d._fSchFrom, to: d._fSchTo }; toast(`Свободен с ${d._fSchTo}`);
    } else S.school[d.k] = { off: true };
  } else if (t === 'nap') {
    if (!d._fBed || !d._fWake) return toast('Впиши, во сколько уснул и проснулся', true);
    const x = { bed: d._fBed, wake: d._fWake }; if (!spanMin(x)) return toast('Сон должен быть дольше 15 минут', true);
    const old = S.sleep[d.k] || {}; const others = (old.naps || []).filter((n, i) => i !== d.i);
    if ([old, ...others].some(n => sleepOverlap(n, x))) return toast('Это время сна уже записано', true);
    const rec = S.sleep[d.k] = { ...old, naps: [...others, x] }; napSort(rec); toast(`Плюс ${durTxt(spanMin(x))}. Всего сна: ${durTxt(sleepMin(rec))}`);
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
  } else if (t === 'settings') {
    Object.assign(S.settings, { name: (d._fName || '').trim(), tone: d.tone || 'hard', theme: d.theme || S.settings.theme || 'auto', dayEnd: d._fDayEnd !== undefined ? +d._fDayEnd : DAY_END(), sleepGoal: d._fSleepGoal ? +d._fSleepGoal : (S.settings.sleepGoal || 8) });
  }
  save(); closeSheet(); render();
}
function sheetDelete() {
  const d = sheet.data, t = sheet.type;
  if (!d.confirmDel) { d.confirmDel = true; const b = $('[data-act="sheetDelete"]'); if (b) b.textContent = 'Точно удалить?'; return; }
  if (t === 'task') S.tasks = S.tasks.filter(x => x.id !== d.id);
  else if (t === 'dreamEdit') { const g = S.dreams.find(x => x.id === d.id); g?.photos.forEach(p => Photos.del(p)); S.dreams = S.dreams.filter(x => x.id !== d.id); }
  else if (t === 'promise') S.promises = S.promises.filter(x => x.id !== d.id);
  else if (t === 'sleep') { const naps = S.sleep[d.k]?.naps; if (naps?.length) S.sleep[d.k] = { naps }; else delete S.sleep[d.k]; }
  else if (t === 'school') delete S.school[d.k];
  else if (t === 'nap') { const rec = S.sleep[d.k]; rec.naps.splice(d.i, 1); if (!rec.naps.length) { delete rec.naps; if (!spanMin(rec)) delete S.sleep[d.k]; } }
  save(); closeSheet(); render();
}
function openItem(kind, id, day) {
  const back = sheet?.type === 'summary' ? { per: sheet.data.per, k: sheet.data.k } : undefined; // из итогов — вернуться в итоги

  const t = S.tasks.find(x => x.id === id); if (!t) return;
  openSheet('task', { id: t.id, back, brk: t.brk, day: t.date, title: t.title, start: t.start, dur: t.dur, key: t.key !== false, cat: t.cat || '', dreamId: t.dreamId, when: t.scope === 'week' ? 'week' : t.scope === 'month' ? 'month' : t.date === today() ? 'today' : t.date === addDays(today(), 1) ? 'tomorrow' : 'date', date: t.date });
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
    case 'tapSlot': { const grid = a.parentElement; const y = e.clientY - grid.getBoundingClientRect().top; const m = Math.max(0, Math.round((+grid.dataset.h0 * 60 + y / (64 / 60)) / 15) * 15); const day = grid.dataset.day; openSheet('task', { start: fromMin(Math.min(m, (24 * 60 + DAY_END()) - 15)), when: day === today() ? 'today' : day === addDays(today(), 1) ? 'tomorrow' : 'date', date: day }); break; }
    case 'newTask': { const f = $('[data-form="day"]'); openSheet('task', { title: f?.t.value || '', start: f?.s.value || '' }); break; }
    case 'settings': openSheet('settings'); break;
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
    case 'goSleep': S.sleepNow = Date.now(); save(); render(); toast('Спокойной ночи. Утром нажми «Проснулся»'); break;
    case 'sleepCancel': S.sleepNow = null; save(); render(); break;
    case 'wakeUp': { if (Date.now() - S.sleepNow < 15 * 6e4) { S.sleepNow = null; save(); render(); toast('Меньше 15 минут — сон не записан'); break; } const b = new Date(S.sleepNow), w = new Date(); const tm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`; const x = { bed: tm(b), wake: tm(w) };
      const k = isDayNap(x) ? today() : dkey(w); // ночь — на день, в который проснулся, даже если встал до 04:00
      const plus = addSleep(k, x); S.sleepNow = null; save(); render(); toast(plus ? `Плюс ${durTxt(spanMin(x))}. Всего сна: ${durTxt(sleepMin(S.sleep[k]))}` : `Доброе утро. Сон: ${durTxt(sleepMin(S.sleep[k]))}`); break; }
    case 'burjSet': openSheet('burj'); break;
    case 'finishEdit': openSheet('finish', { k: v }); break;
    case 'finishNow': { const k = sheet.data.k, next = addDays(k, 1), usual = finishAt(k); S.finish[k] = fromMin(nowMin() % 1440); S.finish[next] ||= usual; save(); closeSheet(); render(); toast('День закончен. Башня стоит до завтра'); break; }
    case 'schoolEdit': openSheet('school', { k: v }); break;
    case 'schoolNone': S.school[v] = { off: true }; save(); render(); break;
    case 'fillGap': { const s0 = +a.dataset.s, e0 = +a.dataset.e; openSheet('task', { log: true, when: 'date', date: v, start: fromMin(s0 % 1440), dur: e0 - s0, key: false }); break; }
    case 'planNow': openSheet('task', { start: fromMin(nowMin() % 1440), when: 'today', dur: 60 }); break;
    case 'napEdit': openSheet('nap', { k: v || today(), ...(a.dataset.i !== undefined ? { i: +a.dataset.i } : {}) }); break;
    case 'sleepEdit': openSheet('sleep', { k: v || today() }); break;
    case 'skyDay': case 'ach': toast(a.dataset.t, false, 3200); break;
    case 'postcard': showPostcard(id); break;
    case 'lockedCard': toast(`Открытка откроется через ${v} ${plural(+v, 'идеальный день', 'идеальных дня', 'идеальных дней')}`); break;
    case 'focus': { const dd = sheet.data; closeSheet(); setTimeout(() => startFocus('task', dd.id, dd.day), 200); break; }
    case 'viewPhoto': lightbox(a.dataset.p); break;
    case 'toggleStep': { const g = S.dreams.find(x => x.id === sheet.data.id); const s = g?.steps.find(x => x.id === a.dataset.s); if (s) { s.done = !s.done; s.doneAt = s.done ? Date.now() : null; const t = S.tasks.find(x => x.stepRef?.stepId === s.id); if (t) { t.done = s.done; t.doneAt = s.doneAt; } if (s.done) toast('Шаг к мечте сделан'); save(); renderSheet(true); render(); } break; }
    case 'stepToday': { const g = S.dreams.find(x => x.id === sheet.data.id); const s = g?.steps.find(x => x.id === a.dataset.s); if (!s) break; if (S.tasks.some(t => t.stepRef?.stepId === s.id && t.date === today())) { toast('Этот шаг уже в расписании на сегодня'); break; } S.tasks.push({ id: uid(), title: s.title, scope: 'day', date: today(), start: '', dur: 30, key: true, done: false, dreamId: g.id, stepRef: { dreamId: g.id, stepId: s.id }, created: Date.now() }); save(); render(); toast('Добавлено в сегодняшний день'); break; }
    case 'newPromise': openSheet('promise'); break;
    case 'editPromise': openSheet('promise', S.promises.find(p => p.id === id)); break;
    case 'keep': case 'break': { const p = S.promises.find(x => x.id === id); p.status = act === 'keep' ? 'kept' : 'broken'; p.closedAt = Date.now(); save(); render(); toast(act === 'keep' ? 'Слово сдержано' : 'Слово нарушено. Это запомнится.', act !== 'keep'); break; }
    case 'reopen': { const p = S.promises.find(x => x.id === id); p.status = 'active'; p.closedAt = null; save(); render(); break; }
    case 'delPromise': S.promises = S.promises.filter(x => x.id !== id); save(); render(); break;
    case 'archive': S.ui.archive = !S.ui.archive; save(); render(); break;
    case 'opt': { readInputs(); const d = sheet.data, g = a.dataset.g; if (sheet.type === 'sleep' && g === 'k') { delete d._fBed; delete d._fWake; } d[g] = g === 'key' ? v === '1' : v; renderSheet(true); break; }
    case 'sheetSave': sheetSave(); break;
    case 'sheetDelete': sheetDelete(); break;
    case 'sheetClose': closeSheet(); break;
    case 'sheetBg': if (e.target === a) closeSheet(); break;
    case 'backup': { const txt = JSON.stringify(S); (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast('Копия скопирована — вставь её в «Заметки»')).catch(() => toast('Не получилось скопировать', true)); break; }
    case 'restore': openSheet('restore'); break;
    case 'doRestore': try { const j = JSON.parse($('#fBackup').value); if (!Array.isArray(j.tasks)) throw 0; S = Object.assign(fresh(), j); migrate(); save(); closeSheet(); render(); toast('Данные восстановлены'); } catch (err) { toast('Это не похоже на копию', true); } break;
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); } });
// Каждую минуту: пропуски по времени, линия «сейчас», смена дня
let lastMin = nowMin(), lastDay = today();
setInterval(() => { if (today() !== lastDay) { lastDay = today(); S.ui.planDate = today(); render(); } else if (nowMin() !== lastMin) { lastMin = nowMin(); $$('[data-dxclock]').forEach(e => e.textContent = dubaiTime()); if (!sheet && !$('.focus') && ['day', 'plan'].includes(S.ui.tab)) render(); } }, 20000);

if (!S.trophies) { checkTrophies(); save(); }
render();
requestAnimationFrame(moveRunner);
})();
