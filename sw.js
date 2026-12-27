/**
 * Service Worker — تخزين كل صفحات التطبيق وبياناته للعمل دون اتصال
 * الصفحات HTML: الشبكة أولاً مع نسخة احتياطية | الأصول الثابتة: الذاكرة أولاً (Cache-first)
 * عند تعديل أي ملف ثابت، ارفع CACHE_NAME لتُحدَّث النسخة لدى المستخدمين.
 */
const CACHE_NAME = 'taghrid-dental-v9';

// قائمة التحميل المسبق الكاملة (65 عنصراً) — الصور الكاملة للمعرض (full-*.webp) غير مشمولة:
// تُطلب فقط عند فتح العارض ثم تُخزَّن بـ cache-first، أو عند ضغط المستخدم زر «تحميل المادة كاملة».
const APP_SHELL = [
  './',
  'index.html', 'splash.html', 'library.html', 'topic.html', 'booking.html',
  'emergency.html', 'my-care.html', 'checklist.html', 'faq.html',
  'before-after.html', 'tips.html', 'services.html', 'feedback.html',
  'about.html', 'whats-new.html', 'privacy.html',
  'manifest.json',
  'css/style.css', 'css/themes.css', 'css/splash.css', 'css/controls.css', 'css/gallery.css',
  'js/app.js', 'js/themes.js', 'js/splash.js', 'js/status.js', 'js/feedback.js', 'js/i18n.js', 'js/gallery.js',
  'data/i18n/ar.json', 'data/i18n/en.json', 'data/i18n/topics-en.json',
  'data/topics.json', 'data/topics.js', 'data/faq.json', 'data/services.json',
  'data/tips.json', 'data/changelog.json', 'data/before-after.json', 'data/gallery.json',
  'assets/gallery/thumb-01.webp', 'assets/gallery/thumb-02.webp', 'assets/gallery/thumb-03.webp', 'assets/gallery/thumb-04.webp',
  'assets/gallery/thumb-05.webp', 'assets/gallery/thumb-06.webp', 'assets/gallery/thumb-07.webp', 'assets/gallery/thumb-08.webp',
  'assets/fonts/cairo-arabic.woff2', 'assets/fonts/cairo-latin.woff2',
  'favicon.ico', 'assets/icons/favicon.ico', 'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/icon-1024.png', 'assets/icons/icon-maskable-512.png',
  'assets/icons/apple-touch-icon.png', 'assets/icons/apple-touch-icon-180.png',
  'assets/icons/logo-header.png', 'assets/icons/logo-header.webp',
  'assets/icons/logo-splash.png', 'assets/icons/logo-splash.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function pageKey(url) {
  const file = url.pathname.split('/').pop() || 'index.html';
  return './' + file;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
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
