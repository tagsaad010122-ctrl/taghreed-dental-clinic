/**
 * معرض الصور في الصفحة الرئيسية — عيادة د. تغريد سعد أبو حطب
 * - يحمّل data/gallery.json؛ الصور الكاملة (full) لا تُطلب إلا عند فتح العارض.
 * - يبني أزرار التصفية (all / clinic / before_after / team / equipment) والشبكة المتجاوبة
 *   والحالة الفارغة وملاحظة الصور التوضيحية.
 * - عارض مستقل: لوحة المفاتيح (Esc، الأسهم حسب اتجاه اللغة، Home/End)، اللمس (سحب حسب الاتجاه)،
 *   نقرة على الخلفية للإغلاق، حبس التركيز وإعادته، وتحديث النصوص عند تبديل اللغة.
 * - واجهة عامة: window.ClinicGallery = { load, mount, getItems, open, close, isOpen, setFilter }
 */
(function (global) {
  'use strict';

  var DATA_URL = 'data/gallery.json';
  var FILTERS = ['all', 'clinic', 'before_after', 'team', 'equipment'];
  var ICON_INFO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
  var ICON_EMPTY = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15.5l-4.5-4.5L7 20.5"/></svg>';

  var items = [];
  var loadPromise = null;
  var activeFilter = 'all';
  var rootEl = null;
  var lb = null;
  var lbVisible = [];
  var lbPos = -1;
  var lastFocus = null;
  var touchStart = null;

  function byId(id) { return document.getElementById(id); }
  function t(key, vars) { return global.t ? global.t(key, vars) : key; }
  function isRTL() {
    if (global.ClinicI18n && typeof global.ClinicI18n.isRTL === 'function') return global.ClinicI18n.isRTL();
    return document.documentElement.getAttribute('dir') !== 'ltr';
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fallbackBadge() {
    return ' <span class="i18n-fallback" title="' + escapeHtml(t('ui.fallbackAr')) + '">AR</span>';
  }
  function localize(item, field) {
    var ar = item[field + '_ar'] || '';
    var en = item[field + '_en'] || '';
    if (!isRTL()) {
      if (en) return { text: en, translated: true };
      return { text: ar, translated: false };
    }
    return { text: ar, translated: true };
  }
  function htmlText(item, field) {
    var r = localize(item, field);
    return escapeHtml(r.text) + (r.translated ? '' : fallbackBadge());
  }
  function normalizeCategory(cat) {
    return FILTERS.indexOf(cat) > 0 ? cat : 'clinic';
  }
  function categoryLabel(cat) {
    return t('gallery.' + normalizeCategory(cat));
  }
  function filteredIndexes() {
    var out = [];
    for (var i = 0; i < items.length; i++) {
      if (activeFilter === 'all' || items[i].category === activeFilter) out.push(i);
    }
    return out;
  }

  /* ===================== تحميل البيانات ===================== */
  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var list = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
        items = list.filter(function (it) { return it && it.image; }).map(function (it) {
          it.category = normalizeCategory(it.category);
          return it;
        });
        return items;
      })
      .catch(function () {
        items = [];
        return items;
      });
    return loadPromise;
  }

  /* ===================== الشبكة والتصفية ===================== */
  function renderRoot() {
    if (!rootEl) return;
    var counts = { all: items.length };
    FILTERS.forEach(function (c) { if (c !== 'all') counts[c] = 0; });
    items.forEach(function (it) { if (counts[it.category] != null && it.category !== 'all') counts[it.category]++; });

    var filtersHtml = FILTERS.map(function (cat) {
      var on = cat === activeFilter;
      return '<button type="button" class="gallery-filter' + (on ? ' active' : '') + '" data-gallery-filter="' + cat +
        '" aria-pressed="' + (on ? 'true' : 'false') + '">' + escapeHtml(t('gallery.' + cat)) +
        ' <span class="gallery-filter-count">' + counts[cat] + '</span></button>';
    }).join('');

    var hasPlaceholders = items.some(function (it) { return !!it.placeholder; });

    rootEl.innerHTML =
      '<div class="gallery-filters" role="group" aria-label="' + escapeHtml(t('gallery.filtersAria')) + '">' + filtersHtml + '</div>' +
      '<div class="gallery-grid" id="galleryGrid"></div>' +
      '<div class="gallery-empty" id="galleryEmpty" hidden>' + ICON_EMPTY +
        '<p>' + escapeHtml(t('gallery.empty')) + '</p></div>' +
      (hasPlaceholders
        ? '<p class="gallery-note" role="note">' + ICON_INFO + '<span>' + escapeHtml(t('gallery.placeholderNote')) + '</span></p>'
        : '');
    renderGrid();
  }

  function renderGrid() {
    var grid = byId('galleryGrid');
    if (!grid) return;
    var empty = byId('galleryEmpty');
    var idxs = filteredIndexes();

    if (!idxs.length) {
      grid.innerHTML = '';
      grid.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    grid.hidden = false;
    if (empty) empty.hidden = true;

    grid.innerHTML = idxs.map(function (idx) {
      var it = items[idx];
      var title = localize(it, 'title');
      var aria = t('gallery.viewImage') + ': ' + title.text;
      return '<button type="button" class="gallery-item" data-gallery-index="' + idx + '" aria-label="' + escapeHtml(aria) + '">' +
        '<span class="gallery-thumb">' +
          '<img src="' + escapeHtml(it.image) + '" alt="' + escapeHtml(title.text) + '" width="400" height="300" loading="lazy" decoding="async">' +
          (it.placeholder ? '<span class="gallery-badge">' + escapeHtml(t('gallery.placeholderBadge')) + '</span>' : '') +
        '</span>' +
        '<span class="gallery-info">' +
          '<span class="gallery-item-title">' + htmlText(it, 'title') + '</span>' +
          '<span class="gallery-item-cat">' + escapeHtml(categoryLabel(it.category)) + '</span>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  function syncFilters() {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-gallery-filter]').forEach(function (b) {
      var on = b.getAttribute('data-gallery-filter') === activeFilter;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function onRootClick(e) {
    var target = e.target;
    if (!target || !rootEl) return;
    var filterBtn = target.closest ? target.closest('[data-gallery-filter]') : null;
    if (filterBtn && rootEl.contains(filterBtn)) {
      var next = filterBtn.getAttribute('data-gallery-filter');
      if (FILTERS.indexOf(next) < 0) next = 'all';
      if (next !== activeFilter) {
        activeFilter = next;
        syncFilters();
        renderGrid();
      }
      return;
    }
    var card = target.closest ? target.closest('[data-gallery-index]') : null;
    if (card && rootEl.contains(card)) {
      open(parseInt(card.getAttribute('data-gallery-index'), 10), card);
    }
  }

  function mount(root) {
    var node = root || byId('galleryRoot');
    if (!node) return;
    rootEl = node;
    if (node.getAttribute('data-gallery-mounted') === '1') {
      renderRoot();
    } else {
      node.setAttribute('data-gallery-mounted', '1');
      node.addEventListener('click', onRootClick);
      renderRoot();
    }
    if (location.hash === '#gallery') scrollToGallery();
  }

  /* ===================== العارض (Lightbox) ===================== */
  function initLightbox() {
    if (lb !== null) return lb || null;
    var el = byId('galleryLightbox');
    if (!el) { lb = false; return null; }
    var refs = {
      el: el,
      img: byId('galleryLbImg'),
      counter: byId('galleryLbCounter'),
      close: byId('galleryLbClose'),
      prev: byId('galleryLbPrev'),
      next: byId('galleryLbNext'),
      badge: byId('galleryLbBadge'),
      cat: byId('galleryLbCat'),
      title: byId('galleryLbTitle'),
      desc: byId('galleryLbDesc'),
      stage: el.querySelector('.gallery-lb-stage')
    };
    if (!refs.img || !refs.close || !refs.prev || !refs.next) { lb = false; return null; }
    lb = refs;

    lb.close.addEventListener('click', close);
    lb.prev.addEventListener('click', function () { step(-1); });
    lb.next.addEventListener('click', function () { step(1); });
    lb.el.addEventListener('click', function (e) {
      if (e.target === lb.el || e.target === lb.stage) close();
    });

    // عند تعذّر تحميل الصورة الكاملة (مثلاً دون اتصال قبل فتحها سابقاً) نعرض النسخة المصغّرة المخزّنة
    lb.img.addEventListener('error', function () {
      if (lb.el.hidden || lbPos < 0) return;
      var it = items[lbVisible[lbPos]];
      if (it && it.image && lb.img.getAttribute('data-fallback') !== '1' && lb.img.getAttribute('src') !== it.image) {
        lb.img.setAttribute('data-fallback', '1');
        lb.img.setAttribute('src', it.image);
      }
    });

    lb.el.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      else touchStart = null;
    }, { passive: true });
    lb.el.addEventListener('touchend', function (e) {
      if (!touchStart || !e.changedTouches || !e.changedTouches.length) { touchStart = null; return; }
      var dx = e.changedTouches[0].clientX - touchStart.x;
      var dy = e.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      // السحب يتبع اتجاه القراءة: لليسار = التالي في LTR، ولليمين = التالي في RTL
      var forward = dx < 0 ? 1 : -1;
      if (isRTL()) forward = -forward;
      step(forward);
    }, { passive: true });
    lb.el.addEventListener('touchcancel', function () { touchStart = null; }, { passive: true });

    document.addEventListener('keydown', onKeydown);
    document.addEventListener('languageChanged', onLanguageChanged);
    return lb;
  }

  function focusables() {
    if (!lb) return [];
    return [lb.close, lb.prev, lb.next].filter(function (b) { return b && !b.disabled; });
  }

  function onKeydown(e) {
    if (!lb || lb.el.hidden) return;
    var key = e.key;
    if (key === 'Escape' || key === 'Esc') {
      e.preventDefault();
      close();
      return;
    }
    if (key === 'Tab') {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      var active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !lb.el.contains(active)) { e.preventDefault(); last.focus(); }
      } else if (active === last || !lb.el.contains(active)) {
        e.preventDefault(); first.focus();
      }
      return;
    }
    if (key === 'ArrowLeft' || key === 'Left') {
      e.preventDefault();
      step(isRTL() ? 1 : -1);
      return;
    }
    if (key === 'ArrowRight' || key === 'Right') {
      e.preventDefault();
      step(isRTL() ? -1 : 1);
      return;
    }
    if (key === 'Home') { e.preventDefault(); goTo(0); return; }
    if (key === 'End') { e.preventDefault(); goTo(lbVisible.length - 1); }
  }

  function onLanguageChanged() {
    if (lb && lb.el && !lb.el.hidden && lbPos >= 0) show();
  }

  function goTo(pos) {
    if (!lbVisible.length) return;
    lbPos = ((pos % lbVisible.length) + lbVisible.length) % lbVisible.length;
    show();
  }
  function step(delta) { goTo(lbPos + delta); }

  function show() {
    if (!lb || lbPos < 0 || !lbVisible.length) return;
    var it = items[lbVisible[lbPos]];
    if (!it) return;
    var title = localize(it, 'title');
    var desc = localize(it, 'desc');
    var full = it.full || it.image;

    lb.counter.textContent = t('gallery.counter', { n: lbPos + 1, total: lbVisible.length });
    lb.img.removeAttribute('data-fallback');
    lb.img.setAttribute('src', full); // أول طلب للصورة الكاملة يحدث هنا فقط
    lb.img.setAttribute('decoding', 'async');
    lb.img.alt = title.text;
    lb.title.innerHTML = htmlText(it, 'title');
    if (desc.text) {
      lb.desc.innerHTML = htmlText(it, 'desc');
      lb.desc.hidden = false;
    } else {
      lb.desc.textContent = '';
      lb.desc.hidden = true;
    }
    lb.cat.textContent = categoryLabel(it.category);
    if (lb.badge) {
      lb.badge.textContent = t('gallery.placeholderBadge');
      lb.badge.hidden = !it.placeholder;
    }
    var multi = lbVisible.length > 1;
    lb.prev.disabled = !multi;
    lb.next.disabled = !multi;
  }

  function open(index, trigger) {
    if (!initLightbox() || !items.length) return;
    var idx = typeof index === 'number' ? index : parseInt(index, 10);
    if (!(idx >= 0 && idx < items.length)) return;
    var idxs = filteredIndexes();
    var pos = idxs.indexOf(idx);
    if (pos < 0) {
      idxs = items.map(function (_, i) { return i; });
      pos = idx;
    }
    lbVisible = idxs;
    lbPos = pos;
    lastFocus = trigger || document.activeElement;
    show();
    lb.el.hidden = false;
    document.body.classList.add('gallery-lb-open');
    lb.close.focus();
  }

  function close() {
    if (!lb || lb.el.hidden) return;
    lb.el.hidden = true;
    document.body.classList.remove('gallery-lb-open');
    lbPos = -1;
    lbVisible = [];
    touchStart = null;
    lb.img.removeAttribute('src');
    lb.img.removeAttribute('data-fallback');
    var back = lastFocus;
    lastFocus = null;
    if (back && document.contains(back) && typeof back.focus === 'function') {
      try { back.focus(); } catch (err) {}
    }
  }

  /* ===================== التمرير إلى #gallery ===================== */
  function scrollToGallery() {
    var target = byId('gallery') || rootEl;
    if (!target) return;
    var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () {
      try { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      catch (err) { target.scrollIntoView(); }
    }, 80);
  }

  initLightbox();
  global.addEventListener('hashchange', function () {
    if (location.hash === '#gallery' && byId('gallery')) scrollToGallery();
  });

  global.ClinicGallery = {
    load: load,
    mount: mount,
    getItems: function () { return items.slice(); },
    open: open,
    close: close,
    isOpen: function () { return !!(lb && lb.el && !lb.el.hidden); },
    setFilter: function (filter) {
      var next = FILTERS.indexOf(filter) >= 0 ? filter : 'all';
      activeFilter = next;
      if (rootEl) { syncFilters(); renderGrid(); }
    }
  };
})(window);
