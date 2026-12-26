/**
 * حالة العيادة (مفتوح / مغلق) حسب التوقيت المحلي لمصر (Africa/Cairo)
 * السبت–الخميس: 2 ظهراً – 8 مساءً | الجمعة: مغلق
 * تُحدَّث تلقائياً كل 60 ثانية دون أي اتصال بالخادم.
 */
(function (global) {
  'use strict';

  var OPEN_MIN = 14 * 60;   // 2 ظهراً
  var CLOSE_MIN = 20 * 60;  // 8 مساءً
  var DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function cairoNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo',
        weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var get = function (type) { return (parts.find(function (p) { return p.type === type; }) || {}).value || ''; };
      var h = parseInt(get('hour'), 10) || 0;
      var m = parseInt(get('minute'), 10) || 0;
      if (h === 24) h = 0;
      return { day: DAY_INDEX[get('weekday')], minutes: h * 60 + m };
    } catch (e) {
      // بديل احتياطي إن لم يدعم المتصفح المناطق الزمنية
      var d = new Date();
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function tr(key) { return global.t ? global.t(key) : key; }

  function get() {
    var now = cairoNow();
    var isFri = now.day === 5;
    var open = !isFri && now.minutes >= OPEN_MIN && now.minutes < CLOSE_MIN;
    var label, hint;

    if (open) {
      label = tr('status.open');
      hint = tr('status.openHint');
    } else if (isFri) {
      label = tr('status.closedFri');
      hint = tr('status.closedFriHint');
    } else if (now.minutes < OPEN_MIN) {
      label = tr('status.closedBefore');
      hint = tr('status.closedBeforeHint');
    } else {
      // بعد 8 مساءً في أحد أيام العمل
      label = (now.day === 4) ? tr('status.closedAfterThu') : tr('status.closedAfter');
      hint = tr('status.closedAfterHint');
    }
    return { open: open, label: label, hint: hint, tone: open ? 'open' : 'closed' };
  }

  function updateBadges() {
    var status = get();
    document.querySelectorAll('[data-status-badge]').forEach(function (el) {
      el.textContent = status.label;
      el.classList.toggle('is-open', status.open);
      el.classList.toggle('is-closed', !status.open);
    });
    document.querySelectorAll('[data-status-hint]').forEach(function (el) {
      el.textContent = status.hint;
    });
  }

  updateBadges();
  global.setInterval(updateBadges, 60000);
  document.addEventListener('languageChanged', updateBadges);

  global.ClinicStatus = { get: get, update: updateBadges };
})(window);
