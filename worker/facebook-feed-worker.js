/**
 * facebook-feed-worker — وسيط قراءة فقط بين تطبيق العيادة وصفحة الفيسبوك
 * ---------------------------------------------------------------------------
 * - نقطة النهاية: GET /api/facebook-feed  (أي مسار آخر يعيد 404)
 * - المصدر الأساسي عند وجود التوكن: Facebook Graph API v19.0
 *   بالحقول: id, message, created_time, permalink_url, full_picture فقط.
 * - المصدر الاحتياطي (ويعمل دون أي توكن): صفحة Page Plugin العامة على فيسبوك
 *   التي تُعيد آخر المنشورات العامة داخل JSON مضمَّن (timelinePosts)؛
 *   لا تتطلب تسجيل دخول ولا صلاحيات ولا مفاتيح.
 * - التوكن FB_PAGE_TOKEN (اختياري) يُقرأ من Cloudflare Secrets فقط ولا يُكتب
 *   في الكود ولا يُعاد في أي استجابة ولا يُسجَّل في السجلات.
 * - تخزين مؤقت 15 دقيقة (900 ثانية) عبر Cache API + ذاكرة العامل، مع دعم
 *   اختياري لـ KV عبر الربط FEED_CACHE. عند فشل المصدرين يعيد آخر نسخة
 *   مخزّنة (حتى لو انتهت مدتها) وإن لم توجد يعيد 200 مع items: [].
 * - CORS: يُسمح فقط لنطاق التطبيق الرسمي (وللتنمية المحلية على localhost).
 * - المخرجات: { updated_at: ISO, items: [{ id, message, created_time,
 *                                          permalink_url, image_url }] }
 */
const GRAPH_VERSION = 'v19.0';
const DEFAULT_PAGE_ID = '61590198012967';
const PAGE_URL = 'https://www.facebook.com/profile.php?id=61590198012967';
const FEED_PATH = '/api/facebook-feed';
const GRAPH_FIELDS = 'id,message,created_time,permalink_url,full_picture';
const GRAPH_LIMIT = 6;
const PLUGIN_ENDPOINT = 'https://www.facebook.com/plugins/page.php';
const PLUGIN_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CACHE_TTL_SECONDS = 900; // 15 دقيقة
const CACHE_TTL_MS = CACHE_TTL_SECONDS * 1000;
const KV_KEY = 'facebook-feed:latest';
const STORED_CACHE_CONTROL = 'public, max-age=31536000';

// النطاقات المسموح لها بقراءة الاستجابة عبر CORS (نطاق التطبيق فقط + تنمية محلية)
const ALLOWED_ORIGINS = [
  'https://taghreed-dental-clinic-app.taghreed-dental-clinic.workers.dev'
];
const LOCAL_ORIGIN_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;

// ذاكرة العامل كطبقة احتياطية سريعة داخل نفس النسخة (Isolate)
let memoryEntry = null;

function isAllowedOrigin(origin) {
  if (!origin) return false;
  return ALLOWED_ORIGINS.indexOf(origin) !== -1 || LOCAL_ORIGIN_RE.test(origin);
}

function validHttpUrl(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    return u.href;
  } catch (e) {
    return null;
  }
}

function normalizePost(post) {
  if (!post || typeof post !== 'object' || !post.id) return null;
  return {
    id: String(post.id),
    message: typeof post.message === 'string' ? post.message : '',
    created_time: typeof post.created_time === 'string' ? post.created_time : '',
    permalink_url: validHttpUrl(post.permalink_url) || PAGE_URL,
    image_url: validHttpUrl(post.full_picture) || null
  };
}

function normalizePayload(posts) {
  const items = (Array.isArray(posts) ? posts : [])
    .slice(0, GRAPH_LIMIT)
    .map(normalizePost)
    .filter(Boolean);
  return { updated_at: new Date().toISOString(), items };
}

/* ===================== التخزين المؤقت ===================== */
function cacheKeyFor(url) {
  return new URL(FEED_PATH, url.origin).href;
}

function parseEntry(raw) {
  if (!raw) return null;
  try {
    const entry = JSON.parse(raw);
    if (!entry || typeof entry !== 'object') return null;
    if (typeof entry.saved_at !== 'number' || !isFinite(entry.saved_at)) return null;
    const payload = entry.payload;
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.items)) return null;
    return { saved_at: entry.saved_at, payload: payload };
  } catch (e) {
    return null;
  }
}

function isFresh(entry) {
  if (!entry) return false;
  const age = Date.now() - entry.saved_at;
  return age >= -60000 && age < CACHE_TTL_MS;
}

