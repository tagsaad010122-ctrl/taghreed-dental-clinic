/**
 * نماذج التواصل والتقييم — بدون خادم أو قاعدة بيانات
 * الإرسال الافتراضي عبر واتساب برسالة جاهزة، مع إمكانية ربط Google Forms دون مفتاح API.
 * تُحفظ التقييمات محلياً على جهاز المستخدم فقط.
 */
(function (global) {
  'use strict';

  // ضع رابط نموذج Google Forms هنا إن رغبت بتفعيل الخيار الثاني (اختياري)
  var GOOGLE_FORM_URL = '';

  var WHATSAPP = 'https://wa.me/201018450815';
  var RATING_KEY = 'clinic_app_rating';
  var OPENS_KEY = 'clinic_app_opens';
  var PROMPT_KEY = 'clinic_rating_prompted';

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function tr(key, vars) { return global.t ? global.t(key, vars) : key; }
  function waUrl(text) { return WHATSAPP + '?text=' + encodeURIComponent(text); }
  function openWhatsApp(text) { window.open(waUrl(text), '_blank', 'noopener,noreferrer'); }

  /**
   * ربط نموذج «رأيك يهمنا» داخل حاوية معينة
   * @param {HTMLElement} root عنصر الصفحة
   * @param {Function} toast دالة عرض إشعار
   */
  function bindFeedback(root, toast) {
    var form = root.querySelector('#feedbackForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var type = form.elements.messageType.value;
      var name = form.elements.senderName.value.trim();
      var phone = form.elements.senderPhone.value.trim();
      var message = form.elements.messageText.value.trim();
      var stars = form.querySelector('input[name="feedbackStars"]:checked');
      var via = form.elements.deliveryMethod.value;

      if (message.length < 10 || message.length > 1000) {
        toast(tr('feedback.lengthErr'));
        form.elements.messageText.focus();
        return;
      }

      var text =
        tr('feedback.waHello', { clinic: tr('clinic.name') }) + '\n' +
        tr('feedback.waType') + type + '\n' +
        (name ? tr('feedback.waName') + name + '\n' : '') +
        (phone ? tr('feedback.waPhone') + phone + '\n' : '') +
        (stars ? tr('feedback.waRating', { n: stars.value }) + '\n' : '') +
        tr('feedback.waMessage') + message;

      if (via === 'google' && GOOGLE_FORM_URL) {
        window.open(GOOGLE_FORM_URL, '_blank', 'noopener,noreferrer');
      } else {
        if (via === 'google') toast(tr('feedback.googleDisabled'));
        openWhatsApp(text);
      }

      toast(tr('feedback.thanks'));
      form.reset();
      form.querySelectorAll('.star-input').forEach(function (s) { s.classList.remove('selected'); });
    });

    // تلوين النجوم عند الاختيار
    form.querySelectorAll('.star-input').forEach(function (label) {
      label.addEventListener('click', function () {
        form.querySelectorAll('.star-input').forEach(function (l) { l.classList.remove('selected'); });
        label.classList.add('selected');
      });
    });
  }

  /**
   * ربط نموذج «قيّم التطبيق»
   */
  function bindRating(root, toast) {
    var form = root.querySelector('#ratingForm');
    if (!form) return;
    var saved = read(RATING_KEY, null);
    if (saved && saved.stars) {
      var radio = form.querySelector('input[name="appStars"][value="' + saved.stars + '"]');
      if (radio) radio.checked = true;
      var note = root.querySelector('#savedRatingNote');
      if (note) {
        note.hidden = false;
        note.textContent = tr('rating.savedNote', { n: saved.stars });
      }
    }

    form.querySelectorAll('.star-input').forEach(function (label) {
      label.addEventListener('click', function () {
        form.querySelectorAll('.star-input').forEach(function (l) { l.classList.remove('selected'); });
        label.classList.add('selected');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var radio = form.querySelector('input[name="appStars"]:checked');
      if (!radio) { toast(tr('rating.chooseFirst')); return; }
      var comment = form.elements.ratingComment.value.trim();
      var data = { stars: Number(radio.value), comment: comment, date: new Date().toISOString() };
      write(RATING_KEY, data);
      write(PROMPT_KEY, 1);
      toast(tr('rating.thanks'));
      if (form.elements.sendRatingWhatsApp && form.elements.sendRatingWhatsApp.checked) {
        openWhatsApp(tr('rating.waText', { clinic: tr('clinic.name'), n: data.stars }) +
          (comment ? tr('rating.waComment') + comment : ''));
      }
      form.reset();
      var note = root.querySelector('#savedRatingNote');
      if (note) { note.hidden = false; note.textContent = tr('rating.savedNote', { n: data.stars }); }
    });
  }

  function countOpen() {
    var n = read(OPENS_KEY, 0) + 1;
    write(OPENS_KEY, n);
    return n;
  }

  function shouldPromptRating() {
    return read(OPENS_KEY, 0) >= 3 && !read(PROMPT_KEY, 0) && !read(RATING_KEY, null);
  }

  function dismissRatingPrompt() { write(PROMPT_KEY, 1); }

  global.ClinicFeedback = {
    bindFeedback: bindFeedback,
    bindRating: bindRating,
    countOpen: countOpen,
    shouldPromptRating: shouldPromptRating,
    dismissRatingPrompt: dismissRatingPrompt
  };
})(window);
