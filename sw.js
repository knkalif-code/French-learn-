/* Service worker: offline cache + local reminder notifications */
const VERSION = 'dft2000-v84-search-pagination-full';
const SHELL = ['./', './index.html', './core.js', './packs.js', './data.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './assets/pr-globe.jpg', './assets/pr-hero.jpg', './assets/pr-listen.jpg', './assets/pr-patterns.jpg', './assets/pr-read.jpg', './assets/pr-trophy.jpg', './assets/pr-vocab.jpg', './assets/pr-write.jpg', './assets/talq-logo.png', './assets/card-sec1.jpg', './assets/card-sec2.jpg', './assets/card-read.jpg', './assets/card-listen.jpg', './assets/card-writing.jpg', './assets/card-review.jpg', './assets/card-sec4.jpg', './assets/card-dom.jpg', './styles/part-01.css', './styles/part-02.css', './styles/part-03.css', './styles/part-04.css', './styles/part-05.css', './styles/part-06.css', './styles/part-07.css', './styles/part-08.css', './styles/part-09.css', './styles/part-10.css', './js/v45-popup.js', './js/v48-auth-modal.js', './js/v51-app-fixes.js', './js/v52-controllers.js', './js/v72-master.js', './js/activity-log.js', './styles/writing-v2.css', './js/writing-v2.js', './styles/lessons-patterns.css', './js/lessons-v2.js', './js/patterns-v2.js'];
const META = 'dft-meta';
const AUDIO_CACHE = 'dft-audio-v3';
const CDN_CACHE = 'dft-cdn-v1';

self.addEventListener('install', (e) => {
  // 'reload' bypasses the browser HTTP cache so a fresh copy of every file is stored
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== META && k !== AUDIO_CACHE && k !== CDN_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

const AUDIO_FILE = /\/audio\/(?:.+\/)?[^/]+\.mp3$/i;
async function audioCacheFirst(req) {
  const cache = await caches.open(AUDIO_CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (e) { return Response.error(); }
}
const APP_FILE = /(?:\/|\.html|\.css|\.js|\.webmanifest|\.json)$/i;

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(req.url, { ignoreSearch: true });
  const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 3500) : null;
  try {
    const res = await fetch(req.url, {
      cache: 'no-cache',
      credentials: 'same-origin',
      signal: ctrl ? ctrl.signal : undefined
    });
    if (timer) clearTimeout(timer);
    if (res && res.ok) {
      cache.put(req.url, res.clone()).catch(() => {});
      return res;
    }
  } catch (_) {
    if (timer) clearTimeout(timer);
  }
  if (cached) return cached;
  if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
  return Response.error();
}

async function cdnCacheFirst(req) {
  const cache = await caches.open(CDN_CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) { return Response.error(); }
}

async function cacheFirst(req) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) { return Response.error(); }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/__/')) return;
  if (url.searchParams.has('code') || url.searchParams.has('state')) return;
  if (url.hostname.includes('translate.google.com') || url.hostname.includes('generativelanguage.googleapis.com')) return;
  const sameOrigin = url.origin === self.location.origin;
  const cdn = /cdn\.tailwindcss\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname);
  if (!sameOrigin && !cdn) return;
  if (sameOrigin && AUDIO_FILE.test(url.pathname)) { e.respondWith(audioCacheFirst(req)); return; }
  if (sameOrigin && (req.mode === 'navigate' || APP_FILE.test(url.pathname))) { e.respondWith(networkFirst(req)); return; }
  if (cdn) { e.respondWith(cdnCacheFirst(req)); return; }
  e.respondWith(cacheFirst(req));
});

/* ---- reminders ---- */
async function readMeta() {
  try {
    const c = await caches.open(META);
    const r = await c.match('settings');
    return r ? await r.json() : null;
  } catch (e) { return null; }
}
async function writeMeta(obj) {
  try {
    const c = await caches.open(META);
    await c.put('settings', new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) {}
}
function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
async function maybeNotify() {
  const m = await readMeta();
  if (!m || !m.enabled) return;
  const now = new Date();
  const [h, mi] = String(m.time || '20:00').split(':').map(Number);
  const due = new Date(); due.setHours(h || 0, mi || 0, 0, 0);
  if (now < due || m.lastNotified === todayStr()) return;
  const left = Math.max(0, (m.goal || 20) - (m.todayCount || 0));
  if (left === 0 && m.todayStr === todayStr()) return;
  await self.registration.showNotification('وقت مراجعة الفرنسية 🇫🇷', {
    body: m.streak ? `سلسلتك ${m.streak} يوماً 🔥 — أتقن كلماتك اليوم للحفاظ عليها.` : 'ابدأ بـ ٢٠ كلمة اليوم وابنِ عادتك.',
    icon: './icon-192.png', badge: './icon-192.png', tag: 'dft-daily', renotify: false, data: { url: './index.html' }
  });
  m.lastNotified = todayStr();
  await writeMeta(m);
}

self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'SETTINGS') e.waitUntil(writeMeta(d.payload).then(maybeNotify));
});
self.addEventListener('periodicsync', (e) => { if (e.tag === 'dft-daily') e.waitUntil(maybeNotify()); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow((e.notification.data && e.notification.data.url) || './index.html');
    })
  );
});
