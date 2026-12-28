/**
 * تهيئة السمة واللغة قبل أول رسم للصفحة (ملف خارجي بديل عن السكربتات الداخلية لدعم CSP: script-src 'self')
 * - يطبّق السمة المحفوظة (clinic_theme / taghrid_clinic_theme) مع دعم الأسماء القديمة.
 * - يضبط لون شريط المتصفح (theme-color).
 * - يضيف الصنف from-splash عند العودة من شاشة الافتتاحية (حتى لا تظهر الافتتاحية المدمجة مرة أخرى).
 * - يضبط lang/dir حسب clinic_lang (ar افتراضياً / en).
 * يجب تحميله بشكل حاجب (بدون defer/async) داخل <head> قبل أول رسم.
 */
(function () {
  'use strict';
  var validThemes = { blue: 1, rose_sand_olive: 1, emerald_ivory_gold: 1 };
  var aliases = {
    light: 'rose_sand_olive', red: 'rose_sand_olive',
    blackgold: 'emerald_ivory_gold', gold: 'emerald_ivory_gold'
  };
  var themeColors = {
    blue: '#0A2E5C',
    rose_sand_olive: '#7A4A3A',
    emerald_ivory_gold: '#D4AF6A'
  };
  var saved = '';
  try {
    saved = localStorage.getItem('clinic_theme') || localStorage.getItem('taghrid_clinic_theme') || '';
  } catch (e) {}
  var id = aliases[saved] || saved;
  if (!validThemes[id]) id = 'blue';
  document.documentElement.setAttribute('data-theme', id);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', themeColors[id]);
  try {
    if (sessionStorage.getItem('taghrid_splash_done') === '1' && !/\/splash(\.html)?$/i.test(location.pathname)) {
      document.documentElement.classList.add('from-splash');
    }
  } catch (e) {}
})();

(function () {
  'use strict';
  var lang = 'ar';
  try {
    if (localStorage.getItem('clinic_lang') === 'en') lang = 'en';
  } catch (e) {}
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
})();
