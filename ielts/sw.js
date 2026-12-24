// Service worker for Band Nine IELTS only.
// Its scope is this folder (e.g. /My-project/), so it never touches other sites on the same github.io domain.
// Cache names carry a unique prefix and only caches with that prefix are ever deleted.
const PREFIX = 'band-nine-ielts-';
const CACHE = PREFIX + 'v5';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'css/style.css',
  'js/ai.js',
  'js/analyzer.js',
  'js/app.js',
  'js/charts.js',
  'js/course.js',
  'js/data/course-listening.js',
  'js/data/course-reading.js',
  'js/data/course-speaking.js',
  'js/data/course-writing.js',
  'js/data/listening.js',
  'js/data/listening2.js',
  'js/data/prompts.js',
  'js/data/quick.js',
  'js/data/reading.js',
  'js/data/reading2.js',
  'js/data/speaking.js',
  'js/data/vocab.js',
  'js/data/writing.js',
  'js/drills.js',
  'js/feedback.js',
  'js/gen/dictation.js',
  'js/gen/task1.js',
  'js/icons.js',
  'js/pages/dashboard.js',
  'js/pages/listening.js',
  'js/pages/progress.js',
  'js/pages/quick.js',
  'js/pages/reading.js',
  'js/pages/settings.js',
  'js/pages/speaking.js',
  'js/pages/tips.js',
  'js/pages/vocab.js',
  'js/pages/writing.js',
  'js/questions.js',
  'js/review.js',
  'js/store.js',
  'js/util.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first (fresh updates when online), cache as offline fallback.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
