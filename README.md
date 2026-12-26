# عيادة د. تغريد سعد أبو حطب — التطبيق التوعوي (PWA v2.0.0)

تطبيق ويب تقدمي (Progressive Web App) **ثنائي اللغة (العربية RTL / الإنجليزية LTR)**، مبني بـ HTML + CSS + JavaScript خالص، دون خادم خلفي أو قاعدة بيانات أو تسجيل دخول، وجاهز للنشر المجاني على **Cloudflare Pages**.

> **English:** Bilingual (Arabic RTL / English LTR) dental clinic educational PWA built with pure Vanilla HTML/CSS/JS — no backend, database, login, cookies or tracking. See the [English overview](#english-overview) below and the [Brand Identity Kit](brand/README-Brand.md).

## هيكل المشروع

```
├── index.html            # الرئيسية (بطاقة العيادة، الحالة الحية، الطوارئ، التواصل)
├── splash.html           # الشاشة الافتتاحية المتحركة (3.2 ثانية، تخطي باللمس، ?skip=1)
├── library.html          # المكتبة التثقيفية (بحث، تصنيف، مفضلة)
├── topic.html            # تفاصيل الموضوع (شرائح + PDF + تحكم بحجم الخط)
├── booking.html          # احجز موعدك عبر واتساب
├── emergency.html        # طوارئ الأسنان (تقييم سريع + إسعافات أولية)
├── my-care.html          # بطاقة المريض (محلية 100%)
├── checklist.html        # قبل الحضور (قائمة تفاعلية)
├── faq.html              # الأسئلة الشائعة (أكورديون + بحث)
├── before-after.html     # قبل وبعد (بموافقة المرضى)
├── tips.html             # نصائح العناية اليومية + نصيحة اليوم
├── services.html         # الخدمات والأسعار التقريبية
├── feedback.html         # رأيك يهمنا
├── about.html            # عن الطبيبة والعيادة + الخريطة
├── whats-new.html        # ما الجديد (سجل التحديثات)
├── privacy.html          # سياسة الخصوصية (جاهزة للمتاجر)
├── manifest.json         # ملف التثبيت PWA
├── sw.js                 # Service Worker (تحميل مسبق + عمل دون اتصال)
├── css/themes.css        # متغيرات السمات الثلاث
├── css/style.css         # التصميم المتجاوب ومكوّنات الأقسام
├── css/splash.css        # تصميم وحركات الشاشة الافتتاحية
├── css/controls.css      # شريط التحكم الزجاجي الموحد (اللغة + السمة)
├── js/i18n.js            # القواميس المحمّلة مسبقاً، t()، وحدث languageChanged
├── data/i18n/ar.json     # القاموس العربي (الواجهة + البيانات الوصفية)
├── data/i18n/en.json     # القاموس الإنجليزي
├── data/i18n/topics-en.json # ترجمات عناوين وملخصات المواضيع والتصنيفات
├── brand/                # الهوية البصرية (شعارات SVG، أيقونات، غلاف، دليل استخدام)
├── js/themes.js          # تبديل السمات وحفظها
├── js/splash.js          # منطق الشاشة الافتتاحية
├── js/status.js          # حالة مفتوح/مغلق حسب توقيت القاهرة
├── js/feedback.js        # نماذج الرأي والتقييم
├── js/app.js             # منطق جميع الأقسام والتخزين المحلي
├── data/topics.json      # 58 موضوعاً + 682 شريحة + 57 ملف PDF
├── data/topics.js        # نسخة احتياطية لفتح الصفحات مباشرة من الحاسوب
├── data/faq.json         # الأسئلة الشائعة
├── data/services.json    # الخدمات
├── data/tips.json        # النصائح اليومية
├── data/changelog.json   # سجل الإصدارات
├── data/before-after.json# حالات قبل/بعد (فارغ حتى إضافة صور معتمدة)
└── assets/               # الخط المحلي، الأيقونات، الشرائح، ملفات PDF
```

## المزايا والأقسام (18 قسماً)

| # | القسم | الوصف |
|---|-------|-------|
| 1 | الرئيسية | هوية العيادة + مؤشر «مفتوح الآن» + 3 أزرار تواصل + شريط ساعات العمل + شريط طوارئ + إخلاء المسؤولية |
| 2 | طوارئ الأسنان | اتصال مباشر + واتساب + قائمة تقييم سريع + إسعافات أولية توعوية |
| 3 | المكتبة التثقيفية | 58 موضوعاً، بحث فوري، 7 تصنيفات، مفضلة، تفاصيل مع شرائح وPDF ومشاركة وتحكم بحجم الخط |
| 4 | احجز موعدك | نموذج يفتح واتساب برسالة منسّقة؛ التأكيد عبر واتساب |
| 5 | بطاقة المريض | آخر زيارة، ملاحظات العلاج، الزيارة القادمة، تصدير كنص، حذف البيانات — محلي بالكامل |
| 6 | قبل الحضور | قائمة تحضيرات بProgressBar تُحفظ لكل زيارة |
| 7 | الأسئلة الشائعة | أكورديون سلس + بحث داخل الأسئلة |
| 8 | قبل وبعد | معرض بموافقة المرضى + علامة مائية + فلترة + lightbox |
| 9 | نصائح يومية | «نصيحة اليوم» حسب التاريخ + مشاركة + قائمة كاملة |
| 10 | الخدمات والأسعار | بطاقات خدمات بأيقونات SVG + ملاحظة أن السعر بعد الفحص |
| 11 | رأيك يهمنا | نوع الرسالة + تقييم بالنجوم + إرسال عبر واتساب (أو Google Forms عند تفعيله) |
| 12 | عن الطبيبة والعيادة | نبذة مهنية + رابط الخريطة + اتصال وواتساب |
| 13 | ما الجديد | سجل التحديثات + شارة «جديد» حتى يزورها المستخدم |
| 14 | سياسة الخصوصية | صفحة ثابتة جاهزة للنشر في Google Play / App Store |
| 15 | قيّم التطبيق | نجوم 1–5 + تعليق + حفظ محلي + إرسال اختياري عبر واتساب + تذكير بعد 3 فتحات |
| 16 | شارك التطبيق | Web Share API مع بديل نسخ الرابط |
| 17 | تحليلات خفيفة | مقطع Cloudflare Web Analytics اختياري (بدون كوكيز) مُعلّق في `<head>` |
| 18 | تذكيرات العناية | Notification API محلية + جدول قابل للتخصيص + قائمة داخل التطبيق كبديل |

### نظام السمات الثلاث
المفتاح `clinic_theme` في `localStorage`، زر تبديل في الزاوية العلوية اليمنى يبدّل دورياً دون إعادة تحميل. القيمة الافتراضية عند عدم وجود سمة محفوظة هي دائماً `blue`، وتُدعم الأسماء السابقة `light`/`red` و`blackgold`/`gold` كمرادفات لترحيل المستخدمين القدامى بسلاسة:

1. `blue` — **أزرق طبي رقمي** (افتراضي، دون تغيير): `#0A2E5C` / `#1565C0` / `#29B6F6` / `#E3F2FD`
2. `rose_sand_olive` — **وردي رملي + أخضر زيتي هادئ**: `#FBF6F2` / `#7A4A3A` / `#6F8A6A` / `#2B2320` / `#B5544A`
3. `emerald_ivory_gold` — **زمردي داكن + عاجي + ذهبي**: `#0F2A24` / `#16382F` / `#D4AF6A` / `#F7F1E3` / `#F5EFE2`

شاشة الافتتاحية (`splash.html` / `css/splash.css` / `js/splash.js`) تعكس السمة واللغة المختارتين قبل أول رسم، و`manifest.json` يحتفظ بـ `theme_color: #0A2E5C` المتوافق مع السمة الافتراضية مع حقول `*_en` للنسخة الإنجليزية.

### اللغة والاتجاه (AR / EN)
المفتاح `clinic_lang` في `localStorage` (الافتراضي `ar`)، ويُطبَّق قبل أول رسم في جميع الصفحات. شريط التحكم الزجاجي الموحد في الترويسة يضم `AR | EN` ونقاط السمات الثلاث مع قرص دوران 180°، ويبدّل اللغة **فوراً دون إعادة تحميل** عبر القواميس المحمّلة مسبقاً في `js/i18n.js` وحدث `languageChanged`؛ عند غياب ترجمة إنجليزية يظهر النص العربي الأصلي مع وسم `AR` صغير. تُترجم الواجهة والأسئلة الشائعة والخدمات والنصائح وسجل التحديثات و58 موضوعاً، مع إبقاء رقم الهاتف والروابط والأرقام دون ترجمة.

### الهوية البصرية
مجموعة الشعارات والأيقونات وغلاف التواصل الاجتماعي بصيغة SVG أولاً مع صادرات PNG/ICO جاهزة في مجلد `brand/` (انظر `brand/README-Brand.md` و`brand/export-icons.html`). الأيقونات النشطة في `assets/icons/` (`icon.svg`، `icon-192/512/1024.png`، `icon-maskable-512.png`، `apple-touch-icon.png`، `favicon.ico`).

### مفاتيح التخزين المحلي
`clinic_theme`، `clinic_lang`، `clinic_favorites`، `clinic_mycare`، `clinic_checklist`، `clinic_font_size`، `clinic_app_opens`، `clinic_last_seen_version`، `clinic_reminders` (+ `clinic_offline_ready` و`clinic_app_rating`). لا كوكيز ولا بيانات تُرسل لأي خادم.

## ملاحظات مهمة حول المحتوى
- **عدد المواضيع:** مصادر العيادة تحتوي على **58** موضوعاً (وليس 59)، وقد رُبطت جميعها بالشرائح وملفات PDF دون استثناء.
- **الأسعار:** لم تُزوّدنا العيادة بقائمة أسعار فعلية؛ لذلك تُعرض الخدمات مع «يُحدّد بعد الفحص» ولا تُختلق أرقام. لإضافة نطاق سعري تقريبي، عدّل حقل `price` في `data/services.json`.
- **معرض قبل/بعد:** لم ننشر أي صورة حالات دون موافقة خطية من المرضى؛ المصفوفة `cases` في `data/before-after.json` جاهزة لإضافة صور معتمدة توضع في `assets/before-after/`.
- **صورة الطبيبة:** استُخدم رمز سن احترافي في صفحة «عن الطبيبة» إلى حين توفير صورة رسمية معتمدة.
- **Google Forms:** يمكن تفعيل خيار الإرسال الثاني بوضع رابط النموذج في المتغير `GOOGLE_FORM_URL` داخل `js/feedback.js` (بدون مفتاح API).
- **Cloudflare Web Analytics:** مقطع الاختيار مُعلّق في `<head>` لكل صفحة؛ أضف `data-cf-beacon` بالرمز الخاص بك لتفعيله مجاناً دون كوكيز.

## الأداء والعمل دون اتصال
- مجموع ملفات JS غير المضغوطة ≈ 97KB، وبعد ضغط Cloudflare (Brotli/gzip) ≈ **28KB** فقط — أقل من حد 80KB.
- جميع الصفحات وملفات JSON (بما فيها القواميس) والخط والسمات مُخزّنة مسبقاً في `sw.js` (`taghrid-dental-v7`)، وزر «تحميل المادة كاملة» يحفظ الشرائح وملفات PDF (≈100 ميجابايت) للعمل الكامل دون إنترنت.
- عند تعديل ملفات CSS/JS، ارفع `CACHE_NAME` في `sw.js` و`js/app.js` إلى إصدار أعلى لتحديث ذاكرة التخزين لدى المستخدمين.

## النشر على Cloudflare Pages
**الإعداد:** Build command = *(فارغ / None)*، Output directory = `/` (المجلد الجذري)، لا يوجد تثبيت حزم.

### الطريقة الأسهل (Direct Upload)
1. افتح [Cloudflare Dashboard](https://dash.cloudflare.com) ← **Workers & Pages** ← **Create** ← **Pages** ← **Direct Upload**.
2. اختر مجلد المشروع كاملاً ثم **Deploy site**.
3. تحصل على رابط مجاني `https://<اسم-المشروع>.pages.dev` ويمكن ربط نطاق خاص مجاناً.

### باستخدام Wrangler
```bash
npm install -g wrangler
wrangler login
wrangler pages deploy . --project-name=taghrid-dental
```

## التثبيت والخصوصية
- **الهاتف / الحاسوب:** افتح الرابط في Chrome أو Safari ← «إضافة إلى الشاشة الرئيسية» / «Install App»؛ يبدأ التطبيق بالشاشة الافتتاحية ثم الرئيسية.
- **الخصوصية:** لا خادم، لا قاعدة بيانات، لا تسجيل دخول، لا كوكيز، ولا تتبّع شخصي؛ كل ما يحفظه التطبيق يبقى في `localStorage` على جهاز المستخدم ويمكن حذفه من صفحة «سياسة الخصوصية».

---
*هذه المعلومات مقدمة من عيادة الدكتورة تغريد سعد أبو حطب للأغراض التوعوية والتثقيفية ولا تغني عن استشارة طبيب الأسنان المختص.*

---

## English Overview

**Dr. Taghreed Saad Abu Hatab Dental Clinic — Educational PWA v2.0.0**
Oral Medicine, Oral Surgery & Orthodontics Specialist · Next to Al-Sabaa Mosque - Deibi Village - Rashid · `01018450815` · Saturday–Thursday 2 PM–8 PM (Friday closed).

- **18 sections:** Home, Dental Emergency, Educational Library (58 topics / 682 slides / 57 PDFs), Booking via WhatsApp, My Care Card, Visit Checklist, FAQ, Before & After, Daily Tips, Services, Feedback, About the Doctor, What's New, Privacy Policy, Rate the App, Share, Care Reminders, and optional privacy-friendly analytics.
- **Bilingual AR/EN:** instant switch via `clinic_lang` with no page reload, RTL/LTR layout, preloaded dictionaries, localized UI and content, Arabic originals retained with an `AR` fallback badge when a translation is missing. Phone numbers, URLs and figures stay untranslated.
- **Three exact themes:** `blue` (default), `rose_sand_olive`, `emerald_ivory_gold`, stored in `clinic_theme`; legacy aliases migrate automatically.
- **Offline & privacy:** installable service worker (`taghrid-dental-v7`), local-only `localStorage`, no cookies, no tracking, no backend.
- **Brand kit:** SVG-first identity assets and usage guide in [`brand/README-Brand.md`](brand/README-Brand.md).
- **Hosting:** free Cloudflare Pages Direct Upload (root as output directory, no build command).

*Educational content from the clinic; not a substitute for consulting a qualified dentist.*
