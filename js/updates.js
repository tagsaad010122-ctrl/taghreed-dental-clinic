/**
 * تحديثات العيادة من صفحة الفيسبوك — عيادة د. تغريد سعد أبو حطب
 * ---------------------------------------------------------------------------
 * - يحمّل آخر 6 منشورات من واجهة العامل /api/facebook-feed (نفس الأصل) ثم من
 *   عامل التحديثات المستقل، ثم من الجسر اليدوي data/facebook.json، ثم من
 *   النسخة المحلية المخزّنة (localStorage) عند انقطاع الاتصال.
 * - لا يستخدم أي توكن أو مفاتيح في الواجهة؛ القراءة فقط.
 * - يقارن المنشورات بآخر زيارة (clinic_fb_last_seen) ويضع شارة «جديد» على
 *   المنشورات غير المقروءة، وشارة عدّادية على عنصر «التحديثات» في شريط التنقل
 *   وقائمة المزيد في الصفحات غير المعروضة فيها البطاقة.
 * - البطاقة الرئيسية (index.html) وصفحة updates.html تعرضان المحتوى عبر mount().
 * - يعمل دون اتصال بآخر نسخة محفوظة مع بيان «آخر تحديث منذ …».
 * - الواجهة العامة: window.ClinicUpdates = { load, mount, refresh, render,
 *     getItems, getState, getUnreadCount, markSeen, syncNavBadge,
 *     formatRelative, excerpt, CONFIG }
 */
