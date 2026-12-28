/**
 * تطبيق عيادة د. تغريد سعد أبو حطب — PWA خالص (Vanilla JS) ثنائي اللغة (AR/EN)
 * يغطي الأقسام الـ 18 دون خادم أو قاعدة بيانات؛ كل بيانات المستخدم محفوظة محلياً فقط.
 * التبديل بين العربية والإنجليزية فوري من الذاكرة دون إعادة تحميل الصفحة.
 */
(function () {
  'use strict';

  /* ===================== أدوات الترجمة ===================== */
  var I18n = window.ClinicI18n;
  function t(key, vars) { return window.t ? window.t(key, vars) : key; }
  function td(obj, field) { return I18n ? I18n.td(obj, field) : window.t(obj[field]); }
  function tv(obj, field) { return I18n ? I18n.tv(obj, field) : (obj[field] || ''); }
  function tdStr(ar, en) { return td({ v: ar, v_en: en }, 'v'); }
  function topicsEn() { return (I18n && I18n.topicsEn()) || { categories: {}, topics: {} }; }
  function isEn() { return I18n ? !I18n.isRTL() : false; }
  function localizedList(obj, field, fallback) {
    return (isEn() && Array.isArray(obj[field + '_en']) && obj[field + '_en'].length)
      ? obj[field + '_en'] : (obj[field] || fallback || []);
  }
  function topicObj(topic, field) {
    var en = topicsEn().topics[topic.id] || {};
    var o = {}; o[field] = topic[field]; o[field + '_en'] = en[field];
    return o;
  }
  function categoryObj(cat) {
    return { label: cat.label, label_en: topicsEn().categories[cat.id] };
  }

  /* ===================== بيانات العيادة (مضمّنة) ===================== */
  var CLINIC = {
    get name() { return t('clinic.name'); },
    get specialty() { return t('clinic.specialty'); },
    get address() { return t('clinic.location'); },
    phoneDisplay: '01018450815',
    phoneHref: 'tel:01018450815',
    whatsapp: 'https://wa.me/201018450815',
    facebook: 'https://www.facebook.com/profile.php?id=61590198012967',
    maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('مسجد السبعة قرية ديبي رشيد'),
    get hours() { return t('clinic.hours'); }
  };

  var APP_VERSION = '2.0.0';
  var CACHE_NAME = 'taghrid-dental-v11';
  var KEYS = {
    theme: 'clinic_theme',
    favorites: 'clinic_favorites',
    mycare: 'clinic_mycare',
    checklist: 'clinic_checklist',
    fontSize: 'clinic_font_size',
    lastSeen: 'clinic_last_seen_version',
    reminders: 'clinic_reminders',
    offlineReady: 'clinic_offline_ready',
    fbLastSeen: 'clinic_fb_last_seen',
    fbCache: 'clinic_fb_cache'
  };

  /* ===================== أيقونات SVG مدمجة ===================== */
  var ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',
    whatsapp: '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.8 8.6c.3-.3.6-.3.9 0l.8 1c.3.3.2.7-.1 1l-.4.4c.5 1 1.3 1.8 2.3 2.3l.4-.4c.3-.3.7-.4 1-.1l1 .8c.3.3.3.6 0 .9l-.6.6c-.5.5-1.3.6-2 .3a8 8 0 0 1-4.3-4.3c-.3-.7-.2-1.5.3-2z"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.8"/>',
    shield: '<path d="M12 2l8 4v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>',
    brush: '<path d="M4 20c2.5-1 4-3 4-6l6-6 2 2-6 6c-3 0-5 1.5-6 4z"/><path d="M14 6l3-3 4 4-3 3"/>',
    tool: '<path d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.9L3 18l3 3 5.8-5.8a4.5 4.5 0 0 0 5.9-5.9z"/>',
    braces: '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 7v10M12 7v10M16 7v10"/>',
    child: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/><path d="M10 8h.01M14 8h.01"/>',
    alert: '<path d="M10.3 3.9L2.5 17.5A2 2 0 0 0 4.2 20.5h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    bookOpen: '<path d="M12 6.5C10 4.8 7.5 4 3 4v15c4.5 0 7 .8 9 2.5 2-1.7 4.5-2.5 9-2.5V4c-4.5 0-7 .8-9 2.5z"/><path d="M12 6.5v15"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 15h8M8 18h5"/>',
    download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    back: '<path d="M19 12H5m0 0l6-6m-6 6l6 6"/>',
    slides: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 20h8M12 18v2M10 11l2-2 2 2M12 9v5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8z"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>'
  };

  var CATEGORY_ICONS = {
    daily: 'brush', gum: 'shield', treatment: 'tool',
    ortho: 'braces', kids: 'child', emergency: 'alert', general: 'bookOpen'
  };

  function icon(name, size) {
    var s = size || 20;
    return '<svg class="icon-sm" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" ' +
      'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.info) + '</svg>';
  }

  /* ===================== أدوات التخزين والنصوص ===================== */
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function normalizeArabic(text) {
    return String(text || '').toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '').replace(/[\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  }
  function normalizeSearch(text) {
    return isEn() ? String(text || '').toLowerCase().replace(/\s+/g, ' ').trim() : normalizeArabic(text);
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function shareText(title, text, url) {
    if (navigator.share) {
      return navigator.share({ title: title, text: text, url: url }).catch(function () {});
    }
    var payload = (text ? text + '\n' : '') + (url || location.href);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(payload).then(function () { toast(t('msg.copiedLink')); })
        .catch(function () { toast(payload); });
    }
    toast(payload);
    return Promise.resolve();
  }

  /* ===================== حالة التطبيق ===================== */
  var state = {
    page: document.body.getAttribute('data-page') || 'home',
    params: new URLSearchParams(location.search),
    topics: [],
    categories: [],
    data: {},
    favorites: new Set(),
    fontSize: read(KEYS.fontSize, 1),
    query: '',
    activeCat: 'all',
    baType: 'all',
    downloading: false
  };

  // ترحيل المفضلة من المفتاح القديم إن وُجد
  (function () {
    var old = read('taghrid_clinic_favorites', null);
    var cur = read(KEYS.favorites, old || []);
    state.favorites = new Set(Array.isArray(cur) ? cur : []);
    if (old && !read(KEYS.favorites, null)) write(KEYS.favorites, Array.from(state.favorites));
  })();

  var appEl = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }

  /* ===================== تحميل البيانات ===================== */
  function loadJson(url, fallback) {
    return fetch(url, { cache: 'default' })
      .then(function (r) { return r.ok ? r.json() : fallback; })
      .catch(function () { return fallback; });
  }
  function loadTopics() {
    if (state.topics.length) return Promise.resolve();
    return loadJson('data/topics.json', window.TOPICS_DATA || { topics: [], categories: [] })
      .then(function (d) {
        state.topics = d.topics || [];
        state.categories = d.categories || [];
      });
  }
  function loadNamed(name, file, fallback) {
    if (state.data[name]) return Promise.resolve(state.data[name]);
    return loadJson(file, fallback).then(function (d) { state.data[name] = d; return d; });
  }

  // بيانات احتياطية مدمجة تعمل حتى عند فتح الصفحات من القرص مباشرة
  var FALLBACK = {
    faq: { items: [
      { id: 'f1', question: 'هل أحتاج إلى موعد مسبق؟', question_en: 'Do I need an appointment in advance?', answer: 'يُفضّل الحجز مسبقاً عبر واتساب لتنظيم وقتك وتقليل الانتظار.', answer_en: 'Booking in advance via WhatsApp is recommended to organize your time and reduce waiting.' },
      { id: 'f2', question: 'ما هي أوقات العمل؟', question_en: 'What are the clinic hours?', answer: 'السبت إلى الخميس من 2 ظهراً حتى 8 مساءً، والجمعة مغلق.', answer_en: 'Saturday to Thursday from 2 PM to 8 PM; closed on Friday.' },
      { id: 'f3', question: 'هل تقبل التأمين الصحي؟', question_en: 'Does the clinic accept health insurance?', answer: 'يُرجى التواصل مع العيادة للتحقق من تفاصيل التغطية.', answer_en: 'Please contact the clinic to verify coverage details.' },
      { id: 'f4', question: 'كم تستغرق جلسة التقويم؟', question_en: 'How long does an orthodontic appointment take?', answer: 'تختلف المدة حسب الحالة وتُحدّد بعد الفحص.', answer_en: 'Duration varies by case and is determined after examination.' },
      { id: 'f5', question: 'هل زراعة الأسنان مؤلمة؟', question_en: 'Is dental implant placement painful?', answer: 'تُجرى تحت تخدير موضعي وتُشرح التفاصيل قبل الإجراء.', answer_en: 'It is performed under local anesthesia and details are explained beforehand.' },
      { id: 'f6', question: 'كيف أحافظ على نظافة الأسنان بعد الحشو؟', question_en: 'How do I keep my teeth clean after a filling?', answer: 'تنظيف لطيف بفرشاة ناعمة ومعجون فلورايد مرتين يومياً.', answer_en: 'Gentle brushing with a soft brush and fluoride toothpaste twice a day.' }
    ]},
    services: { priceNote: 'الأسعار تقديرية وتختلف حسب الحالة، والسعر النهائي يُحدّد بعد الفحص.', priceNote_en: 'Prices are indicative and vary by case; the final price is determined after examination.', items: [
      { id: 's1', icon: 'shield', name: 'الفحص والوقاية', name_en: 'Examination & Prevention', desc: 'فحص شامل وخطة وقاية', desc_en: 'Complete exam and prevention plan', price: '' },
      { id: 's2', icon: 'brush', name: 'تنظيف الأسنان', name_en: 'Dental Cleaning', desc: 'إزالة الجير والتلميع', desc_en: 'Tartar removal and polishing', price: '' },
      { id: 's3', icon: 'tool', name: 'الحشوات', name_en: 'Fillings', desc: 'ترميم التسوس', desc_en: 'Restoring decay', price: '' },
      { id: 's4', icon: 'braces', name: 'تقويم الأسنان', name_en: 'Orthodontics', desc: 'تقييم ومتابعة العلاج', desc_en: 'Assessment and follow-up', price: '' },
      { id: 's5', icon: 'child', name: 'أسنان الأطفال', name_en: "Children's Dentistry", desc: 'وقاية ومتابعة', desc_en: 'Prevention and monitoring', price: '' }
    ]},
    tips: { items: [
      { id: 't01', tag: 'تفريش', tag_en: 'Brushing', text: 'فرّش أسنانك مرتين يومياً بفرشاة ناعمة لمدة دقيقتين.', text_en: 'Brush twice a day for two minutes with a soft brush.' },
      { id: 't02', tag: 'خيط', tag_en: 'Flossing', text: 'استخدم خيط الأسنان مرة يومياً لتنظيف ما بين الأسنان.', text_en: 'Floss once a day to clean between your teeth.' },
      { id: 't03', tag: 'زيارة', tag_en: 'Check-up', text: 'زيارة الطبيب كل 6 أشهر مفتاح الاكتشاف المبكر.', text_en: 'A dental check-up every 6 months is key to early detection.' }
    ]},
    changelog: { appVersion: '2.0.0', releases: [{ version: '2.0.0', date: '2026-12-24', title: 'تحديث شامل', title_en: 'Comprehensive Update', changes: ['إضافة الأقسام الجديدة', 'شاشة افتتاحية احترافية'], changes_en: ['Added new sections', 'Animated splash screen'] }] },
    beforeAfter: { privacyNote: 'جميع الصور بموافقة المرضى.', privacyNote_en: 'All photos are published with patient consent.', watermarkText: t('clinic.name'), watermarkEnabled: true, cases: [] }
  };

  /* ===================== مكوّنات مشتركة ===================== */
  function disclaimerHtml() {
    return '<section class="disclaimer" aria-label="' + escapeHtml(t('disclaimer.aria')) + '">' +
      '<h3>' + icon('alert', 20) + ' ' + escapeHtml(t('disclaimer.title')) + '</h3><p>' + escapeHtml(t('disclaimer.text')) + '</p></section>';
  }
  function contactButtonsHtml() {
    return '<div class="contact-grid">' +
      '<a class="contact-btn contact-call" href="' + CLINIC.phoneHref + '" aria-label="' + escapeHtml(t('ui.callClinicAria')) + '">' +
        '<span class="c-icon">' + icon('phone', 24) + '</span><span class="c-label">' + escapeHtml(t('contact.call')) + '</span><span class="c-sub">' + CLINIC.phoneDisplay + '</span></a>' +
      '<a class="contact-btn contact-wa" href="' + CLINIC.whatsapp + '" target="_blank" rel="noopener noreferrer" aria-label="' + escapeHtml(t('ui.waAria')) + '">' +
        '<span class="c-icon">' + icon('whatsapp', 24) + '</span><span class="c-label">' + escapeHtml(t('contact.whatsapp')) + '</span><span class="c-sub">' + escapeHtml(t('contact.whatsappSub')) + '</span></a>' +
      '<a class="contact-btn contact-fb" href="' + CLINIC.facebook + '" target="_blank" rel="noopener noreferrer" aria-label="' + escapeHtml(t('ui.fbAria')) + '">' +
        '<span class="c-icon">' + icon('facebook', 24) + '</span><span class="c-label">' + escapeHtml(t('contact.facebook')) + '</span><span class="c-sub">' + escapeHtml(t('contact.facebookSub')) + '</span></a>' +
      '</div>';
  }
  function offlineCardHtml() {
    var ready = read(KEYS.offlineReady, false);
    return '<section class="card offline-card" id="offlineCard">' +
      '<h3>' + icon('download', 20) + ' ' + escapeHtml(t('offline.title')) + '</h3>' +
      '<p>' + escapeHtml(t('offline.text')) + '</p>' +
      '<button id="downloadOffline" class="btn" type="button"' + (ready ? ' disabled' : '') + '>' +
        (ready ? icon('check', 18) + ' ' + escapeHtml(t('offline.btnReady')) : icon('download', 18) + ' ' + escapeHtml(t('offline.btnDownload'))) + '</button>' +
      '<div class="progress-wrap" id="offlineProgress" hidden><div class="progress-bar"><div class="progress-fill" id="offlineFill"></div></div>' +
      '<div class="progress-text" id="offlineText">' + escapeHtml(t('offline.progress')) + '</div></div></section>';
  }
  function pageHead(title, sub, extra) {
    return '<div class="page-head"><div><h2>' + escapeHtml(title) + '</h2>' +
      (sub ? '<p>' + escapeHtml(sub) + '</p>' : '') + '</div>' + (extra || '') + '</div>';
  }
  function categoryById(id) {
    for (var i = 0; i < state.categories.length; i++) if (state.categories[i].id === id) return state.categories[i];
    return { id: 'general', label: t('categories.general') };
  }
  function catLabel(id, html) {
    var c = categoryObj(categoryById(id));
    return html ? td(c, 'label') : escapeHtml(tv(c, 'label'));
  }
  function getTopic(id) { return state.topics.find(function (t) { return t.id === id; }) || null; }
  function setFav(id) {
    if (state.favorites.has(id)) { state.favorites.delete(id); toast(t('topic.removedFav')); }
    else { state.favorites.add(id); toast(t('topic.addedFav')); }
    write(KEYS.favorites, Array.from(state.favorites));
  }

  /* ===================== الشاشة الافتتاحية المدمجة ===================== */
  function initSplash() {
    var splash = document.getElementById('splash');
    var skip = document.getElementById('splashSkip');
    if (!splash) return;
    if (document.documentElement.classList.contains('from-splash')) { splash.hidden = true; return; }
    var dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add('leaving');
      setTimeout(function () { splash.hidden = true; }, 560);
    }
    skip.addEventListener('click', dismiss);
    splash.addEventListener('click', dismiss);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) dismiss();
    else setTimeout(dismiss, 1900);
  }

  /* ===================== قائمة «المزيد» ===================== */
  function initMenu() {
    var menu = document.getElementById('moreMenu');
    var backdrop = document.getElementById('moreBackdrop');
    var toggle = document.getElementById('menuToggle');
    var navMore = document.getElementById('moreNavBtn');
    var close = document.getElementById('menuClose');
    if (!menu) return;
    function open() {
      menu.hidden = false; backdrop.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      navMore.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      close.focus();
    }
    function shut() {
      menu.hidden = true; backdrop.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      navMore.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }
    toggle.addEventListener('click', function () { menu.hidden ? open() : shut(); });
    navMore.addEventListener('click', open);
    close.addEventListener('click', shut);
    backdrop.addEventListener('click', shut);
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) shut(); });
  }

  /* ===================== عارض الصور ===================== */
  var lightboxEl = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCounter = document.getElementById('lightboxCounter');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lbItems = [], lbIndex = -1;

  function openLightbox(items, index) {
    lbItems = items; lbIndex = index;
    lightboxEl.hidden = false;
    document.body.style.overflow = 'hidden';
    showSlide();
  }
  function closeLightbox() {
    lightboxEl.hidden = true; document.body.style.overflow = ''; lbIndex = -1;
  }
  function showSlide() {
    var item = lbItems[lbIndex];
    if (!item) return;
    var src = typeof item === 'string' ? item : item.src;
    var cap = typeof item === 'string' ? '' : (item.caption || '');
    lightboxImg.src = src;
    lightboxImg.alt = cap || t('msg.imageAlt', { n: lbIndex + 1 });
    lightboxCounter.textContent = t('msg.imageCounter', { n: lbIndex + 1, total: lbItems.length });
    lightboxCaption.textContent = cap;
  }
  function stepLb(delta) {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    showSlide();
  }
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxNext').addEventListener('click', function () { stepLb(1); });
  document.getElementById('lightboxPrev').addEventListener('click', function () { stepLb(-1); });
  lightboxEl.addEventListener('click', function (e) { if (e.target === lightboxEl) closeLightbox(); });
  document.addEventListener('keydown', function (e) {
    if (lightboxEl.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLb(1);
    if (e.key === 'ArrowRight') stepLb(-1);
  });
  var touchX = null;
  lightboxEl.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightboxEl.addEventListener('touchend', function (e) {
    if (touchX == null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) stepLb(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  /* ===================== 1) الصفحة الرئيسية ===================== */
  function renderHome() {
    var catCount = {};
    state.topics.forEach(function (x) { catCount[x.category] = (catCount[x.category] || 0) + 1; });
    var totalSlides = state.topics.reduce(function (s, x) { return s + (x.slides ? x.slides.length : 0); }, 0);
    var totalPdf = state.topics.filter(function (x) { return !!x.pdf; }).length;
    var status = window.ClinicStatus ? window.ClinicStatus.get() : { open: false, label: '', hint: '' };

    appEl.innerHTML = '<div class="view">' +
      '<section class="card hero">' +
        '<span class="hero-badge">' + icon('sparkle', 15) + ' ' + escapeHtml(t('home.badge')) + '</span>' +
        '<span class="status-badge ' + (status.open ? 'is-open' : 'is-closed') + '" data-status-badge>' + escapeHtml(status.label) + '</span>' +
        '<h1>' + escapeHtml(CLINIC.name) + '</h1>' +
        '<p class="hero-specialty">' + escapeHtml(CLINIC.specialty) + '</p>' +
        '<div class="hero-meta"><span>' + icon('pin', 18) + ' ' + escapeHtml(CLINIC.address) + '</span></div>' +
      '</section>' +

      '<div class="hours-bar">' + icon('clock', 19) + '<span>' + escapeHtml(t('status.hoursPrefix') + CLINIC.hours) + '</span>' +
        '<small class="hours-hint" data-status-hint>' + escapeHtml(status.hint) + '</small></div>' +
      contactButtonsHtml() +

      '<section class="card emergency-banner" aria-label="' + escapeHtml(t('home.emergencyAria')) + '">' +
        '<div class="emergency-icon">' + icon('alert', 26) + '</div>' +
        '<div class="emergency-text"><strong>' + escapeHtml(t('home.emergencyTitle')) + '</strong><span>' + escapeHtml(t('home.emergencyText')) + '</span></div>' +
        '<div class="emergency-actions">' +
          '<a class="btn btn-danger" href="tel:01018450815">' + icon('phone', 17) + ' ' + escapeHtml(t('ui.callNow')) + '</a>' +
          '<a class="btn" href="emergency.html">' + escapeHtml(t('home.emergencyGuide')) + '</a>' +
        '</div>' +
      '</section>' +

      '<div class="stats-row">' +
        '<div class="stat"><strong>' + state.topics.length + '</strong><span>' + escapeHtml(t('home.statTopics')) + '</span></div>' +
        '<div class="stat"><strong>' + totalSlides + '</strong><span>' + escapeHtml(t('home.statSlides')) + '</span></div>' +
        '<div class="stat"><strong>' + totalPdf + '</strong><span>' + escapeHtml(t('home.statPdf')) + '</span></div>' +
      '</div>' +

      '<section id="clinic_updates" class="updates-section" aria-labelledby="updatesTitle" tabindex="-1">' +
        '<div class="updates-head">' +
          '<h2 class="section-title" id="updatesTitle">' + escapeHtml(t('updates.title')) +
            ' <span class="section-sub">' + escapeHtml(t('updates.sub')) + '</span></h2>' +
          '<a class="updates-page-link" href="updates.html" aria-label="' + escapeHtml(t('updates.open_page_aria')) + '">' +
            escapeHtml(t('updates.open_page')) +
            ' <svg class="updates-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
          '</a>' +
        '</div>' +
        '<div id="updatesRoot" class="updates-root"></div>' +
      '</section>' +

      (window.ClinicFeedback && ClinicFeedback.shouldPromptRating() ? ratingPromptHtml() : '') +

      '<h2 class="section-title">' + escapeHtml(t('home.browseTitle')) + ' <span class="section-sub">' + escapeHtml(t('home.browseSub')) + '</span></h2>' +
      '<div class="category-grid">' + state.categories.map(function (c) {
        return '<a class="category-card" href="library.html?cat=' + encodeURIComponent(c.id) + '">' +
          '<span class="cat-icon">' + icon(CATEGORY_ICONS[c.id] || 'bookOpen', 21) + '</span>' +
          '<span class="cat-name">' + td(categoryObj(c), 'label') + '</span>' +
          '<span class="cat-count">' + (catCount[c.id] || 0) + ' ' + escapeHtml(t('home.topicCount')) + '</span></a>';
      }).join('') + '</div>' +

      '<section id="gallery" class="gallery-section" aria-labelledby="galleryTitle" tabindex="-1">' +
        '<h2 class="section-title" id="galleryTitle">' + escapeHtml(t('gallery.title')) +
          ' <span class="section-sub">' + escapeHtml(t('gallery.subtitle')) + '</span></h2>' +
        '<div id="galleryRoot" class="gallery-root"></div>' +
      '</section>' +

      '<h2 class="section-title">' + escapeHtml(t('home.quickTitle')) + '</h2>' +
      '<div class="quick-grid">' +
        quickCard('booking.html', 'calendar', t('home.quickBook'), t('home.quickBookSub')) +
        quickCard('tips.html', 'sparkle', t('home.quickTip'), t('home.quickTipSub')) +
        quickCard('faq.html', 'info', t('home.quickFaq'), t('home.quickFaqSub')) +
        quickCard('my-care.html', 'user', t('home.quickCard'), t('home.quickCardSub')) +
      '</div>' +

      '<div style="text-align:center;margin-top:22px"><a class="btn btn-primary" href="library.html">' +
        icon('book', 19) + ' ' + escapeHtml(t('home.fullLibrary')) + '</a></div>' +
      offlineCardHtml() + disclaimerHtml() + '</div>';
    if (window.ClinicGallery) window.ClinicGallery.mount(document.getElementById('galleryRoot'));
    if (window.ClinicUpdates) window.ClinicUpdates.mount(document.getElementById('updatesRoot'));
  }
  function quickCard(href, ic, title, sub) {
    return '<a class="card quick-card" href="' + href + '"><span class="quick-icon">' + icon(ic, 22) +
      '</span><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(sub) + '</small></a>';
  }
  function ratingPromptHtml() {
    return '<section class="card rating-prompt"><div><strong>' + icon('star', 19) + ' ' + escapeHtml(t('home.ratingTitle')) + '</strong>' +
      '<p>' + escapeHtml(t('home.ratingText')) + '</p></div>' +
      '<div class="rating-prompt-actions"><a class="btn btn-primary" href="index.html?section=rating">' + escapeHtml(t('home.rateNow')) + '</a>' +
      '<button class="btn" type="button" id="dismissRatingPrompt">' + escapeHtml(t('home.later')) + '</button></div></section>';
  }

  /* ===================== 2) طوارئ الأسنان ===================== */
  function renderEmergency() {
    var triage = t('emergency.triage');
    var firstAid = t('emergency.firstAid');
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('nav.emergencyFull'), t('emergency.sub')) +
      '<section class="card emergency-hero">' +
        '<div class="emergency-icon">' + icon('alert', 30) + '</div>' +
        '<h3>' + escapeHtml(t('emergency.helpTitle')) + '</h3>' +
        '<p>' + escapeHtml(t('emergency.helpText')) + '</p>' +
        '<div class="detail-actions">' +
          '<a class="btn btn-danger" href="tel:01018450815">' + icon('phone', 19) + ' ' + escapeHtml(t('emergency.callNow')) + '</a>' +
          '<a class="btn btn-primary" href="' + CLINIC.whatsapp + '" target="_blank" rel="noopener noreferrer">' + icon('whatsapp', 19) + ' ' + escapeHtml(t('emergency.messageUs')) + '</a>' +
        '</div>' +
      '</section>' +

      '<h2 class="section-title">' + escapeHtml(t('emergency.triageTitle')) + '</h2>' +
      '<div class="info-stack">' + triage.map(function (r) {
        return '<div class="card triage-row"><span class="triage-dot" aria-hidden="true"></span><div><strong>' +
          escapeHtml(r[0]) + '</strong><span>' + escapeHtml(r[1]) + '</span></div></div>';
      }).join('') + '</div>' +

      '<h2 class="section-title">' + escapeHtml(t('emergency.firstAidTitle')) + '</h2>' +
      '<div class="tips-list">' + firstAid.map(function (r, i) {
        return '<article class="card tip-row"><span class="tip-num">' + (i + 1) + '</span><div><strong>' +
          escapeHtml(r[0]) + '</strong><p>' + escapeHtml(r[1]) + '</p></div></article>';
      }).join('') + '</div>' +

      '<div class="hours-bar">' + icon('clock', 19) + '<span>' + escapeHtml(CLINIC.hours) + '</span></div>' +
      disclaimerHtml() + '</div>';
  }

  /* ===================== 3) المكتبة ===================== */
  function topicCardHtml(x) {
    var isFav = state.favorites.has(x.id);
    var en = topicsEn().topics[x.id] || {};
    var sumObj = {
      summary: String(x.summary || '').replace(/\s+/g, ' ').trim(),
      summary_en: String(en.summary || '').replace(/\s+/g, ' ').trim()
    };
    return '<article class="card topic-card">' +
      '<div class="topic-card-top"><span class="topic-cat">' + icon(CATEGORY_ICONS[x.category] || 'bookOpen', 14) + ' ' +
        catLabel(x.category, true) + '</span>' +
        '<button class="fav-btn" type="button" data-fav="' + x.id + '" aria-pressed="' + isFav +
        '" aria-label="' + escapeHtml(isFav ? t('library.removeFav') : t('library.addFav')) + '">' + icon('heart', 19) + '</button></div>' +
      '<a class="topic-link" href="topic.html?id=' + encodeURIComponent(x.id) + '">' +
        '<h3 class="topic-title">' + td(topicObj(x, 'title'), 'title') + '</h3>' +
        '<p class="topic-summary">' + td(sumObj, 'summary') + '</p></a>' +
      '<div class="topic-meta">' +
        '<span class="meta-pill">' + icon('slides', 14) + ' ' + (x.slides ? x.slides.length : 0) + ' ' + escapeHtml(t('library.slidesUnit')) + '</span>' +
        (x.pdf ? '<span class="meta-pill">' + icon('pdf', 14) + ' PDF</span>' : '') +
        '<a class="topic-open" href="topic.html?id=' + encodeURIComponent(x.id) + '">' + escapeHtml(t('library.readMore')) + ' ' + icon('back', 15) + '</a>' +
      '</div></article>';
  }

  function renderLibrary(preserve) {
    if (!preserve) {
      state.activeCat = state.params.get('cat') || 'all';
      state.query = state.params.get('q') || '';
    }
    var favOnly = state.activeCat === 'favorites';

    var chips = '<button class="chip' + (state.activeCat === 'all' ? ' active' : '') + '" data-cat="all">' + escapeHtml(t('categories.all')) + ' <span class="chip-count">(' + state.topics.length + ')</span></button>' +
      '<button class="chip' + (favOnly ? ' active' : '') + '" data-cat="favorites">' + icon('heart', 15) +
        ' ' + escapeHtml(t('categories.favorites')) + ' <span class="chip-count">(' + state.favorites.size + ')</span></button>' +
      state.categories.map(function (c) {
        var count = state.topics.filter(function (x) { return x.category === c.id; }).length;
        return '<button class="chip' + (state.activeCat === c.id ? ' active' : '') + '" data-cat="' + c.id + '">' +
          icon(CATEGORY_ICONS[c.id] || 'bookOpen', 16) + ' ' + td(categoryObj(c), 'label') +
          ' <span class="chip-count">(' + count + ')</span></button>';
      }).join('');

    appEl.innerHTML = '<div class="view">' +
      pageHead(t('library.title'), state.topics.length + ' ' + t('library.sub')) +
      '<div class="search-box"><input id="searchInput" type="search" placeholder="' + escapeHtml(t('library.searchPlaceholder')) + '" ' +
        'value="' + escapeHtml(state.query) + '" autocomplete="off" aria-label="' + escapeHtml(t('library.searchAria')) + '">' +
        '<span class="search-icon">' + icon('search', 20) + '</span>' +
        '<button id="clearSearch" class="clear-search' + (state.query ? ' visible' : '') + '" type="button" aria-label="' + escapeHtml(t('library.clearAria')) + '">' + icon('close', 16) + '</button></div>' +
      '<div class="chips" role="group" aria-label="' + escapeHtml(t('library.chipsAria')) + '">' + chips + '</div>' +
      '<div id="topicsResult"></div></div>';
    renderTopicsResult();

    var input = document.getElementById('searchInput');
    input.addEventListener('input', function () {
      state.query = input.value;
      document.getElementById('clearSearch').classList.toggle('visible', !!state.query);
      renderTopicsResult();
    });
    document.getElementById('clearSearch').addEventListener('click', function () {
      state.query = ''; input.value = '';
      this.classList.remove('visible'); input.focus(); renderTopicsResult();
    });
  }

  function renderTopicsResult() {
    var box = document.getElementById('topicsResult');
    if (!box) return;
    var q = normalizeSearch(state.query);
    var list = state.topics.filter(function (x) {
      if (state.activeCat === 'favorites' && !state.favorites.has(x.id)) return false;
      if (state.activeCat !== 'all' && state.activeCat !== 'favorites' && x.category !== state.activeCat) return false;
      if (!q) return true;
      var hay = tv(topicObj(x, 'title'), 'title') + ' ' + tv(topicObj(x, 'summary'), 'summary') + ' ' +
        catLabel(x.category) + ' ' + (x.title || '') + ' ' + (x.summary || '');
      return normalizeSearch(hay).indexOf(q) !== -1;
    });
    box.innerHTML = '<div style="margin-bottom:12px;color:var(--muted);font-size:.86rem;font-weight:700">' +
      escapeHtml(t('library.showing', { shown: list.length, total: state.topics.length })) + '</div>' +
      (list.length ? '<div class="topics-grid">' + list.map(topicCardHtml).join('') + '</div>' :
        '<div class="empty-state"><span class="empty-icon">' + icon('search', 44) + '</span><h3>' + escapeHtml(t('library.noResults')) + '</h3>' +
        '<p>' + escapeHtml(t('library.noResultsHint')) + '</p><button class="btn btn-primary" id="resetFilters" type="button">' + escapeHtml(t('library.reset')) + '</button></div>');
    var reset = document.getElementById('resetFilters');
    if (reset) reset.addEventListener('click', function () {
      state.query = ''; state.activeCat = 'all'; renderLibrary();
    });
  }

  /* ===================== 3ب) تفاصيل الموضوع ===================== */
  function applyFontSize(scale) {
    state.fontSize = Math.min(1.35, Math.max(.85, scale));
    document.documentElement.style.setProperty('--reading-scale', String(state.fontSize));
    write(KEYS.fontSize, state.fontSize);
    var el = document.getElementById('fontSizeLabel');
    if (el) el.textContent = Math.round(state.fontSize * 100) + '%';
  }

  function renderTopic() {
    var id = state.params.get('id') || (location.hash.indexOf('#topic/') === 0 ? location.hash.slice(7) : '');
    var x = getTopic(id);
    if (!x) {
      appEl.innerHTML = '<div class="empty-state"><h3>' + escapeHtml(t('topic.notFound')) + '</h3><p>' +
        escapeHtml(t('topic.notFoundHint')) + '</p><a class="btn btn-primary" href="library.html">' + escapeHtml(t('topic.back')) + '</a></div>';
      return;
    }
    var isFav = state.favorites.has(x.id);
    var title = tv(topicObj(x, 'title'), 'title');
    var summary = tv(topicObj(x, 'summary'), 'summary');
    var slidesHtml = (x.slides && x.slides.length)
      ? '<h2 class="slides-header"><span style="display:inline-flex;align-items:center;gap:8px">' + icon('slides', 22) + ' ' + escapeHtml(t('topic.slidesTitle')) + '</span>' +
        '<span class="section-sub">' + escapeHtml(isEn() ? t('topic.slidesArabicNote') : t('topic.slidesHint')) + '</span></h2>' +
        '<div class="slides-grid">' + x.slides.map(function (src, idx) {
          return '<figure class="slide-item" data-slide="' + idx + '" tabindex="0" role="button" aria-label="' + escapeHtml(t('topic.slideZoom', { n: idx + 1 })) + '">' +
            '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(t('topic.slideAlt', { title: title, n: idx + 1 })) + '" loading="lazy" decoding="async">' +
            '<figcaption class="slide-caption"><span>' + escapeHtml(t('topic.slideCaption', { n: idx + 1, total: x.slides.length })) + '</span>' +
            '<span style="display:inline-flex;align-items:center;gap:5px">' + icon('search', 14) + ' ' + escapeHtml(t('topic.slideTap')) + '</span></figcaption></figure>';
        }).join('') + '</div>'
      : '<h2 class="slides-header">' + icon('bookOpen', 22) + ' ' + escapeHtml(t('topic.summaryTitle')) + '</h2>' +
        '<div class="detail-summary">' + td(topicObj(x, 'summary'), 'summary') + '</div>';

    appEl.innerHTML = '<div class="view">' +
      '<a class="btn back-btn" href="library.html">' + icon('back', 18) + ' ' + escapeHtml(t('topic.back')) + '</a>' +
      '<span class="topic-cat">' + icon(CATEGORY_ICONS[x.category] || 'bookOpen', 15) + ' ' + catLabel(x.category, true) + '</span>' +
      '<h1 class="detail-title">' + td(topicObj(x, 'title'), 'title') + '</h1>' +
      '<div class="reading-controls" aria-label="' + escapeHtml(t('topic.fontControlAria')) + '">' +
        '<span>' + icon('bookOpen', 17) + ' ' + escapeHtml(t('topic.fontLabel')) + '</span>' +
        '<button id="fontMinus" class="icon-btn" type="button" aria-label="' + escapeHtml(t('topic.fontMinus')) + '">A-</button>' +
        '<span id="fontSizeLabel">' + Math.round(state.fontSize * 100) + '%</span>' +
        '<button id="fontPlus" class="icon-btn" type="button" aria-label="' + escapeHtml(t('topic.fontPlus')) + '">A+</button>' +
      '</div>' +
      '<div class="detail-summary">' + td(topicObj(x, 'summary'), 'summary') + '</div>' +
      '<div class="detail-actions">' +
        (x.pdf ? '<a class="btn btn-primary" href="' + escapeHtml(x.pdf) + '" target="_blank" rel="noopener noreferrer">' + icon('pdf', 19) + ' ' + escapeHtml(t('topic.pdfOpen')) + '</a>' +
          '<a class="btn" href="' + escapeHtml(x.pdf) + '" download>' + icon('download', 18) + ' ' + escapeHtml(t('topic.pdfDownload')) + '</a>' : '') +
        '<button class="btn" type="button" data-fav="' + x.id + '" aria-pressed="' + isFav + '">' + icon('heart', 18) + ' ' + escapeHtml(isFav ? t('topic.inFav') : t('topic.addFav')) + '</button>' +
        '<button class="btn" type="button" id="shareTopic">' + icon('share', 18) + ' ' + escapeHtml(t('topic.share')) + '</button>' +
      '</div>' + slidesHtml + disclaimerHtml() + '</div>';

    document.getElementById('fontMinus').addEventListener('click', function () { applyFontSize(state.fontSize - .1); });
    document.getElementById('fontPlus').addEventListener('click', function () { applyFontSize(state.fontSize + .1); });
    document.getElementById('shareTopic').addEventListener('click', function () {
      shareText(title + ' | ' + CLINIC.name, title, location.href);
    });
  }

  /* ===================== 4) احجز موعدك ===================== */
  function renderBooking(services) {
    var opts = '<option value="' + escapeHtml(t('booking.generalConsult')) + '">' + escapeHtml(t('booking.generalConsult')) + '</option>' +
      (services.items || []).map(function (s) {
        var name = tv(s, 'name');
        return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
      }).join('');
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('booking.title'), t('booking.sub')) +
      '<section class="card form-card"><form id="bookingForm">' +
        '<div class="field"><label for="bookName">' + escapeHtml(t('booking.name')) + ' <span class="req">*</span></label>' +
          '<input id="bookName" name="name" type="text" required minlength="2" maxlength="80" placeholder="' + escapeHtml(t('booking.namePlaceholder')) + '" autocomplete="name"></div>' +
        '<div class="field"><label for="bookService">' + escapeHtml(t('booking.service')) + '</label><select id="bookService" name="service">' + opts + '</select></div>' +
        '<div class="field"><label for="bookDate">' + escapeHtml(t('booking.date')) + '</label><input id="bookDate" name="date" type="date" min="' + todayISO() + '">' +
          '<small class="field-hint">' + escapeHtml(t('booking.dateHint')) + '</small></div>' +
        '<div class="field"><label for="bookNotes">' + escapeHtml(t('booking.notes')) + '</label><textarea id="bookNotes" name="notes" rows="3" maxlength="600" placeholder="' + escapeHtml(t('booking.notesPlaceholder')) + '"></textarea></div>' +
        '<p class="info-note">' + icon('whatsapp', 18) + ' ' + escapeHtml(t('booking.infoNote')) + '</p>' +
        '<button class="btn btn-primary btn-block" type="submit">' + icon('send', 18) + ' ' + escapeHtml(t('booking.submit')) + '</button>' +
      '</form></section>' +
      '<div class="hours-bar">' + icon('clock', 19) + '<span>' + escapeHtml(CLINIC.hours) + '</span></div>' +
      disclaimerHtml() + '</div>';

    document.getElementById('bookingForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var date = f.elements.date.value;
      if (date && new Date(date + 'T12:00:00').getDay() === 5) {
        toast(t('booking.fridayErr'));
        return;
      }
      var text = t('booking.waHello') + '\n' +
        t('booking.waName') + f.elements.name.value.trim() + '\n' +
        t('booking.waService') + f.elements.service.value + '\n' +
        t('booking.waDate') + (date || t('booking.unspecified')) + '\n' +
        t('booking.waNotes') + (f.elements.notes.value.trim() || t('booking.none'));
      window.open(CLINIC.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
      toast(t('booking.opened'));
    });
  }

  /* ===================== 5) بطاقة المريض ===================== */
  function renderMyCare() {
    var saved = read(KEYS.mycare, {});
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('mycare.title'), t('mycare.sub')) +
      '<p class="privacy-pill">' + icon('shield', 17) + ' ' + escapeHtml(t('mycare.privacy')) + '</p>' +
      '<section class="card form-card"><form id="myCareForm">' +
        '<div class="field"><label for="mcDentist">' + escapeHtml(t('mycare.dentist')) + '</label><input id="mcDentist" name="dentist" type="text" value="' + escapeHtml(saved.dentist || t('clinic.doctor')) + '"></div>' +
        '<div class="field"><label for="mcLast">' + escapeHtml(t('mycare.lastVisit')) + '</label><input id="mcLast" name="lastVisit" type="date" value="' + escapeHtml(saved.lastVisit || '') + '"></div>' +
        '<div class="field"><label for="mcNext">' + escapeHtml(t('mycare.nextVisit')) + '</label><input id="mcNext" name="nextVisit" type="date" value="' + escapeHtml(saved.nextVisit || '') + '"></div>' +
        '<div class="field"><label for="mcNotes">' + escapeHtml(t('mycare.notes')) + '</label><textarea id="mcNotes" name="notes" rows="5" placeholder="' + escapeHtml(t('mycare.notesPlaceholder')) + '">' + escapeHtml(saved.notes || '') + '</textarea></div>' +
        '<div class="detail-actions">' +
          '<button class="btn btn-primary" type="button" id="exportCare">' + icon('copy', 18) + ' ' + escapeHtml(t('mycare.export')) + '</button>' +
          '<button class="btn btn-danger-outline" type="button" id="clearCare">' + icon('trash', 18) + ' ' + escapeHtml(t('mycare.clear')) + '</button>' +
        '</div>' +
        '<p class="field-hint" id="careSavedNote">' + escapeHtml(t('mycare.savedHint')) + '</p>' +
      '</form></section>' + disclaimerHtml() + '</div>';

    var form = document.getElementById('myCareForm');
    function save() {
      var data = {
        dentist: form.elements.dentist.value.trim(),
        lastVisit: form.elements.lastVisit.value,
        nextVisit: form.elements.nextVisit.value,
        notes: form.elements.notes.value
      };
      write(KEYS.mycare, data);
      document.getElementById('careSavedNote').textContent = t('mycare.savedDone');
    }
    form.addEventListener('input', save);
    document.getElementById('exportCare').addEventListener('click', function () {
      save();
      var d = read(KEYS.mycare, {});
      var text = t('mycare.exportHead', { clinic: CLINIC.name }) + '\n' +
        t('mycare.exportDentist') + (d.dentist || '-') + '\n' +
        t('mycare.exportLast') + (d.lastVisit || '-') + '\n' +
        t('mycare.exportNext') + (d.nextVisit || '-') + '\n' +
        t('mycare.exportNotes') + (d.notes || '-');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast(t('mycare.exported')); })
          .catch(function () { toast(text); });
      } else toast(text);
    });
    document.getElementById('clearCare').addEventListener('click', function () {
      if (window.confirm(t('mycare.confirmClear'))) {
        try { localStorage.removeItem(KEYS.mycare); } catch (e) {}
        renderMyCare();
        toast(t('mycare.cleared'));
      }
    });
  }

  /* ===================== 6) قبل الحضور ===================== */
  function renderChecklist() {
    var saved = read(KEYS.checklist, {});
    if (!saved.visitDate || saved.visitDate !== todayISO()) saved = { visitDate: todayISO(), checked: [] };
    var checked = new Set(saved.checked || []);
    var items = t('checklist.items');

    function paint() {
      var pct = Math.round(checked.size / items.length * 100);
      appEl.innerHTML = '<div class="view">' +
        pageHead(t('checklist.title'), t('checklist.sub')) +
        '<section class="card checklist-card">' +
          '<div class="progress-head"><strong>' + escapeHtml(t('checklist.progress')) + '</strong><span id="checkPct">' + pct + '%</span></div>' +
          '<div class="progress-bar"><div class="progress-fill" id="checkFill" style="width:' + pct + '%"></div></div>' +
          '<div class="check-list">' + items.map(function (item, idx) {
            var id = 'c' + (idx + 1), on = checked.has(id);
            return '<label class="check-row' + (on ? ' checked' : '') + '">' +
              '<input type="checkbox" data-check="' + id + '"' + (on ? ' checked' : '') + '>' +
              '<span class="check-box" aria-hidden="true">' + icon('check', 14) + '</span>' +
              '<span class="check-text"><strong>' + escapeHtml(item[0]) + '</strong><small>' + escapeHtml(item[1]) + '</small></span></label>';
          }).join('') + '</div>' +
          '<div class="detail-actions"><button class="btn" type="button" id="resetChecklist">' + icon('trash', 17) + ' ' + escapeHtml(t('checklist.reset')) + '</button>' +
          '<a class="btn btn-primary" href="booking.html">' + icon('calendar', 17) + ' ' + escapeHtml(t('home.quickBook')) + '</a></div>' +
        '</section>' + disclaimerHtml() + '</div>';

      appEl.querySelectorAll('[data-check]').forEach(function (box) {
        box.addEventListener('change', function () {
          var id = this.getAttribute('data-check');
          if (this.checked) checked.add(id); else checked.delete(id);
          write(KEYS.checklist, { visitDate: todayISO(), checked: Array.from(checked) });
          paint();
        });
      });
      document.getElementById('resetChecklist').addEventListener('click', function () {
        checked.clear();
        write(KEYS.checklist, { visitDate: todayISO(), checked: [] });
        paint(); toast(t('checklist.resetToast'));
      });
    }
    paint();
  }

  /* ===================== 7) الأسئلة الشائعة ===================== */
  function renderFaq(faq) {
    var items = faq.items || [];
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('faq.title'), tv(faq, 'privacyNote') || t('faq.sub')) +
      '<div class="search-box"><input id="faqSearch" type="search" placeholder="' + escapeHtml(t('faq.searchPlaceholder')) + '" aria-label="' + escapeHtml(t('faq.searchAria')) + '">' +
        '<span class="search-icon">' + icon('search', 20) + '</span></div>' +
      '<div id="faqList" class="faq-list"></div>' + disclaimerHtml() + '</div>';

    function paint(q) {
      var norm = normalizeSearch(q);
      var list = items.filter(function (it) {
        return !norm || normalizeSearch(tv(it, 'question') + ' ' + tv(it, 'answer') + ' ' + (it.question || '') + ' ' + (it.answer || '')).indexOf(norm) !== -1;
      });
      var box = document.getElementById('faqList');
      box.innerHTML = list.length
        ? list.map(function (it) {
            return '<details class="card faq-item"><summary>' + td(it, 'question') +
              '<span class="faq-chevron" aria-hidden="true">‹</span></summary>' +
              '<div class="faq-answer"><p>' + td(it, 'answer') + '</p></div></details>';
          }).join('')
        : '<div class="empty-state"><h3>' + escapeHtml(t('faq.noResults')) + '</h3><p>' + escapeHtml(t('faq.noResultsHint')) + '</p></div>';
      box.querySelectorAll('details').forEach(function (d) {
        d.addEventListener('toggle', function () {
          if (d.open) box.querySelectorAll('details').forEach(function (o) { if (o !== d) o.open = false; });
        });
      });
    }
    paint('');
    document.getElementById('faqSearch').addEventListener('input', function () { paint(this.value); });
  }

  /* ===================== 8) قبل وبعد ===================== */
  function renderBeforeAfter(data) {
    var cases = data.cases || [];
    var types = Array.from(new Set(cases.map(function (c) { return c.type; }).filter(Boolean)));
    var active = state.baType;
    if (active !== 'all' && types.indexOf(active) === -1) active = state.baType = 'all';

    function paint() {
      var list = cases.filter(function (c) { return active === 'all' || c.type === active; });
      appEl.innerHTML = '<div class="view">' +
        pageHead(t('beforeAfter.title'), t('beforeAfter.sub')) +
        '<p class="privacy-pill">' + icon('shield', 17) + ' ' + td(data, 'privacyNote') + '</p>' +
        (types.length ? '<div class="chips"><button class="chip' + (active === 'all' ? ' active' : '') + '" data-type="all">' + escapeHtml(t('beforeAfter.all')) + '</button>' +
          types.map(function (y) { return '<button class="chip' + (active === y ? ' active' : '') + '" data-type="' + escapeHtml(y) + '">' + escapeHtml(y) + '</button>'; }).join('') + '</div>' : '') +
        (list.length
          ? '<div class="before-after-grid">' + list.map(function (c, idx) {
              var wm = data.watermarkEnabled !== false
                ? '<span class="watermark" aria-hidden="true">' + escapeHtml(data.watermarkText || CLINIC.name) + '</span>' : '';
              return '<article class="card case-card"><div class="case-pair">' +
                '<div class="case-img-wrap"><img src="' + escapeHtml(c.before) + '" alt="' + escapeHtml(t('beforeAfter.beforeAlt') + (c.type || '')) + '" loading="lazy">' + wm + '<span class="case-tag">' + escapeHtml(t('beforeAfter.before')) + '</span></div>' +
                '<div class="case-img-wrap"><img src="' + escapeHtml(c.after) + '" alt="' + escapeHtml(t('beforeAfter.afterAlt') + (c.type || '')) + '" loading="lazy">' + wm + '<span class="case-tag after">' + escapeHtml(t('beforeAfter.after')) + '</span></div>' +
                '</div><div class="case-foot"><strong>' + escapeHtml(c.type || t('beforeAfter.case')) + '</strong>' +
                '<button class="btn" type="button" data-case="' + idx + '">' + icon('slides', 16) + ' ' + escapeHtml(t('beforeAfter.zoom')) + '</button></div></article>';
            }).join('') + '</div>'
          : '<div class="empty-state"><span class="empty-icon">' + icon('shield', 44) + '</span>' +
            '<h3>' + escapeHtml(t('beforeAfter.emptyTitle')) + '</h3><p>' + td(data, 'note') +
            '</p><a class="btn btn-primary" href="booking.html">' + escapeHtml(t('beforeAfter.consult')) + '</a></div>') +
        disclaimerHtml() + '</div>';

      appEl.querySelectorAll('[data-case]').forEach(function (b) {
        b.addEventListener('click', function () {
          var c = list[parseInt(this.getAttribute('data-case'), 10)];
          openLightbox([
            { src: c.before, caption: t('beforeAfter.beforeCaption') + (c.type || '') },
            { src: c.after, caption: t('beforeAfter.afterCaption') + (c.type || '') }
          ], 0);
        });
      });
    }
    paint();
  }

  /* ===================== 9) نصائح العناية اليومية ===================== */
  function renderTips(tips) {
    var items = tips.items || [];
    var day = Math.floor(Date.now() / 86400000);
    var tip = items.length ? items[day % items.length] : null;
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('tips.title'), tv(tips, 'intro') || t('tips.intro')) +
      (tip ? '<section class="card tip-of-day"><span class="hero-badge">' + icon('sparkle', 15) + ' ' + escapeHtml(t('tips.tipOfDay')) + '</span>' +
        '<span class="topic-cat">' + td(tip, 'tag') + '</span><p>' + td(tip, 'text') + '</p>' +
        '<button id="shareTip" class="btn btn-primary" type="button">' + icon('share', 18) + ' ' + escapeHtml(t('tips.share')) + '</button></section>' : '') +
      '<h2 class="section-title">' + escapeHtml(t('tips.all')) + '</h2>' +
      '<div class="tips-list">' + items.map(function (x, i) {
        return '<article class="card tip-row"><span class="tip-num">' + (i + 1) + '</span><div>' +
          '<span class="topic-cat">' + td({ tag: x.tag || t('tips.care'), tag_en: x.tag_en }, 'tag') + '</span><p>' + td(x, 'text') + '</p></div></article>';
      }).join('') + '</div>' + disclaimerHtml() + '</div>';

    var share = document.getElementById('shareTip');
    if (share && tip) share.addEventListener('click', function () {
      shareText(t('tips.shareTitle', { clinic: CLINIC.name }), tv(tip, 'text'), location.href);
    });
  }

  /* ===================== 10) الخدمات والأسعار ===================== */
  function renderServices(services) {
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('services.title'), t('services.sub')) +
      '<p class="price-note">' + icon('info', 18) + ' ' + td(services, 'priceNote') + '</p>' +
      '<div class="services-grid">' + (services.items || []).map(function (s) {
        return '<article class="card service-card"><span class="cat-icon">' + icon(s.icon || 'tool', 22) + '</span>' +
          '<h3>' + td(s, 'name') + '</h3><p>' + td(s, 'desc') + '</p>' +
          '<div class="service-foot"><span class="service-price">' + (s.price ? escapeHtml(s.price) : escapeHtml(t('services.priceAfterExam'))) + '</span>' +
          '<a class="btn" href="booking.html">' + escapeHtml(t('services.book')) + '</a></div></article>';
      }).join('') + '</div>' +
      '<p class="privacy-pill">' + icon('whatsapp', 17) + ' ' + escapeHtml(t('services.waNote')) + '</p>' +
      disclaimerHtml() + '</div>';
  }

  /* ===================== 11) رأيك يهمنا ===================== */
  function renderFeedback() {
    var types = [['suggestion', t('feedback.suggestion')], ['opinion', t('feedback.opinion')], ['complaint', t('feedback.complaint')], ['inquiry', t('feedback.inquiry')]];
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('feedback.title'), t('feedback.sub')) +
      '<section class="card form-card"><form id="feedbackForm">' +
        '<div class="field"><label for="messageType">' + escapeHtml(t('feedback.type')) + '</label><select id="messageType" name="messageType">' +
          types.map(function (x) { return '<option>' + escapeHtml(x[1]) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field-row"><div class="field"><label for="senderName">' + escapeHtml(t('feedback.name')) + '</label>' +
          '<input id="senderName" name="senderName" type="text" maxlength="80" autocomplete="name"></div>' +
          '<div class="field"><label for="senderPhone">' + escapeHtml(t('feedback.phone')) + '</label>' +
          '<input id="senderPhone" name="senderPhone" type="tel" maxlength="25" dir="ltr"></div></div>' +
        '<div class="field"><label>' + escapeHtml(t('feedback.rating')) + '</label><div class="stars-row" role="radiogroup" aria-label="' + escapeHtml(t('feedback.ratingAria')) + '">' +
          [1,2,3,4,5].map(function (n) {
            return '<label class="star-input"><input type="radio" name="feedbackStars" value="' + n + '">' + icon('star', 26) + '</label>';
          }).join('') + '</div></div>' +
        '<div class="field"><label for="messageText">' + escapeHtml(t('feedback.message')) + ' <span class="req">*</span></label>' +
          '<textarea id="messageText" name="messageText" rows="5" required minlength="10" maxlength="1000" placeholder="' + escapeHtml(t('feedback.messagePlaceholder')) + '"></textarea>' +
          '<small class="field-hint"><span id="msgCount">0</span> ' + escapeHtml(t('feedback.chars')) + '</small></div>' +
        '<div class="field"><label for="deliveryMethod">' + escapeHtml(t('feedback.delivery')) + '</label><select id="deliveryMethod" name="deliveryMethod">' +
          '<option value="whatsapp">' + escapeHtml(t('feedback.whatsappDefault')) + '</option><option value="google">Google Forms</option></select></div>' +
        '<p class="privacy-pill">' + icon('shield', 17) + ' ' + escapeHtml(t('feedback.privacy')) + '</p>' +
        '<button class="btn btn-primary btn-block" type="submit">' + icon('send', 18) + ' ' + escapeHtml(t('feedback.submit')) + '</button>' +
      '</form></section>' + disclaimerHtml() + '</div>';

    var msg = document.getElementById('messageText');
    msg.addEventListener('input', function () { document.getElementById('msgCount').textContent = this.value.length; });
    ClinicFeedback.bindFeedback(appEl, toast);
  }

  /* ===================== 12) عن الطبيبة والعيادة ===================== */
  function renderAbout() {
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('about.title'), CLINIC.specialty) +
      '<section class="card about-card">' +
        '<div class="about-emblem" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64" fill="none">' +
          '<path d="M32 15c-6-4-15-5-20 1-5.4 6.4-3.8 17-1.6 26 1.9 7.6 3.5 18.4 7.6 18.4 3.8 0 4.8-9.2 7.3-14.9 1.6-3.5 4.4-3.5 6.7 0 2.5 5.7 3.5 14.9 7.3 14.9 4.1 0 5.7-10.8 7.6-18.4 2.2-9 3.8-19.6-1.6-26-5-6-14-5-20-1z" fill="currentColor"/>' +
        '</svg></div>' +
        '<h3>' + escapeHtml(CLINIC.name) + '</h3>' +
        '<p class="about-role">' + escapeHtml(CLINIC.specialty) + '</p>' +
        '<p>' + escapeHtml(t('about.text')) + '</p>' +
        '<ul class="info-list">' +
          '<li><span class="info-icon">' + icon('pin', 21) + '</span><div><strong>' + escapeHtml(t('about.address')) + '</strong><span>' + escapeHtml(CLINIC.address) + '</span><br>' +
            '<a href="' + CLINIC.maps + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(t('about.mapsLink')) + '</a></div></li>' +
          '<li><span class="info-icon">' + icon('clock', 21) + '</span><div><strong>' + escapeHtml(t('about.hours')) + '</strong><span>' + escapeHtml(CLINIC.hours) + '</span></div></li>' +
          '<li><span class="info-icon">' + icon('phone', 21) + '</span><div><strong>' + escapeHtml(t('about.phone')) + '</strong><a href="' + CLINIC.phoneHref + '" dir="ltr">' + CLINIC.phoneDisplay + '</a></div></li>' +
        '</ul>' +
        '<div class="detail-actions"><a class="btn btn-primary" href="' + CLINIC.phoneHref + '">' + icon('phone', 18) + ' ' + escapeHtml(t('about.call')) + '</a>' +
          '<a class="btn" href="' + CLINIC.whatsapp + '" target="_blank" rel="noopener noreferrer">' + icon('whatsapp', 18) + ' ' + escapeHtml(t('ui.whatsapp')) + '</a>' +
          '<a class="btn" href="' + CLINIC.maps + '" target="_blank" rel="noopener noreferrer">' + icon('pin', 18) + ' ' + escapeHtml(t('about.map')) + '</a></div>' +
      '</section>' + disclaimerHtml() + '</div>';
  }

  /* ===================== 13) ما الجديد ===================== */
  function renderWhatsNew(changelog) {
    var releases = changelog.releases || [];
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('whatsnew.title'), t('whatsnew.currentVersion', { v: changelog.appVersion || APP_VERSION })) +
      '<div class="changelog-list">' + releases.map(function (r, i) {
        var changes = localizedList(r, 'changes', []);
        return '<article class="card changelog-card">' +
          '<div class="changelog-head"><span class="topic-cat">' + escapeHtml(t('whatsnew.version', { v: r.version })) + (i === 0 ? escapeHtml(t('whatsnew.currentTag')) : '') + '</span>' +
          '<span class="cat-count">' + escapeHtml(r.date || '') + '</span></div>' +
          '<h3>' + tdStr(r.title, r.title_en) + '</h3><ul>' +
          changes.map(function (c, idx) {
            var arItem = (r.changes || [])[idx] || c;
            return '<li>' + tdStr(arItem, isEn() && r.changes_en ? c : '') + '</li>';
          }).join('') + '</ul></article>';
      }).join('') + '</div>' + disclaimerHtml() + '</div>';
    write(KEYS.lastSeen, changelog.appVersion || APP_VERSION);
    updateNewBadge();
  }
  function updateNewBadge() {
    document.querySelectorAll('[data-new-badge]').forEach(function (el) {
      el.hidden = read(KEYS.lastSeen, '') === APP_VERSION;
    });
  }

  /* ===================== 13-ب) تحديثات العيادة (فيسبوك) ===================== */
  function renderUpdates() {
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('updates.title'), t('updates.sub')) +
      '<section id="clinic_updates" class="updates-section" aria-label="' + escapeHtml(t('updates.title')) + '" tabindex="-1">' +
        '<div id="updatesRoot" class="updates-root"></div>' +
      '</section>' + disclaimerHtml() + '</div>';
    if (window.ClinicUpdates) window.ClinicUpdates.mount(document.getElementById('updatesRoot'));
  }

  /* ===================== 14) سياسة الخصوصية ===================== */
  function renderPrivacy() {
    var phoneLink = '<a href="' + CLINIC.phoneHref + '" dir="ltr">' + CLINIC.phoneDisplay + '</a>';
    var waLink = '<a href="' + CLINIC.whatsapp + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(t('ui.whatsapp')) + '</a>';
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('privacy.title'), t('privacy.sub')) +
      '<article class="card privacy-card">' +
        '<h3>' + escapeHtml(t('privacy.h1')) + '</h3><p>' + escapeHtml(t('privacy.p1')) + '</p>' +
        '<h3>' + escapeHtml(t('privacy.h2')) + '</h3><p>' + escapeHtml(t('privacy.p2')) + '</p>' +
        '<h3>' + escapeHtml(t('privacy.h3')) + '</h3><p>' + escapeHtml(t('privacy.p3')) + '</p>' +
        '<h3>' + escapeHtml(t('privacy.h4')) + '</h3><p>' + escapeHtml(t('privacy.p4')) + '</p>' +
        '<h3>' + escapeHtml(t('privacy.h5')) + '</h3><p>' + escapeHtml(t('privacy.p5')) + '</p>' +
        '<h3>' + escapeHtml(t('privacy.h6')) + '</h3><p>' + t('privacy.p6', { phone: phoneLink, wa: waLink }) + '</p>' +
        '<div class="detail-actions"><button class="btn btn-danger-outline" type="button" id="clearAllLocal">' + icon('trash', 18) + ' ' + escapeHtml(t('privacy.clear')) + '</button></div>' +
        '<p class="field-hint">' + escapeHtml(t('privacy.lastUpdate', { v: APP_VERSION })) + '</p>' +
      '</article>' + disclaimerHtml() + '</div>';

    document.getElementById('clearAllLocal').addEventListener('click', function () {
      if (window.confirm(t('privacy.confirm'))) {
        Object.keys(KEYS).forEach(function (k) { try { localStorage.removeItem(KEYS[k]); } catch (e) {} });
        [CLINIC.name, 'clinic_app_rating', 'clinic_rating_prompted', 'clinic_app_opens'].forEach(function (k) {
          try { localStorage.removeItem(k); } catch (e) {}
        });
        location.reload();
      }
    });
  }

  /* ===================== 15) قيّم التطبيق ===================== */
  function renderRating() {
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('rating.title'), t('rating.sub')) +
      '<section class="card form-card"><form id="ratingForm">' +
        '<div class="field"><label>' + escapeHtml(t('rating.choose')) + '</label><div class="stars-row" role="radiogroup" aria-label="' + escapeHtml(t('rating.aria')) + '">' +
          [1,2,3,4,5].map(function (n) {
            return '<label class="star-input"><input type="radio" name="appStars" value="' + n + '">' + icon('star', 30) + '</label>';
          }).join('') + '</div></div>' +
        '<div class="field"><label for="ratingComment">' + escapeHtml(t('rating.comment')) + '</label>' +
          '<textarea id="ratingComment" name="ratingComment" rows="4" maxlength="600" placeholder="' + escapeHtml(t('rating.commentPlaceholder')) + '"></textarea></div>' +
        '<label class="check-inline"><input type="checkbox" name="sendRatingWhatsApp"> ' + escapeHtml(t('rating.sendWa')) + '</label>' +
        '<p class="field-hint" id="savedRatingNote" hidden></p>' +
        '<button class="btn btn-primary btn-block" type="submit">' + icon('star', 18) + ' ' + escapeHtml(t('rating.save')) + '</button>' +
      '</form></section>' + disclaimerHtml() + '</div>';
    ClinicFeedback.bindRating(appEl, toast);
  }

  /* ===================== 16) شارك التطبيق ===================== */
  function renderShare() {
    var url = location.origin + location.pathname.replace(/[^/]+$/, 'index.html');
    var msg = t('share.message', { clinic: CLINIC.name, url: url });
    appEl.innerHTML = '<div class="view">' +
      pageHead(t('share.title'), t('share.sub')) +
      '<section class="card share-card"><div class="about-emblem">' + icon('share', 42) + '</div>' +
        '<h3>' + escapeHtml(t('share.heading')) + '</h3>' +
        '<p class="share-message">' + escapeHtml(msg) + '</p>' +
        '<div class="detail-actions"><button class="btn btn-primary" type="button" id="shareAppBtn">' + icon('share', 18) + ' ' + escapeHtml(t('share.shareBtn')) + '</button>' +
          '<button class="btn" type="button" id="copyAppBtn">' + icon('copy', 18) + ' ' + escapeHtml(t('share.copyBtn')) + '</button></div>' +
      '</section>' + disclaimerHtml() + '</div>';
    document.getElementById('shareAppBtn').addEventListener('click', function () {
      shareText(t('share.shareTitle', { clinic: CLINIC.name }), t('share.shareText'), msg);
    });
    document.getElementById('copyAppBtn').addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () { toast(t('share.copied')); });
      } else toast(msg);
    });
  }

  /* ===================== 17) تذكيرات العناية ===================== */
  function renderReminders() {
    var saved = read(KEYS.reminders, { morning: '08:00', evening: '20:00', enabled: false, done: [] });
    var today = todayISO();
    if (saved.day !== today) { saved.day = today; saved.done = []; write(KEYS.reminders, saved); }
    var taskDefs = t('reminders.tasks');
    var tasks = [
      { id: 'r1', label: taskDefs[0][0], time: t(taskDefs[0][1], { time: saved.morning }) },
      { id: 'r2', label: taskDefs[1][0], time: t(taskDefs[1][1], { time: saved.morning }) },
      { id: 'r3', label: taskDefs[2][0], time: t(taskDefs[2][1], { time: saved.evening }) },
      { id: 'r4', label: taskDefs[3][0], time: taskDefs[3][1] },
      { id: 'r5', label: taskDefs[4][0], time: taskDefs[4][1] }
    ];
    var done = new Set(saved.done || []);
    var permission = ('Notification' in window) ? Notification.permission : 'unsupported';
    var permText = permission === 'granted' ? t('reminders.granted') :
      permission === 'denied' ? t('reminders.denied') :
      permission === 'unsupported' ? t('reminders.unsupported') : t('reminders.optional');

    appEl.innerHTML = '<div class="view">' +
      pageHead(t('reminders.title'), t('reminders.sub')) +
      '<section class="card form-card">' +
        '<div class="field-row">' +
          '<div class="field"><label for="remMorning">' + escapeHtml(t('reminders.morning')) + '</label><input id="remMorning" type="time" value="' + escapeHtml(saved.morning) + '"></div>' +
          '<div class="field"><label for="remEvening">' + escapeHtml(t('reminders.evening')) + '</label><input id="remEvening" type="time" value="' + escapeHtml(saved.evening) + '"></div>' +
        '</div>' +
        '<div class="detail-actions">' +
          '<button class="btn btn-primary" type="button" id="enableNotifications">' + icon('bell', 18) + ' ' + escapeHtml(t('reminders.enable')) + '</button>' +
          '<span class="privacy-pill" style="margin:0">' + escapeHtml(permText) + '</span>' +
        '</div>' +
        '<p class="field-hint">' + escapeHtml(t('reminders.hint')) + '</p>' +
      '</section>' +
      '<h2 class="section-title">' + escapeHtml(t('reminders.today')) + '</h2>' +
      '<div class="check-list card">' + tasks.map(function (x) {
        var on = done.has(x.id);
        return '<label class="check-row' + (on ? ' checked' : '') + '">' +
          '<input type="checkbox" data-rem="' + x.id + '"' + (on ? ' checked' : '') + '>' +
          '<span class="check-box" aria-hidden="true">' + icon('check', 14) + '</span>' +
          '<span class="check-text"><strong>' + escapeHtml(x.label) + '</strong><small>' + escapeHtml(x.time) + '</small></span></label>';
      }).join('') + '</div>' + disclaimerHtml() + '</div>';

    function saveTimes() {
      saved.morning = document.getElementById('remMorning').value || '08:00';
      saved.evening = document.getElementById('remEvening').value || '20:00';
      write(KEYS.reminders, saved);
      toast(t('reminders.saved'));
    }
    document.getElementById('remMorning').addEventListener('change', saveTimes);
    document.getElementById('remEvening').addEventListener('change', saveTimes);
    document.getElementById('enableNotifications').addEventListener('click', function () {
      if (!('Notification' in window)) { toast(t('reminders.noSupport')); return; }
      Notification.requestPermission().then(function (p) {
        toast(p === 'granted' ? t('reminders.enabled') : t('reminders.notGranted'));
        renderReminders();
      });
    });
    appEl.querySelectorAll('[data-rem]').forEach(function (box) {
      box.addEventListener('change', function () {
        var id = this.getAttribute('data-rem');
        if (this.checked) done.add(id); else done.delete(id);
        saved.done = Array.from(done);
        write(KEYS.reminders, saved);
        this.closest('.check-row').classList.toggle('checked', this.checked);
      });
    });
  }
  function checkScheduledNotifications() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    var r = read(KEYS.reminders, {});
    if (!r.enabled) return;
    var now = new Date();
    var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    var stamp = todayISO() + ' ' + hhmm;
    if ((hhmm === r.morning || hhmm === r.evening) && r.lastSent !== stamp) {
      r.lastSent = stamp; write(KEYS.reminders, r);
      try { new Notification(t('reminders.notifTitle'), { body: t('reminders.notifBody'), icon: 'assets/icons/icon-192.png' }); } catch (e) {}
    }
  }

  /* ===================== التحميل الكامل دون اتصال ===================== */
  var PAGES_LIST = ['index.html', 'splash.html', 'library.html', 'topic.html', 'booking.html',
    'emergency.html', 'my-care.html', 'checklist.html', 'faq.html', 'before-after.html',
    'tips.html', 'services.html', 'feedback.html', 'about.html', 'whats-new.html', 'updates.html', 'privacy.html'];
  async function preloadAllForOffline() {
    if (state.downloading) return;
    if (!('caches' in window)) { toast(t('offline.unsupported')); return; }
    state.downloading = true;
    var btn = document.getElementById('downloadOffline');
    var wrap = document.getElementById('offlineProgress');
    var fill = document.getElementById('offlineFill');
    var text = document.getElementById('offlineText');
    if (btn) btn.disabled = true;
    if (wrap) wrap.hidden = false;

    var urls = ['./', 'manifest.json', 'css/style.css', 'css/themes.css', 'css/splash.css', 'css/controls.css', 'css/gallery.css', 'css/updates.css',
      'js/theme-init.js', 'js/app.js', 'js/themes.js', 'js/splash.js', 'js/status.js', 'js/feedback.js', 'js/i18n.js', 'js/gallery.js', 'js/updates.js',
      'data/i18n/ar.json', 'data/i18n/en.json', 'data/i18n/topics-en.json',
      'data/topics.json', 'data/topics.js', 'data/faq.json', 'data/services.json',
      'data/tips.json', 'data/changelog.json', 'data/before-after.json', 'data/gallery.json', 'data/facebook.json',
      'assets/fonts/cairo-arabic.woff2', 'assets/fonts/cairo-latin.woff2',
      'favicon.ico', 'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
      'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/icon-1024.png',
      'assets/icons/icon-maskable-512.png', 'assets/icons/apple-touch-icon.png', 'assets/icons/apple-touch-icon-180.png',
      'assets/icons/logo-header.png', 'assets/icons/logo-header.webp', 'assets/icons/logo-splash.png', 'assets/icons/logo-splash.webp'].concat(PAGES_LIST);
    state.topics.forEach(function (x) {
      (x.slides || []).forEach(function (s) { urls.push(s); });
      if (x.pdf) urls.push(x.pdf);
    });
    // معرض الصور: المصغّرات تُخزَّن ضمن «تحميل المادة كاملة»، أما الصور الكاملة فتُطلب عند فتح العارض فقط
    // (أو هنا عند الضغط الصريح على زر التحميل الكامل للعمل دون اتصال لاحقاً).
    if (window.ClinicGallery && window.ClinicGallery.load) {
      try { await window.ClinicGallery.load(); } catch (e) {}
      window.ClinicGallery.getItems().forEach(function (it) {
        if (it.image) urls.push(it.image);
        if (it.full) urls.push(it.full);
      });
    }

    var done = 0, errors = 0;
    var cache = await caches.open(CACHE_NAME);
    for (var i = 0; i < urls.length; i += 8) {
      var batch = urls.slice(i, i + 8);
      await Promise.all(batch.map(function (u) { return cache.add(u).catch(function () { errors++; }); }));
      done += batch.length;
      var pct = Math.round(done / urls.length * 100);
      if (fill) fill.style.width = pct + '%';
      if (text) text.textContent = t('offline.progressText', { done: Math.min(done, urls.length), total: urls.length, pct: pct });
    }
    state.downloading = false;
    if (errors === 0) {
      write(KEYS.offlineReady, true);
      if (btn) btn.innerHTML = icon('check', 18) + ' ' + escapeHtml(t('offline.btnReady'));
      toast(t('offline.complete'));
    } else {
      if (btn) btn.disabled = false;
      toast(t('offline.partial'));
    }
  }

  /* ===================== التفاعلات العامة (مفوّضة مرة واحدة) ===================== */
  appEl.addEventListener('click', function (e) {
    var fav = e.target.closest('[data-fav]');
    if (fav) {
      e.stopPropagation();
      setFav(fav.getAttribute('data-fav'));
      if (state.page === 'library') {
        renderTopicsResult();
        var favCount = appEl.querySelector('[data-cat="favorites"] .chip-count');
        if (favCount) favCount.textContent = '(' + state.favorites.size + ')';
      }
      else if (state.page === 'topic') {
        var isFav = state.favorites.has(fav.getAttribute('data-fav'));
        fav.setAttribute('aria-pressed', String(isFav));
        fav.innerHTML = icon('heart', 18) + ' ' + escapeHtml(isFav ? t('topic.inFav') : t('topic.addFav'));
      }
      return;
    }
    var chip = e.target.closest('[data-cat]');
    if (chip && state.page === 'library') {
      state.activeCat = chip.getAttribute('data-cat');
      appEl.querySelectorAll('[data-cat]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      renderTopicsResult();
      return;
    }
    var typeBtn = e.target.closest('[data-type]');
    if (typeBtn && state.page === 'beforeafter') {
      state.baType = typeBtn.getAttribute('data-type');
      appEl.querySelectorAll('[data-type]').forEach(function (b) { b.classList.toggle('active', b === typeBtn); });
      renderBeforeAfter(state.data.beforeAfter || FALLBACK.beforeAfter);
      return;
    }
    var slide = e.target.closest('[data-slide]');
    if (slide && state.page === 'topic') {
      var x = getTopic(state.params.get('id') || location.hash.slice(7));
      if (x && x.slides) openLightbox(x.slides, parseInt(slide.getAttribute('data-slide'), 10));
      return;
    }
    if (e.target.closest('#downloadOffline')) { preloadAllForOffline(); return; }
    if (e.target.closest('#dismissRatingPrompt')) {
      ClinicFeedback.dismissRatingPrompt();
      var prompt = document.querySelector('.rating-prompt');
      if (prompt) prompt.remove();
    }
  });
  appEl.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target.closest('[data-slide]');
    if (el) { e.preventDefault(); el.click(); }
  });

  /* ===================== التهيئة العامة ===================== */
  function initGlobal() {
    document.querySelectorAll('[data-app-version]').forEach(function (el) { el.textContent = APP_VERSION; });
    updateNewBadge();
    initSplash();
    initMenu();

    document.getElementById('themeToggle').addEventListener('click', function () {
      var theme = ClinicThemes.cycle();
      toast(t('msg.themeChanged', { name: theme.name }));
    });

    function updateOnline() { document.getElementById('offlineBanner').hidden = navigator.onLine; }
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    updateOnline();

    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }

    ClinicFeedback.countOpen();
    setInterval(checkScheduledNotifications, 60000);
    checkScheduledNotifications();
  }

  /* ===================== توجيه الصفحات ===================== */
  function render(preserve) {
    var page = state.page;
    var section = state.params.get('section');
    if (page === 'home' && section === 'rating') page = 'rating';
    else if (page === 'home' && section === 'share') page = 'share';
    else if (page === 'home' && section === 'reminders') page = 'reminders';

    applyFontSize(state.fontSize);
    var jobs = [];
    if (page === 'home' && window.ClinicGallery) jobs.push(window.ClinicGallery.load());
    if (page === 'home' || page === 'library' || page === 'topic') jobs.push(loadTopics());
    if (page === 'booking' || page === 'services') jobs.push(loadNamed('services', 'data/services.json', FALLBACK.services));
    if (page === 'faq') jobs.push(loadNamed('faq', 'data/faq.json', FALLBACK.faq));
    if (page === 'tips') jobs.push(loadNamed('tips', 'data/tips.json', FALLBACK.tips));
    if (page === 'whatsnew') jobs.push(loadNamed('changelog', 'data/changelog.json', FALLBACK.changelog));
    if (page === 'beforeafter') jobs.push(loadNamed('beforeAfter', 'data/before-after.json', FALLBACK.beforeAfter));

    return Promise.all(jobs).then(function () {
      switch (page) {
        case 'home': renderHome(); break;
        case 'library': renderLibrary(preserve); break;
        case 'topic': renderTopic(); break;
        case 'booking': renderBooking(state.data.services || FALLBACK.services); break;
        case 'emergency': renderEmergency(); break;
        case 'mycare': renderMyCare(); break;
        case 'checklist': renderChecklist(); break;
        case 'faq': renderFaq(state.data.faq || FALLBACK.faq); break;
        case 'beforeafter': renderBeforeAfter(state.data.beforeAfter || FALLBACK.beforeAfter); break;
        case 'tips': renderTips(state.data.tips || FALLBACK.tips); break;
        case 'services': renderServices(state.data.services || FALLBACK.services); break;
        case 'feedback': renderFeedback(); break;
        case 'about': renderAbout(); break;
        case 'whatsnew': renderWhatsNew(state.data.changelog || FALLBACK.changelog); break;
        case 'updates': renderUpdates(); break;
        case 'privacy': renderPrivacy(); break;
        case 'rating': renderRating(); break;
        case 'share': renderShare(); break;
        case 'reminders': renderReminders(); break;
        default: renderHome();
      }
      appEl.classList.remove('view');
      void appEl.offsetWidth;
      appEl.classList.add('view');
    }).catch(function (err) {
      appEl.innerHTML = '<div class="empty-state"><h3>' + escapeHtml(t('msg.errorTitle')) + '</h3><p>' +
        escapeHtml(t('msg.errorHint')) + '</p>' +
        '<button class="btn btn-primary" type="button" id="errorRetryBtn">' + escapeHtml(t('msg.retry')) + '</button></div>';
      var retryBtn = document.getElementById('errorRetryBtn');
      if (retryBtn) retryBtn.addEventListener('click', function () { location.reload(); });
      console.error(err);
    });
  }

  /* ===================== الإقلاع: ننتظر القواميس ثم نرسم ===================== */
  var booted = false;
  function boot() {
    initGlobal();
    var ready = I18n && I18n.readyPromise ? I18n.readyPromise : Promise.resolve();
    ready.then(function () {
      booted = true;
      return render();
    });
    document.addEventListener('languageChanged', function () {
      if (booted) render(true);
    });
  }
  boot();
})();