async function readEntry(env, keyUrl) {
  // ذاكرة العامل أولاً إن كانت طازجة
  if (isFresh(memoryEntry)) return memoryEntry;

  // KV اختياري (إن وُجد الربط FEED_CACHE)
  try {
    if (env && env.FEED_CACHE && typeof env.FEED_CACHE.get === 'function') {
      const raw = await env.FEED_CACHE.get(KV_KEY);
      const kvEntry = parseEntry(raw);
      if (kvEntry) return kvEntry;
    }
  } catch (e) { /* تجاهل أخطاء KV */ }

  // Cache API (المسار الافتراضي دون أي إعداد إضافي)
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const hit = await caches.default.match(keyUrl);
      if (hit) {
        const cacheEntry = parseEntry(await hit.text());
        if (cacheEntry) return cacheEntry;
      }
    }
  } catch (e) { /* تجاهل أخطاء Cache API */ }

  if (memoryEntry) return memoryEntry;
  return null;
}

async function writeEntry(env, keyUrl, entry) {
  memoryEntry = entry;

  try {
    if (env && env.FEED_CACHE && typeof env.FEED_CACHE.put === 'function') {
      await env.FEED_CACHE.put(KV_KEY, JSON.stringify(entry), {
        expirationTtl: 60 * 60 * 24 * 30 // 30 يوماً كنسخة احتياطية
      });
    }
  } catch (e) { /* تجاهل أخطاء KV */ }

  try {
    if (typeof caches !== 'undefined' && caches.default) {
      await caches.default.put(keyUrl, new Response(JSON.stringify(entry), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': STORED_CACHE_CONTROL
        }
      }));
    }
  } catch (e) { /* تجاهل أخطاء Cache API */ }
}

/* ===================== Graph API (قراءة فقط) ===================== */
function resolvePageId(env) {
  const pageId = String((env && env.FB_PAGE_ID) || DEFAULT_PAGE_ID).trim();
  if (!/^[A-Za-z0-9_.-]+$/.test(pageId)) throw new Error('invalid_page_id');
  return pageId;
}

async function fetchFromGraph(env) {
  const pageId = resolvePageId(env);
  const token = env && env.FB_PAGE_TOKEN;
  if (!token) throw new Error('missing_token');

  const graphUrl = 'https://graph.facebook.com/' + GRAPH_VERSION + '/' +
    encodeURIComponent(pageId) + '/posts?fields=' + GRAPH_FIELDS +
    '&limit=' + GRAPH_LIMIT + '&access_token=' + encodeURIComponent(token);

  let res;
  try {
    res = await fetch(graphUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cf: { cacheTtl: 0, cacheEverything: false }
    });
  } catch (e) {
    throw new Error('graph_network_error');
  }
  if (!res || !res.ok) throw new Error('graph_http_' + (res ? res.status : 'unknown'));

  let data;
  try {
    data = await res.json();
  } catch (e) {
    throw new Error('graph_invalid_json');
  }
  if (!data || !Array.isArray(data.data)) throw new Error('graph_invalid_payload');
  return normalizePayload(data.data);
}

/* ===================== Page Plugin العام (بدون توكن) ===================== */
function buildPluginUrl(pageId) {
  const pageHref = 'https://www.facebook.com/profile.php?id=' + pageId;
  return PLUGIN_ENDPOINT +
    '?href=' + encodeURIComponent(pageHref) +
    '&tabs=timeline&width=500&height=700' +
    '&small_header=false&adapt_container_width=true' +
    '&hide_cover=false&show_facepile=false&locale=ar_AR';
}

// استخراج مصفوفة timelinePosts من HTML الاستجابة بمطابقة الأقواس (بدون regex غير آمن)
function extractTimelinePosts(html) {
  if (typeof html !== 'string') return null;
  const marker = '"timelinePosts":';
  const at = html.indexOf(marker);
  if (at === -1) return null;
  let i = at + marker.length;
  while (i < html.length && /\s/.test(html.charAt(i))) i++;
  if (html.charAt(i) !== '[') return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;
  for (let j = i; j < html.length; j++) {
    const ch = html.charAt(j);
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
    } else if (ch === '[') {
      depth++;
    } else if (ch === ']') {
      depth--;
      if (depth === 0) { end = j; break; }
    }
  }
  if (end === -1) return null;
  try {
    const parsed = JSON.parse(html.slice(i, end + 1));
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}

function normalizePluginPost(post, idx, usedIds) {
  if (!post || typeof post !== 'object') return null;
  const ts = Number(post.createdTime);
  if (!isFinite(ts) || ts <= 0) return null;
  const ms = ts * 1000;
  // نطاق زمني منطقي: بعد 2004 وقبل يوم من الآن
  if (ms < 1072915200000 || ms > Date.now() + 86400000) return null;
  let message = typeof post.message === 'string' ? post.message.trim() : '';
  if (!message && typeof post.linkTitle === 'string') message = post.linkTitle.trim();
  const attached = post.attachedStory && typeof post.attachedStory === 'object'
    ? post.attachedStory : null;
  // معرّف ثابت حسب وقت النشر حتى لا تتغير المعرّفات (وشارات «جديد») عند إضافة منشور أحدث
  let id = 'plugin-' + ts;
  if (usedIds) {
    if (usedIds[id]) id += '-' + idx;
    usedIds[id] = true;
  }
  return {
    id: id,
    message: message,
    created_time: new Date(ms).toISOString(),
    permalink_url: PAGE_URL,
    image_url: validHttpUrl(post.photoURL) ||
      (attached ? validHttpUrl(attached.photoURL) : null)
  };
}