(function (global) {
  'use strict';

  /* ===================== الثوابت ===================== */
  var PAGE_URL = 'https://www.facebook.com/profile.php?id=61590198012967';
  var SAME_ORIGIN_ENDPOINT = '/api/facebook-feed';
  var WORKER_ENDPOINT = 'https://facebook-feed-worker.taghreed-dental-clinic.workers.dev/api/facebook-feed';
  var MANUAL_BRIDGE_URL = 'data/facebook.json';
  var CACHE_KEY = 'clinic_fb_cache';
  var SEEN_KEY = 'clinic_fb_last_seen';
  var MAX_ITEMS = 6;
  var EXCERPT_LEN = 120;
  var FETCH_TIMEOUT_MS = 4500;
  var MANUAL_TIMEOUT_MS = 3500;
  var REUSE_MS = 15 * 60 * 1000;   // 15 دقيقة: صلاحية النسخة المحلية
  var POLL_MS = 5 * 60 * 1000;     // 5 دقائق: إعادة الفحص أثناء فتح البطاقة
  var SEEN_LIMIT = 60;             // أقصى عدد معرّفات محفوظة في آخر زيارة

  /* ===================== الحالة ===================== */
  var state = {
    items: [],
    updatedAt: '',
    source: '',           // worker | manual | cache | empty
    offline: false,
    stale: false,
    loading: false,
    loaded: false,
    unreadIds: [],
    navUnread: 0,
    root: null,
    lastLoadAt: 0,
    pollTimer: null
  };
  var loadPromise = null;
  var toastTimer = null;
  var boundRoots = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  var wired = false;

  /* ===================== أدوات مساعدة ===================== */
  function t(key, vars) { return typeof global.t === 'function' ? global.t(key, vars) : key; }
  function isEn() {
    var I18n = global.ClinicI18n;
    if (I18n && typeof I18n.isRTL === 'function') return !I18n.isRTL();
    return document.documentElement.lang === 'en';
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function isOnline() {
    return !(typeof navigator !== 'undefined' && navigator.onLine === false);
  }
  function config() {
    var c = global.CLINIC_FEED_CONFIG;
    return (c && typeof c === 'object') ? c : {};
  }
  function workerEndpoint() {
    var c = config();
    if (Object.prototype.hasOwnProperty.call(c, 'workerUrl')) {
      if (c.workerUrl === false || c.workerUrl === null) return '';
      return typeof c.workerUrl === 'string' ? c.workerUrl.trim() : WORKER_ENDPOINT;
    }
    return WORKER_ENDPOINT;
  }
  function manualUrl() {
    var c = config();
    return (typeof c.manualUrl === 'string' && c.manualUrl.trim()) ? c.manualUrl.trim() : MANUAL_BRIDGE_URL;
  }
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function safeUrl(value, allowAssetRelative) {
    if (typeof value !== 'string') return null;
    var v = value.trim();
    if (!v) return null;
    if (allowAssetRelative && /^(assets\/|\.\/assets\/)/.test(v)) return v;
    try {
      var u = new URL(v, global.location.href);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (e) { /* رابط غير صالح */ }
    return null;
  }
  function parseTime(value) {
    if (!value) return NaN;
    var ts = Date.parse(value);
    return isFinite(ts) ? ts : NaN;
  }
  function storageGet(key) {
    try { return global.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, val) {
    try { global.localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }

  /* ===================== تطبيع البيانات ===================== */
  function normalizeItem(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var id = raw.id != null ? String(raw.id).trim() : '';
    var message = typeof raw.message === 'string' ? raw.message
      : (typeof raw.text === 'string' ? raw.text : '');
    var created = typeof raw.created_time === 'string' ? raw.created_time
      : (typeof raw.created_at === 'string' ? raw.created_at : '');
    var link = safeUrl(raw.permalink_url || raw.url, false) || PAGE_URL;
    var image = safeUrl(raw.image_url || raw.full_picture || raw.image || raw.picture, true);
    if (!id) id = 'manual-' + hash(message + '|' + created + '|' + link) + '-' + (idx || 0);
    return {
      id: id,
      message: message,
      created_time: created,
      permalink_url: link,
      image_url: image
    };
  }

  function normalizeItems(list) {
    var items = (Array.isArray(list) ? list : []).map(normalizeItem).filter(Boolean);
    items.sort(function (a, b) {
      var ta = parseTime(a.created_time), tb = parseTime(b.created_time);
      var va = isFinite(ta) ? ta : -Infinity;
      var vb = isFinite(tb) ? tb : -Infinity;
      return vb - va;
    });
    if (items.length > MAX_ITEMS) items = items.slice(0, MAX_ITEMS);
    return items;
  }

  function normalizePayload(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.items)) return null;
    var updatedAt = typeof data.updated_at === 'string' ? data.updated_at : '';
    if (!isFinite(parseTime(updatedAt))) updatedAt = '';
    return { items: normalizeItems(data.items), updated_at: updatedAt };
  }

  /* ===================== التخزين المحلي ===================== */
  function readCache() {
    var raw = storageGet(CACHE_KEY);
    if (!raw) return null;
    try {
      var c = JSON.parse(raw);
      if (!c || typeof c !== 'object' || !Array.isArray(c.items)) return null;
      return {
        saved_at: typeof c.saved_at === 'string' ? c.saved_at : '',
        updated_at: typeof c.updated_at === 'string' ? c.updated_at : '',
        source: typeof c.source === 'string' ? c.source : 'cache',
        items: normalizeItems(c.items)
      };
    } catch (e) { return null; }
  }

  function writeCache(payload, source) {
    if (!payload || !payload.items || !payload.items.length) return;
    var now = new Date().toISOString();
    storageSet(CACHE_KEY, JSON.stringify({
      saved_at: now,
      updated_at: payload.updated_at || now,
      source: source || 'worker',
      items: payload.items
    }));
  }

  function readSeen() {
    var raw = storageGet(SEEN_KEY);
    if (!raw) return null;
    if (raw.charAt(0) !== '{') {
      // توافق مع النسخ القديمة: نص ISO فقط ⇒ يُعتبر خط أساس دون شارات
      return { at: raw, updated_at: raw, ids: null };
    }
    try {
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return null;
      return {
        at: typeof s.at === 'string' ? s.at : '',
        updated_at: typeof s.updated_at === 'string' ? s.updated_at : '',
        ids: Array.isArray(s.ids) ? s.ids.map(String) : null
      };
    } catch (e) { return null; }
  }

  function computeUnread(items) {
    var seen = readSeen();
    if (!seen || !Array.isArray(seen.ids)) return []; // أول زيارة: خط أساس بلا شارات
    var known = {};
    seen.ids.forEach(function (id) { known[id] = 1; });
    return (items || []).filter(function (it) { return !known[it.id]; })
      .map(function (it) { return it.id; });
  }

  function markSeen() {
    if (!state.items.length) return false;
    var seen = readSeen();
    var ids = [], known = {};
    function add(id) { if (id && !known[id]) { known[id] = 1; ids.push(id); } }
    state.items.forEach(function (it) { add(it.id); });
    if (seen && seen.ids) seen.ids.forEach(add);
    if (ids.length > SEEN_LIMIT) ids = ids.slice(0, SEEN_LIMIT);
    storageSet(SEEN_KEY, JSON.stringify({
      at: new Date().toISOString(),
      updated_at: state.updatedAt || '',
      ids: ids
    }));
    // نُخفي شارة شريط التنقل بعد العرض، مع إبقاء شارات «جديد» داخل الصفحة الحالية
    state.navUnread = 0;
    return true;
  }

  /* ===================== الشبكة ===================== */
  function fetchJson(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
        reject(new Error('timeout'));
      }, timeoutMs || FETCH_TIMEOUT_MS);
      function done(fn, val) { clearTimeout(timer); fn(val); }
      fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        headers: { Accept: 'application/json' },
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        if (!res || !res.ok) { done(reject, new Error('http_' + (res ? res.status : '0'))); return; }
        return res.text();
      }).then(function (text) {
        if (text == null) return;
        if (!text) { done(reject, new Error('empty')); return; }
        var data;
        try { data = JSON.parse(text); } catch (e) { done(reject, new Error('bad_json')); return; }
        if (!data || typeof data !== 'object' || !Array.isArray(data.items)) {
          done(reject, new Error('bad_shape')); return;
        }
        done(resolve, data);
      }).catch(function (err) { done(reject, err); });
    });
  }

  async function tryManual() {
    try {
      var data = await fetchJson(manualUrl(), MANUAL_TIMEOUT_MS);
      return normalizePayload(data);
    } catch (e) { return null; }
  }

  /** المصادر الحية بالترتيب: نفس الأصل ← عامل التحديثات ← الجسر اليدوي */
  async function fetchLive() {
    var remote = null;
    var urls = [SAME_ORIGIN_ENDPOINT];
    var w = workerEndpoint();
    if (w && urls.indexOf(w) === -1) urls.push(w);
    for (var i = 0; i < urls.length; i++) {
      try {
        var data = await fetchJson(urls[i], FETCH_TIMEOUT_MS);
        var p = normalizePayload(data);
        if (p) {
          remote = p;
          if (p.items.length) break;
        }
      } catch (e) { /* نجرّب المصدر التالي */ }
    }
    var manual = await tryManual();
    if (remote && remote.items.length) {
      return { items: remote.items, updatedAt: remote.updated_at, source: 'worker' };
    }
    if (manual && manual.items.length) {
      return { items: manual.items, updatedAt: manual.updated_at, source: 'manual' };
    }
    if (remote) return { items: [], updatedAt: remote.updated_at, source: 'worker' };
    if (manual) return { items: [], updatedAt: manual.updated_at, source: 'manual' };
    return null;
  }

  async function runLoad() {
    var online = isOnline();
    var result = null;
    var live = null;
    if (online) {
      try { live = await fetchLive(); } catch (e) { live = null; }
    }
    if (live) {
      if (live.items.length) {
        writeCache(live, live.source);
        result = { items: live.items, updatedAt: live.updatedAt, source: live.source, offline: false, stale: false };
      } else {
        var cachedEmpty = readCache();
        if (cachedEmpty && cachedEmpty.items.length) {
          result = {
            items: cachedEmpty.items,
            updatedAt: cachedEmpty.updated_at || cachedEmpty.saved_at,
            source: 'cache', offline: false, stale: true
          };
        } else {
          result = { items: [], updatedAt: live.updatedAt, source: live.source, offline: false, stale: false };
        }
      }
    } else {
      var cached = readCache();
      if (cached && cached.items.length) {
        result = {
          items: cached.items,
          updatedAt: cached.updated_at || cached.saved_at,
          source: 'cache', offline: true, stale: true
        };
      } else if (!online) {
        // قد يخدم Service Worker الجسر اليدوي من ذاكرته دون اتصال
        var manual = await tryManual();
        if (manual && manual.items.length) {
          result = { items: manual.items, updatedAt: manual.updated_at, source: 'manual', offline: true, stale: false };
        }
      }
      if (!result) result = { items: [], updatedAt: '', source: 'empty', offline: !online, stale: false };
    }
    return result;
  }

  function applyResult(result) {
    state.items = result.items || [];
    state.updatedAt = result.updatedAt || '';
    state.source = result.source || 'empty';
    state.offline = !!result.offline;
    state.stale = !!result.stale;
    state.unreadIds = computeUnread(state.items);
    state.navUnread = state.unreadIds.length;
  }

  /* ===================== شريط التنقل ===================== */
  function syncNavBadge() {
    var count = state.navUnread || 0;
    document.querySelectorAll('[data-updates-nav-badge]').forEach(function (el) {
      if (count > 0) {
        el.textContent = count > 9 ? '9+' : String(count);
        el.hidden = false;
      } else {
        el.textContent = '';
        el.hidden = true;
      }
    });
    document.querySelectorAll('.nav-item[data-nav="updates"]').forEach(function (link) {
      if (count > 0) link.setAttribute('aria-label', t('updates.unread_aria', { count: count }));
      else link.removeAttribute('aria-label');
    });
    document.querySelectorAll('[data-updates-menu-badge]').forEach(function (el) {
      el.hidden = !(count > 0);
    });
  }

  /* ===================== التنسيق والوقت ===================== */
  function formatUnit(n, singularBase, pluralBase) {
    if (n === 1) return t('updates.' + singularBase + '_ago');
    if (n === 2) return t('updates.' + pluralBase + '_two');
    if (n >= 3 && n <= 10) return t('updates.' + pluralBase + '_many', { n: n });
    return t('updates.' + pluralBase + '_ago', { n: n });
  }

  function absoluteDate(iso) {
    var ts = parseTime(iso);
    if (!isFinite(ts)) return '';
    var d = new Date(ts);
    try {
      var loc = isEn() ? 'en-GB' : 'ar-EG';
      return new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }

  /** وقت نسبي ثنائي اللغة: منذ 5 دقائق / 5 minutes ago — مع تاريخ كامل بعد 30 يوماً */
  function relTime(iso, nowMs) {
    var ts = parseTime(iso);
    if (!isFinite(ts)) return '';
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    var sec = Math.max(0, Math.floor((now - ts) / 1000));
    if (sec < 60) return t('updates.just_now');
    var min = Math.floor(sec / 60);
    if (min < 60) return formatUnit(min, 'minute', 'minutes');
    var hrs = Math.floor(min / 60);
    if (hrs < 24) return formatUnit(hrs, 'hour', 'hours');
    var days = Math.floor(hrs / 24);
    if (days < 30) return formatUnit(days, 'day', 'days');
    return absoluteDate(iso);
  }

  /** أول 120 حرفاً من نص المنشور مع قصّ على حدود كلمة */
  function excerptOf(message) {
    var text = String(message || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    if (text.length <= EXCERPT_LEN) return text;
    var cut = text.slice(0, EXCERPT_LEN);
    var sp = cut.lastIndexOf(' ');
    if (sp > 60) cut = cut.slice(0, sp);
    return cut.replace(/[\s,.;:،؛]+$/, '') + '…';
  }

  /* ===================== الأيقونات ===================== */
  var ICON_FB = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>';
  var ICON_SHARE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  var ICON_OFFLINE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.5a10 10 0 0 1 3.5-2.3"/><path d="M19 12.5a10 10 0 0 0-8.4-2.4"/><path d="M1.5 9a15 15 0 0 1 4.2-2.7"/><path d="M22.5 9a15 15 0 0 0-11.3-3.5"/><path d="M12 20h.01"/></svg>';
  var ICON_EMPTY = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M7 9h10M7 13h6"/><path d="M17.5 15.5l3 3M20.5 15.5l-3 3"/></svg>';

  /* ===================== القوالب ===================== */
  function skeletonHtml() {
    var cards = '';
    for (var i = 0; i < 3; i++) {
      cards += '<div class="update-card update-skeleton" aria-hidden="true">' +
        '<div class="update-skeleton-media"></div>' +
        '<div class="update-skeleton-body">' +
          '<span class="update-skeleton-line w60"></span>' +
          '<span class="update-skeleton-line"></span>' +
          '<span class="update-skeleton-line w85"></span>' +
          '<span class="update-skeleton-line w40"></span>' +
        '</div>' +
      '</div>';
    }
    return '<div class="updates-status updates-status-loading" role="status">' +
        '<span class="updates-spinner" aria-hidden="true"></span>' +
        '<span>' + esc(t('updates.loading')) + '</span>' +
      '</div>' +
      '<div class="updates-grid" aria-hidden="true">' + cards + '</div>';
  }

  function statusHtml() {
    var parts = [];
    if (state.offline) {
      parts.push('<span class="updates-chip updates-chip-offline">' + ICON_OFFLINE + '<span>' + esc(t('updates.offline')) + '</span></span>');
    }
    var stamp = state.updatedAt;
    if (stamp) {
      var rel = relTime(stamp);
      if (rel) {
        parts.push('<span class="updates-updated">' + esc(t('updates.last_updated', { time: rel })) + '</span>');
      }
    }
    if (!parts.length) return '';
    return '<div class="updates-status">' + parts.join('') + '</div>';
  }

  function cardHtml(it, idx) {
    var isNew = state.unreadIds.indexOf(it.id) !== -1;
    var text = excerptOf(it.message);
    var time = relTime(it.created_time);
    var abs = absoluteDate(it.created_time);
    var media = it.image_url
      ? '<div class="update-media"><img src="' + esc(it.image_url) + '" alt="' + esc(t('updates.image_alt')) +
        '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-update-img></div>'
      : '';
    return '<article class="card update-card' + (isNew ? ' is-new' : '') + '" data-update-id="' + esc(it.id) + '">' +
      media +
      '<div class="update-body">' +
        '<div class="update-meta">' +
          (isNew ? '<span class="update-new-badge">' + esc(t('updates.new')) + '</span>' : '') +
          (time ? '<time class="update-time" datetime="' + esc(it.created_time) + '" title="' + esc(abs) + '" dir="auto">' + esc(time) + '</time>' : '') +
        '</div>' +
        '<p class="update-message" dir="auto">' +
          (text ? esc(text) : '<span class="update-no-text">' + esc(t('updates.no_text')) + '</span>') +
        '</p>' +
        '<div class="update-actions">' +
          '<a class="btn btn-primary update-more" href="' + esc(it.permalink_url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(t('updates.post_link_aria')) + '">' +
            ICON_FB + '<span>' + esc(t('updates.read_more')) + '</span></a>' +
          '<button class="btn update-share" type="button" data-update-share="' + idx + '" aria-label="' + esc(t('updates.share_aria')) + '">' +
            ICON_SHARE + '<span>' + esc(t('updates.share')) + '</span></button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function emptyHtml() {
    return '<div class="card updates-empty">' +
      '<span class="updates-empty-icon" aria-hidden="true">' + ICON_EMPTY + '</span>' +
      '<h3>' + esc(t('updates.empty')) + '</h3>' +
      '<p>' + esc(t('updates.empty_hint')) + '</p>' +
      '<a class="btn btn-primary updates-follow" href="' + esc(PAGE_URL) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(t('updates.page_link_aria')) + '">' +
        ICON_FB + '<span>' + esc(t('updates.follow_page')) + '</span></a>' +
    '</div>';
  }

  function viewHtml() {
    if (state.loading && !state.loaded) return skeletonHtml();
    var html = statusHtml();
    if (!state.items.length) return html + emptyHtml();
    html += '<div class="updates-grid">' + state.items.map(cardHtml).join('') + '</div>';
    html += '<div class="updates-footer"><a class="btn updates-viewall" href="' + esc(PAGE_URL) +
      '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(t('updates.page_link_aria')) + '">' +
      ICON_FB + '<span>' + esc(t('updates.view_all')) + '</span></a></div>';
    return html;
  }

  function setRootBusy(root, busy) {
    if (!root) return;
    try { root.setAttribute('aria-busy', busy ? 'true' : 'false'); } catch (e) {}
  }

  function renderInto(root) {
    if (!root) return;
    var busy = state.loading && !state.loaded;
    setRootBusy(root, busy);
    root.innerHTML = viewHtml();
    root.setAttribute('data-updates-state', busy ? 'loading' : (state.items.length ? 'ready' : 'empty'));
    root.setAttribute('data-updates-source', state.source || '');
    root.setAttribute('data-updates-offline', state.offline ? 'true' : 'false');
  }

  /* ===================== المشاركة ===================== */
  function showToast(msg) {
    if (typeof global.toast === 'function') { global.toast(msg); return; }
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2800);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text, done) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (legacyCopy(text)) done(); else global.prompt('', text);
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      global.prompt('', text);
    }
  }

  function sharePost(idx) {
    var it = state.items[idx];
    if (!it) return;
    var url = it.permalink_url || PAGE_URL;
    var title = t('updates.share_title');
    var text = excerptOf(it.message) || t('updates.no_text');
    function fallback() { copyText(url, function () { showToast(t('updates.share_copied')); }); }
    if (navigator.share && typeof navigator.share === 'function') {
      try {
        navigator.share({ title: title, text: text, url: url }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallback();
        });
      } catch (e) { fallback(); }
    } else {
      fallback();
    }
  }

  /* ===================== ربط الأحداث داخل الجذر ===================== */
  function bindRoot(root) {
    if (!root) return;
    if (boundRoots) {
      if (boundRoots.has(root)) return;
      boundRoots.add(root);
    } else if (root.__clinicUpdatesBound) return;
    else root.__clinicUpdatesBound = true;

    root.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-update-share]') : null;
      if (!btn || !root.contains(btn)) return;
      var idx = parseInt(btn.getAttribute('data-update-share'), 10);
      if (!isNaN(idx)) sharePost(idx);
    });
    // خطأ تحميل الصورة لا يُصعد (capture): نخفي حاوية الصورة ونُبقي النص
    root.addEventListener('error', function (e) {
      var img = e.target;
      if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-update-img')) return;
      var media = img.closest ? img.closest('.update-media') : null;
      if (media) media.hidden = true;
    }, true);
  }

  /* ===================== التحميل والعرض ===================== */
  function load() {
    if (loadPromise) return loadPromise;
    state.loading = true;
    loadPromise = runLoad().then(function (result) {
      state.loading = false;
      state.loaded = true;
      applyResult(result);
    }).catch(function () {
      state.loading = false;
      state.loaded = true;
      var cached = readCache();
      applyResult({
        items: (cached && cached.items) || [],
        updatedAt: (cached && (cached.updated_at || cached.saved_at)) || '',
        source: cached && cached.items.length ? 'cache' : 'empty',
        offline: true,
        stale: !!(cached && cached.items.length)
      });
    }).then(function () {
      state.lastLoadAt = Date.now();
      var root = state.root;
      if (root && root.isConnected !== false && document.documentElement.contains(root)) {
        renderInto(root);
        if (state.items.length) markSeen();
      }
      syncNavBadge();
      loadPromise = null;
      return state;
    });
    return loadPromise;
  }

  function refresh() { return load(); }

  function mount(root) {
    if (!root) return;
    state.root = root;
    bindRoot(root);
    if (state.loaded) {
      renderInto(root);
      if (state.items.length) markSeen();
      syncNavBadge();
    } else {
      setRootBusy(root, true);
      root.setAttribute('data-updates-state', 'loading');
      root.innerHTML = skeletonHtml();
      load();
    }
    startPolling();
  }

  /* ===================== إعادة الفحص الدوري ===================== */
  function rootActive() {
    var root = state.root;
    return !!(root && root.isConnected !== false && document.documentElement.contains(root));
  }

  function startPolling() {
    if (state.pollTimer) return;
    state.pollTimer = setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      if (!rootActive()) return;
      if (Date.now() - state.lastLoadAt < POLL_MS) return;
      load();
    }, 60000);
  }

  /* ===================== التهيئة ===================== */
  function primeFromCache() {
    if (state.loaded || state.loading) return;
    var c = readCache();
    if (!c || !c.items.length) return;
    state.items = c.items;
    state.updatedAt = c.updated_at || c.saved_at || '';
    state.source = 'cache';
    state.unreadIds = computeUnread(state.items);
    state.navUnread = state.unreadIds.length;
  }

  function onLanguageChanged() {
    if (rootActive()) renderInto(state.root);
    syncNavBadge();
  }

  function wire() {
    if (wired) return;
    wired = true;
    primeFromCache();
    syncNavBadge();
    load();

    document.addEventListener('languageChanged', onLanguageChanged);

    global.addEventListener('online', function () {
      load();
    });
    global.addEventListener('offline', function () {
      if (!state.items.length) return;
      state.offline = true;
      if (rootActive()) renderInto(state.root);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && rootActive() && Date.now() - state.lastLoadAt >= POLL_MS) {
        load();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire, { once: true });
  } else {
    wire();
  }

  /* ===================== الواجهة العامة ===================== */
  global.ClinicUpdates = {
    load: load,
    refresh: refresh,
    mount: mount,
    render: function () { if (rootActive()) renderInto(state.root); },
    getItems: function () { return state.items.slice(); },
    getState: function () {
      return {
        items: state.items.slice(),
        updatedAt: state.updatedAt,
        source: state.source,
        offline: state.offline,
        stale: state.stale,
        loading: state.loading,
        loaded: state.loaded,
        unreadIds: state.unreadIds.slice(),
        unreadCount: state.navUnread || 0
      };
    },
    getUnreadCount: function () { return state.navUnread || 0; },
    markSeen: markSeen,
    syncNavBadge: syncNavBadge,
    formatRelative: relTime,
    excerpt: excerptOf,
    CONFIG: {
      PAGE_URL: PAGE_URL,
      SAME_ORIGIN_ENDPOINT: SAME_ORIGIN_ENDPOINT,
      WORKER_ENDPOINT: WORKER_ENDPOINT,
      MANUAL_BRIDGE_URL: MANUAL_BRIDGE_URL,
      CACHE_KEY: CACHE_KEY,
      SEEN_KEY: SEEN_KEY,
      MAX_ITEMS: MAX_ITEMS,
      EXCERPT_LEN: EXCERPT_LEN,
      REFRESH_MS: REUSE_MS,
      POLL_MS: POLL_MS
    }
  };
})(window);
