/**
 * نظام الترجمة ثنائي اللغة (AR/EN) — عيادة د. تغريد سعد أبو حطب
 * بدون مكتبات خارجية: يحمّل قاموسي ar/en وترجمات المواضيع مرة واحدة عند الإقلاع،
 * ثم يبدّل اللغة فوراً (ذاكرة فقط) دون إعادة تحميل الصفحة.
 * - المفتاح: clinic_lang (الافتراضي ar، والرجوع إليه عند أي قيمة غير مدعومة)
 * - يحدّث lang/dir على <html> وينشر حدث 'languageChanged' لتحديث المحتوى الديناميكي
 * - يوفّر window.t(key, vars) و window.td(obj, field) و window.tv(obj, field) و window.ClinicI18n
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'clinic_lang';
  var SUPPORTED = { ar: 1, en: 1 };
  var DEFAULT = 'ar';
  var dicts = { ar: {}, en: {} };
  var extras = { topics: null };
  var current = DEFAULT;
  var ready = false;

  function normalize(raw) {
    if (!raw) return DEFAULT;
    var l = String(raw).toLowerCase().slice(0, 2);
    return SUPPORTED[l] ? l : DEFAULT;
  }
  function getStored() {
    try { return normalize(localStorage.getItem(STORAGE_KEY)); } catch (e) { return DEFAULT; }
  }
  function setStored(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }
  function getByPath(obj, path) {
    if (!obj || !path) return undefined;
    var cur = obj;
    var parts = path.split('.');
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }
  function interpolate(str, vars) {
    if (!vars || typeof str !== 'string') return str;
    return str.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : '{' + k + '}'; });
  }

  function t(key, vars) {
    var val = getByPath(dicts[current], key);
    if (val == null) val = getByPath(dicts.ar, key);
    if (val == null) return key;
    if (typeof val === 'string') return interpolate(val, vars);
    return val;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /** حقل محتوى مزدوج اللغة: يعيد {text, translated} مع إشارة عند غياب الترجمة */
  function localized(obj, field) {
    var ar = obj ? obj[field] : '';
    var en = obj ? obj[field + '_en'] : '';
    if (current === 'en') {
      if (en) return { text: en, translated: true };
      return { text: ar || '', translated: false };
    }
    return { text: ar || '', translated: true };
  }
  function tv(obj, field) { return localized(obj, field).text; }
  function td(obj, field) {
    var r = localized(obj, field);
    return escapeHtml(r.text) + (r.translated ? '' :
      ' <span class="i18n-fallback" title="' + escapeHtml(t('ui.fallbackAr')) + '">AR</span>');
  }

  function syncLanguageControls() {
    var sw = document.getElementById('langSwitcher');
    if (sw) sw.setAttribute('data-lang', current);
    document.querySelectorAll('[data-lang-option]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang-option') === current);
      if (b.getAttribute('data-set-lang') === current) b.setAttribute('aria-pressed', 'true');
      else b.setAttribute('aria-pressed', 'false');
    });
    var ctrl = document.querySelector('.unified-control');
    if (ctrl) ctrl.setAttribute('aria-label', t('ui.displaySettings'));
    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t('ui.themeSwitchAria'));
      themeBtn.setAttribute('title', t('ui.themeSwitchTitle'));
    }
    var menuBtn = document.getElementById('menuToggle');
    if (menuBtn) menuBtn.setAttribute('aria-label', t('ui.menuOpen'));
    var menuClose = document.getElementById('menuClose');
    if (menuClose) menuClose.setAttribute('aria-label', t('ui.menuClose'));
    var moreMenu = document.getElementById('moreMenu');
    if (moreMenu) moreMenu.setAttribute('aria-label', t('nav.moreMenu'));
    var bottomNav = document.querySelector('.bottom-nav');
    if (bottomNav) bottomNav.setAttribute('aria-label', t('nav.mainNav'));
    var splash = document.getElementById('splash');
    if (splash) splash.setAttribute('aria-label', t('ui.splashAria'));
    var splashSkip = document.getElementById('splashSkip');
    if (splashSkip) splashSkip.setAttribute('aria-label', t('ui.splashSkipAria'));
    var lightbox = document.getElementById('lightbox');
    if (lightbox) lightbox.setAttribute('aria-label', t('ui.lightboxAria'));
    var lbPrev = document.getElementById('lightboxPrev');
    if (lbPrev) lbPrev.setAttribute('aria-label', t('ui.lightboxPrev'));
    var lbNext = document.getElementById('lightboxNext');
    if (lbNext) lbNext.setAttribute('aria-label', t('ui.lightboxNext'));
    var lbClose = document.getElementById('lightboxClose');
    if (lbClose) lbClose.setAttribute('aria-label', t('ui.close'));
    syncThemeLabel();
  }

  function syncThemeLabel() {
    var label = document.getElementById('themeName');
    if (!label || !global.ClinicThemes) return;
    var id = global.ClinicThemes.current().id;
    var keys = { blue: 'ui.themeBlue', rose_sand_olive: 'ui.themeRose', emerald_ivory_gold: 'ui.themeEmerald' };
    label.textContent = t(keys[id] || 'ui.themeBlue');
  }

  function applyToDom() {
    var dir = current === 'ar' ? 'rtl' : 'ltr';
    var root = document.documentElement;
    root.setAttribute('lang', current);
    root.setAttribute('dir', dir);
    root.classList.toggle('lang-en', current === 'en');
    root.classList.toggle('lang-ar', current === 'ar');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n'));
      if (typeof val === 'string') el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-html'));
      if (typeof val === 'string') el.innerHTML = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-placeholder'));
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-aria'));
      if (typeof val === 'string') el.setAttribute('aria-label', val);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-title'));
      if (typeof val === 'string') el.setAttribute('title', val);
    });

    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('meta.description'));
    var titleEl = document.querySelector('title');
    if (titleEl) {
      var pageKey = document.body && document.body.getAttribute('data-page-title-key');
      titleEl.textContent = (pageKey ? t(pageKey) + ' | ' : '') + t('clinic.name');
    }
    syncLanguageControls();
  }

  function dispatch() {
    var detail = { lang: current, dir: current === 'ar' ? 'rtl' : 'ltr' };
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: detail }));
  }

  function wireSwitchers() {
    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      if (btn.dataset.i18nWired) return;
      btn.dataset.i18nWired = '1';
      btn.addEventListener('click', function () {
        var target = normalize(btn.getAttribute('data-set-lang'));
        if (target !== current) setLanguage(target);
      });
    });
    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn && !themeBtn.dataset.i18nSpinWired) {
      themeBtn.dataset.i18nSpinWired = '1';
      themeBtn.addEventListener('click', function () {
        themeBtn.classList.remove('spin');
        void themeBtn.offsetWidth;
        themeBtn.classList.add('spin');
      });
    }
  }

  /** تبديل فوري: القواميس محمّلة مسبقاً في الذاكرة ⇒ دون شبكة ودون إعادة تحميل */
  function setLanguage(lang) {
    var target = normalize(lang);
    setStored(target);
    var changed = target !== current;
    current = target;
    var apply = function () {
      applyToDom();
      if (changed) dispatch();
      return current;
    };
    if (ready) return Promise.resolve(apply());
    return loadAll().then(apply);
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function loadAll() {
    return Promise.all([
      fetchJson('data/i18n/ar.json').catch(function () { return {}; }),
      fetchJson('data/i18n/en.json').catch(function () { return {}; }),
      fetchJson('data/i18n/topics-en.json').catch(function () { return { categories: {}, topics: {} }; })
    ]).then(function (res) {
      dicts.ar = res[0] || {};
      dicts.en = res[1] || {};
      extras.topics = res[2] || { categories: {}, topics: {} };
      ready = true;
      return extras.topics;
    });
  }

  var readyPromise = loadAll().then(function () {
    current = getStored();
    var applyAll = function () {
      wireSwitchers();
      applyToDom();
      dispatch();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyAll);
    else applyAll();
    return extras.topics;
  });

  global.t = t;
  global.td = td;
  global.tv = tv;
  global.ClinicI18n = {
    init: function () { return readyPromise; },
    readyPromise: readyPromise,
    t: t, td: td, tv: tv,
    setLanguage: setLanguage,
    toggle: function () { return setLanguage(current === 'ar' ? 'en' : 'ar'); },
    current: function () { return current; },
    isRTL: function () { return current === 'ar'; },
    ready: function () { return ready; },
    apply: applyToDom,
    syncThemeLabel: syncThemeLabel,
    topicsEn: function () { return extras.topics; },
    STORAGE_KEY: STORAGE_KEY
  };
})(window);
