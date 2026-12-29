/**
 * Service Worker — تخزين كل صفحات التطبيق وبياناته للعمل دون اتصال
 * الصفحات HTML: الشبكة أولاً مع نسخة احتياطية | الأصول الثابتة: الذاكرة أولاً (Cache-first)
 * واجهة تحديثات فيسبوك (/api/facebook-feed): الشبكة أولاً ثم آخر نسخة ثم الجسر اليدوي
 * صور منشورات فيسبوك المصغّرة: الذاكرة أولاً بحد أقصى 20 صورة (FIFO)
 * عند تعديل أي ملف ثابت، ارفع CACHE_NAME لتُحدَّث النسخة لدى المستخدمين.
 */
const CACHE_NAME = 'taghrid-dental-v13';
const FEED_CACHE = 'taghrid-feed-v1';
const FB_IMG_CACHE = 'taghrid-fb-img-v1';
const FEED_PATH = '/api/facebook-feed';
const FB_IMG_LIMIT = 20;
const FB_IMG_HOST_RE = /(^|\.)(fbcdn\.net|fbsbx\.com|facebook\.com)$/i;

// قائمة التحميل المسبق الكاملة (70 عنصراً) — الصور الكاملة للمعرض (full-*.webp) غير مشمولة:
// تُطلب فقط عند فتح العارض ثم تُخزَّن بـ cache-first، أو عند ضغط المستخدم زر «تحميل المادة كاملة».
const APP_SHELL = [
  './',
  'index.html', 'splash.html', 'library.html', 'topic.html', 'booking.html',
  'emergency.html', 'my-care.html', 'checklist.html', 'faq.html',
  'before-after.html', 'tips.html', 'services.html', 'feedback.html',
  'about.html', 'whats-new.html', 'updates.html', 'privacy.html',
  'manifest.json',
  'css/style.css', 'css/themes.css', 'css/splash.css', 'css/controls.css', 'css/gallery.css', 'css/updates.css',
  'js/theme-init.js', 'js/app.js', 'js/themes.js', 'js/splash.js', 'js/status.js', 'js/feedback.js', 'js/i18n.js', 'js/gallery.js', 'js/updates.js',
  'data/i18n/ar.json', 'data/i18n/en.json', 'data/i18n/topics-en.json',
  'data/topics.json', 'data/topics.js', 'data/faq.json', 'data/services.json',
  'data/tips.json', 'data/changelog.json', 'data/before-after.json', 'data/gallery.json', 'data/facebook.json',
  'assets/gallery/thumb-01.webp', 'assets/gallery/thumb-02.webp', 'assets/gallery/thumb-03.webp', 'assets/gallery/thumb-04.webp',
  'assets/gallery/thumb-05.webp', 'assets/gallery/thumb-06.webp', 'assets/gallery/thumb-07.webp', 'assets/gallery/thumb-08.webp',
  'assets/fonts/cairo-arabic.woff2', 'assets/fonts/cairo-latin.woff2',
  'favicon.ico', 'assets/icons/favicon.ico', 'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/icon-1024.png', 'assets/icons/icon-maskable-512.png',
  'assets/icons/apple-touch-icon.png', 'assets/icons/apple-touch-icon-180.png',
  'assets/icons/logo-header.png', 'assets/icons/logo-header.webp',
  'assets/icons/logo-splash.png', 'assets/icons/logo-splash.webp'
];

// جلب عناصر الهيكل بتجاوز ذاكرة المتصفح الوسيطة (لأن /assets/* تُخدَم بـ immutable)
const SHELL_REQUESTS = APP_SHELL.map((u) => new Request(new URL(u, self.location.href).href, { cache: 'reload' }));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(SHELL_REQUESTS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k !== CACHE_NAME && k !== FEED_CACHE && k !== FB_IMG_CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function pageKey(url) {
  const file = url.pathname.split('/').pop() || 'index.html';
  return './' + file;
}

/* ---------- تحديثات فيسبوك: الشبكة أولاً ثم آخر نسخة مخزّنة ---------- */
function feedCacheKey() {
  return new URL(FEED_PATH, self.location.origin).href;
}

function isFeedShape(data) {
  return !!(data && typeof data === 'object' && Array.isArray(data.items));
}

async function handleFeedApi(request) {
  const key = feedCacheKey();
  try {
    const res = await fetch(request);
    let okShape = false;
    if (res && res.ok) {
      try { okShape = isFeedShape(await res.clone().json()); } catch (e) { okShape = false; }
    }
    if (!okShape) throw new Error('bad_feed_response');
    const copy = res.clone();
    caches.open(FEED_CACHE).then((c) => c.put(key, copy)).catch(() => {});
    return res;
  } catch (e) {
    const cache = await caches.open(FEED_CACHE);
    const hit = await cache.match(key);
    if (hit) return hit;
    const manual = await caches.match('data/facebook.json');
    if (manual) {
      try {
        if (isFeedShape(await manual.clone().json())) return manual;
      } catch (err) { /* تجاهل */ }
    }
    return new Response(JSON.stringify({ updated_at: new Date().toISOString(), items: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
}

/* ---------- صور منشورات فيسبوك المصغّرة: الذاكرة أولاً (حد 20) ---------- */
function isFbImageRequest(req, url) {
  return req.destination === 'image' && FB_IMG_HOST_RE.test(url.hostname);
}

async function trimCache(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function handleFbImage(req) {
  const cache = await caches.open(FB_IMG_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && (res.ok || res.type === 'opaque')) {
      const copy = res.clone();
      cache.put(req, copy).then(() => trimCache(FB_IMG_CACHE, FB_IMG_LIMIT)).catch(() => {});
    }
    return res;
  } catch (e) {
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 1) واجهة تحديثات فيسبوك على نفس الأصل: الشبكة أولاً مع نسخة احتياطية
  if (url.origin === self.location.origin && (url.pathname === FEED_PATH || url.pathname === FEED_PATH + '/')) {
    event.respondWith(handleFeedApi(req));
    return;
  }

  // 2) صور منشورات فيسبوك: الذاكرة أولاً ثم الشبكة
  if (isFbImageRequest(req, url)) {
    event.respondWith(handleFbImage(req));
    return;
  }

  if (url.origin !== self.location.origin) return; // واتساب/فيسبوك/الخرائط تعمل مباشرة
  if (req.headers.has('range')) return;           // Required لعارض PDF

  // صفحات HTML: الشبكة أولاً ثم النسخة المخزّنة
  if (req.mode === 'navigate') {
    const key = pageKey(url);
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(key, copy));
          }
          return res;
        })
        .catch(() => caches.match(key).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // الأصول الثابتة (CSS / JS / JSON / صور / PDF / خطوط): الذاكرة أولاً ثم الشبكة
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
