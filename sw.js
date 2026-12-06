/* Service worker: offline cache + local reminder notifications */
const VERSION = 'dft2000-v6';
const LATEST_APP = './Dictionnaire%20Fran%C3%A7ais%20Trilingue%202000%20%E2%80%94%20%D9%82%D8%A7%D9%85%D9%88%D8%B3%20%D8%A7%D9%84%D9%81%D8%B1%D9%86%D8%B3%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AB%D9%84%D8%A7%D8%AB%D9%8A%20(1).html';
const SHELL = ['./', './index.html', LATEST_APP, './core.js', './data.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const META = 'dft-meta';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION && key !== META).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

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

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: sameOrigin });
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => null);

      if (cached) return cached;
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') {
        return (await cache.match(LATEST_APP)) || (await cache.match('./index.html')) || Response.error();
      }
      return Response.error();
    })
  );
});

/* ---- reminders ---- */
async function readMeta() {
  try {
    const cache = await caches.open(META);
    const response = await cache.match('settings');
    return response ? await response.json() : null;
  } catch (e) { return null; }
}

async function writeMeta(value) {
  try {
    const cache = await caches.open(META);
    await cache.put('settings', new Response(JSON.stringify(value), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) {}
}

function todayStr() {
  const date = new Date();
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

async function maybeNotify() {
  const settings = await readMeta();
  if (!settings || !settings.enabled) return;

  const now = new Date();
  const [hours, minutes] = String(settings.time || '20:00').split(':').map(Number);
  const due = new Date();
  due.setHours(hours || 0, minutes || 0, 0, 0);
  if (now < due || settings.lastNotified === todayStr()) return;

  const remaining = Math.max(0, (settings.goal || 20) - (settings.todayCount || 0));
  if (remaining === 0 && settings.todayStr === todayStr()) return;

  await self.registration.showNotification('وقت مراجعة الفرنسية 🇫🇷', {
    body: settings.streak ? `سلسلتك ${settings.streak} يوماً 🔥 — أتقن كلماتك اليوم للحفاظ عليها.` : 'ابدأ بـ ٢٠ كلمة اليوم وابنِ عادتك.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: 'dft-daily',
    renotify: false,
    data: { url: LATEST_APP }
  });

  settings.lastNotified = todayStr();
  await writeMeta(settings);
}

self.addEventListener('message', (e) => {
  const data = e.data || {};
  if (data.type === 'SETTINGS') e.waitUntil(writeMeta(data.payload).then(maybeNotify));
});

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'dft-daily') e.waitUntil(maybeNotify());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      return self.clients.openWindow((e.notification.data && e.notification.data.url) || LATEST_APP);
    })
  );
});
