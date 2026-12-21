/* Service worker: offline cache + local reminder notifications */
const VERSION = 'dft2000-v72-master';
const SHELL = ['./', './index.html', './core.js', './packs.js', './data.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './avatars/av1.jpg', './avatars/av2.jpg', './avatars/av3.jpg', './avatars/av4.jpg', './avatars/av5.jpg', './avatars/av6.jpg'];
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
const APP_FILE = /(?:\/|\.html|\.js|\.webmanifest|\.json)$/i;

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(req.url, { ignoreSearch: true });
  const bgFetch = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    .then((res) => {
      if (res && res.ok) cache.put(req.url, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => null);
  // Instant load from cache when available; revalidate silently in background
  if (cached) return cached;
  const fresh = await bgFetch;
  if (fresh) return fresh;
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
