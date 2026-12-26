/**
 * منطق الشاشة الافتتاحية — عيادة د. تغريد سعد أبو حطب (AR/EN)
 * - يقرأ السمة واللغة من localStorage قبل/bعد التحميل ويطبّقها على <html>
 * - يجلب قاموس اللغة من data/i18n/<lang>.json لترجمة العنوان والوصف والنصوص دون إعادة تحميل
 * - ينتقل تلقائياً إلى index.html بعد 3200ms، أو فوراً عند النقر/التخطي
 * - يدعم ?skip=1 لتجاوز الشاشة عند الاختبار
 * - يضع علَماً في sessionStorage كي لا تتكرر الشاشة داخل index.html
 */
(function () {
  'use strict';

  var PRIMARY_KEY = 'clinic_theme';           // المفتاح المطلوب في المواصفة
  var COMPAT_KEY  = 'taghrid_clinic_theme';   // مفتاح التطبيق الأساسي (متزامن مع js/themes.js)
  var LANG_KEY    = 'clinic_lang';
  var DONE_KEY    = 'taghrid_splash_done';
  var DURATION    = 3200;                     // مدة العرض بالملي ثانية
  var FADE_OUT    = 400;                      // مدة التلاشي قبل الانتقال

  var THEMES = {
    blue:               { color: '#1565C0', bg: '#0A2E5C' },
    rose_sand_olive:    { color: '#7A4A3A', bg: '#FBF6F2' },
    emerald_ivory_gold: { color: '#D4AF6A', bg: '#0F2A24' }
  };
  // دعم الأسماء السابقة كمرادفات لضمان سلاسة التحديث لدى المستخدمين الحاليين
  var ALIASES = {
    light: 'rose_sand_olive', red: 'rose_sand_olive',
    blackgold: 'emerald_ivory_gold', gold: 'emerald_ivory_gold'
  };

  function readRaw(key, compat) {
    try { return localStorage.getItem(key) || (compat ? localStorage.getItem(compat) : null) || ''; }
    catch (e) { return ''; }
  }
  function readTheme() {
    var raw = readRaw(PRIMARY_KEY, COMPAT_KEY);
    var id = ALIASES[raw] || raw;
    return THEMES[id] ? id : 'blue';
  }
  function readLang() {
    var lang = readRaw(LANG_KEY);
    return lang === 'en' ? 'en' : 'ar';
  }

  function applyTheme(id) {
    document.documentElement.setAttribute('data-theme', id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEMES[id].color);
    var body = document.body;
    if (body) body.style.backgroundColor = THEMES[id].bg;
  }

  function lookup(dict, key) {
    if (!dict || !key) return '';
    var parts = key.split('.'), cur = dict;
    for (var i = 0; i < parts.length; i++) {
      if (!cur || typeof cur !== 'object') return '';
      cur = cur[parts[i]];
    }
    return typeof cur === 'string' ? cur : '';
  }

  function applyLang(lang, dict) {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    if (dict) {
      var title = lookup(dict, 'clinic.name');
      if (title) document.title = title;
      var desc = document.querySelector('meta[name="description"]');
      var description = lookup(dict, 'meta.splashDescription');
      if (desc && description) desc.setAttribute('content', description);
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var v = lookup(dict, el.getAttribute('data-i18n'));
        if (v) el.textContent = v;
      });
      document.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
        var v = lookup(dict, el.getAttribute('data-i18n-aria-label'));
        if (v) el.setAttribute('aria-label', v);
      });
    }
  }

  function loadDictionary(lang) {
    return fetch('data/i18n/' + lang + '.json', { cache: 'default' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  // وجهة الانتقال مع الحفاظ على أي مسار أو معاملات إضافية (عدا skip)
  function targetUrl() {
    var params = new URLSearchParams(location.search);
    params.delete('skip');
    var query = params.toString();
    return 'index.html' + (query ? '?' + query : '') + (location.hash || '');
  }

  function markDone() {
    try { sessionStorage.setItem(DONE_KEY, '1'); } catch (e) {}
  }

  init();

  function init() {
    var id = readTheme();
    var lang = readLang();
    applyTheme(id);
    applyLang(lang, null);
    markDone();

    loadDictionary(lang).then(function (dict) {
      if (readLang() === lang) applyLang(lang, dict);
    });

    // تجاوز فوري عند الاختبار: splash.html?skip=1
    if (new URLSearchParams(location.search).get('skip') === '1') {
      location.replace(targetUrl());
      return;
    }

    var splash = document.getElementById('splash');
    var skipBtn = document.getElementById('splashSkip');
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      splash.classList.add('splash-hidden');
      setTimeout(function () { location.replace(targetUrl()); }, FADE_OUT);
    }

    // مع تقليل الحركة: شعار ثابت وانتقال فوري دون انتظار الحركات
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      location.replace(targetUrl());
      return;
    }

    var timer = setTimeout(finish, DURATION);

    // النقر في أي مكان أو الضغط على زر التخطي أو لوحة المفاتيح يخطّي الانتظار
    skipBtn.addEventListener('click', finish);
    splash.addEventListener('click', finish);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    });

    // مزامنة السمة أو اللغة إذا غيّرها المستخدم من نافذة أخرى أثناء العرض
    window.addEventListener('storage', function (e) {
      if (e.key === PRIMARY_KEY || e.key === COMPAT_KEY) applyTheme(readTheme());
      if (e.key === LANG_KEY) {
        var next = readLang();
        applyLang(next, null);
        loadDictionary(next).then(function (dict) {
          if (readLang() === next) applyLang(next, dict);
        });
      }
    });

    // إتاحة استدعاء يدوي للاختبار من وحدة التحكم
    window.ClinicSplash = { finish: finish, theme: id, lang: lang, duration: DURATION };
  }
})();