async function fetchFromPlugin(env) {
  const pageId = resolvePageId(env);
  const pluginUrl = buildPluginUrl(pageId);
  let res;
  try {
    res = await fetch(pluginUrl, {
      method: 'GET',
      headers: {
        'User-Agent': PLUGIN_UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ar,en;q=0.8'
      },
      cf: { cacheTtl: 0, cacheEverything: false }
    });
  } catch (e) {
    throw new Error('plugin_network_error');
  }
  if (!res || !res.ok) throw new Error('plugin_http_' + (res ? res.status : 'unknown'));

  let html;
  try {
    html = await res.text();
  } catch (e) {
    throw new Error('plugin_read_error');
  }
  const posts = extractTimelinePosts(html);
  if (!posts) throw new Error('plugin_invalid_payload');
  const usedIds = {};
  const items = posts
    .slice(0, GRAPH_LIMIT)
    .map(function (post, idx) { return normalizePluginPost(post, idx, usedIds); })
    .filter(Boolean);
  return { updated_at: new Date().toISOString(), items: items };
}

/* ===================== الاستجابة ===================== */
function jsonResponse(body, status, opts) {
  const headers = new Headers();
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('Vary', 'Origin');
  headers.set('Cache-Control', opts.cacheControl || 'no-store');
  if (opts.cacheState) headers.set('X-Feed-Cache', opts.cacheState);

  const origin = opts.origin || '';
  if (origin && isAllowedOrigin(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Expose-Headers', 'X-Feed-Cache');
  }
  return new Response(JSON.stringify(body), { status: status || 200, headers: headers });
}

function preflightResponse(origin) {
  const headers = new Headers();
  headers.set('Vary', 'Origin');
  if (origin && isAllowedOrigin(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Accept, Content-Type');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return new Response(null, { status: 204, headers: headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') return preflightResponse(origin);

    if (request.method !== 'GET') {
      return jsonResponse(
        { error: 'method_not_allowed' },
        405,
        { origin: origin, cacheControl: 'no-store' }
      );
    }

    if (url.pathname !== FEED_PATH && url.pathname !== FEED_PATH + '/') {
      return jsonResponse(
        { error: 'not_found' },
        404,
        { origin: origin, cacheControl: 'no-store' }
      );
    }

    const keyUrl = cacheKeyFor(url);
    const cached = await readEntry(env, keyUrl);

    if (isFresh(cached)) {
      const ageSeconds = Math.max(0, Math.floor((Date.now() - cached.saved_at) / 1000));
      return jsonResponse(cached.payload, 200, {
        origin: origin,
        cacheState: 'HIT',
        cacheControl: 'public, max-age=' + Math.max(0, CACHE_TTL_SECONDS - ageSeconds)
      });
    }

    let fresh = null;
    if (env && env.FB_PAGE_TOKEN) {
      try {
        fresh = await fetchFromGraph(env);
      } catch (err) {
        // رسائل الأخطاء الداخلية آمنة ولا تتضمن التوكن أو الرابط
        console.warn('[facebook-feed] ' + String(err && err.message ? err.message : 'graph_error'));
      }
    }
    if (!fresh) {
      try {
        fresh = await fetchFromPlugin(env);
      } catch (err) {
        console.warn('[facebook-feed] ' + String(err && err.message ? err.message : 'plugin_error'));
      }
    }

    if (fresh) {
      await writeEntry(env, keyUrl, { saved_at: Date.now(), payload: fresh });
      return jsonResponse(fresh, 200, {
        origin: origin,
        cacheState: 'MISS',
        cacheControl: 'public, max-age=' + CACHE_TTL_SECONDS
      });
    }

    // فشل المصدران (Graph إن وُجد، ثم Page Plugin): آخر نسخة مخزّنة (حتى لو تجاوزت 15 دقيقة)، وإلا 200 مع قائمة فارغة
    if (cached && cached.payload && Array.isArray(cached.payload.items)) {
      return jsonResponse(cached.payload, 200, {
        origin: origin,
        cacheState: 'STALE',
        cacheControl: 'no-store'
      });
    }

    return jsonResponse(
      { updated_at: new Date().toISOString(), items: [] },
      200,
      { origin: origin, cacheState: 'EMPTY', cacheControl: 'no-store' }
    );
  }
};
