/**
 * نظام السمات الثلاث — عيادة د. تغريد سعد أبو حطب
 * المعرّفات: blue (أزرق طبي رقمي) | rose_sand_olive (وردي رملي + أخضر زيتي هادئ)
 *           | emerald_ivory_gold (زمردي داكن + عاجي + ذهبي)
 * تُحفظ السمة في localStorage تحت المفتاح clinic_theme، وتُطبّق على <html> دون إعادة تحميل.
 * يُحافظ على التوافق مع المفتاح القديم taghrid_clinic_theme والأسماء light / red و blackgold / gold.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'clinic_theme';
  var LEGACY_KEY  = 'taghrid_clinic_theme';
  var ALIASES = {
    light: 'rose_sand_olive', red: 'rose_sand_olive',
    blackgold: 'emerald_ivory_gold', gold: 'emerald_ivory_gold'
  };

  var THEMES = [
    { id: 'blue',              name: 'أزرق طبي رقمي',                  color: '#1565C0', bg: '#0A2E5C' },
    { id: 'rose_sand_olive',   name: 'وردي رملي + أخضر زيتي هادئ',    color: '#7A4A3A', bg: '#FBF6F2' },
    { id: 'emerald_ivory_gold',name: 'زمردي داكن + عاجي + ذهبي',      color: '#D4AF6A', bg: '#0F2A24' }
  ];

  function normalize(raw) {
    if (!raw) return null;
    return ALIASES[raw] || raw;
  }

  function getStoredTheme() {
    var raw = '';
    try { raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || ''; } catch (e) {}
    return normalize(raw);
  }

  function applyTheme(id, persist) {
    var normalized = normalize(id);
    var theme = THEMES[0];
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === normalized) { theme = THEMES[i]; break; }
    }
    document.documentElement.setAttribute('data-theme', theme.id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.color);
    if (persist !== false) {
      try {
        localStorage.setItem(STORAGE_KEY, theme.id);
        localStorage.setItem(LEGACY_KEY, theme.id);
      } catch (e) {}
    }
    var label = document.getElementById('themeName');
    if (label && global.ClinicI18n) global.ClinicI18n.syncThemeLabel();
    else if (label) label.textContent = theme.name;
    document.querySelectorAll('[data-swatch]').forEach(function (dot) {
      dot.classList.toggle('active', dot.getAttribute('data-swatch') === theme.id);
    });
    var localized = {
      id: theme.id, color: theme.color, bg: theme.bg,
      name: global.t ? global.t(themeLabelKey(theme.id)) : theme.name
    };
    document.dispatchEvent(new CustomEvent('clinic:themechange', { detail: localized }));
    return localized;
  }

  function themeLabelKey(id) {
    return { blue: 'ui.themeBlue', rose_sand_olive: 'ui.themeRose', emerald_ivory_gold: 'ui.themeEmerald' }[id] || 'ui.themeBlue';
  }

  function cycleTheme() {
    var current = currentTheme();
    var next = (THEMES.findIndex(function (t) { return t.id === current.id; }) + 1) % THEMES.length;
    return applyTheme(THEMES[next].id);
  }

  // تطبيق فوري قبل رسم الصفحة لتفادي وميض السمة الافتراضية
  // القيمة الافتراضية عند عدم وجود سمة محفوظة هي دائماً 'blue'
  applyTheme(getStoredTheme() || 'blue', false);

  global.ClinicThemes = {
    themes: THEMES,
    current: currentTheme,
    apply: applyTheme,
    cycle: cycleTheme
  };

  function currentTheme() {
    var saved = getStoredTheme();
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === saved) return THEMES[i];
    }
    return THEMES[0];
  }
})(window);
