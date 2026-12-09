// Persistent app state in localStorage
const KEY = 'band-nine-ielts:v1';
const OLD_KEY = 'ielts-prep-v1'; // migrated once, then removed

const defaults = () => ({
  profile: { name: '', target: 7, examDate: '', module: 'academic', dailyGoal: 30 },
  attempts: [],          // {id, skill, testId, title, score, total, band, date, duration, details}
  drafts: {},            // writing drafts by task id
  vocab: { cards: {}, custom: [] }, // cards: {wordId: {box, due}}
  activity: {},          // {'YYYY-MM-DD': minutes}
  course: {},            // lessonId -> true when read
  drills: {},            // drillId -> {best, total, runs}
  settings: { apiKey: '', model: 'claude-opus-5-5', theme: 'auto', fontLarge: false },
});

function load() {
  try {
    let raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw) {
      const old = localStorage.getItem(OLD_KEY);
      if (old) { raw = JSON.parse(old); localStorage.setItem(KEY, old); localStorage.removeItem(OLD_KEY); }
    }
    if (!raw) return defaults();
    const d = defaults();
    return { ...d, ...raw, profile: { ...d.profile, ...raw.profile }, settings: { ...d.settings, ...raw.settings }, vocab: { ...d.vocab, ...raw.vocab }, course: { ...raw.course }, drills: { ...raw.drills } };
  } catch { return defaults(); }
}

export const state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); }
}

export function today(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export function logMinutes(min) {
  const k = today();
  state.activity[k] = Math.round(((state.activity[k] || 0) + Math.max(0, min)) * 10) / 10;
  save();
}

export function addAttempt(a) {
  const att = { id: Date.now().toString(36), date: new Date().toISOString(), ...a };
  state.attempts.push(att);
  if (a.duration) logMinutes(a.duration / 60);
  else logMinutes(1);
  save();
  return att;
}

export function streak() {
  let n = 0; const d = new Date();
  if (!state.activity[today(d)]) d.setDate(d.getDate() - 1); // today not done yet: count from yesterday
  while (state.activity[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function resetAll() {
  localStorage.removeItem(KEY);
  location.reload();
}

export function exportData() {
  const copy = JSON.parse(JSON.stringify(state));
  copy.settings.apiKey = '';
  return JSON.stringify(copy, null, 2);
}

export function importData(json) {
  const obj = JSON.parse(json);
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.attempts)) throw new Error('Неверный формат файла');
  const key = state.settings.apiKey;
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, defaults(), obj);
  state.settings.apiKey = key;
  save();
}
