# عيادة د. تغريد سعد أبو حطب — التطبيق التوعوي (PWA v2.0.0)

تطبيق ويب تقدمي (Progressive Web App) **ثنائي اللغة (العربية RTL / الإنجليزية LTR)**، مبني بـ HTML + CSS + JavaScript خالص، دون خادم خلفي أو قاعدة بيانات أو تسجيل دخول، وجاهز للنشر المجاني على **Cloudflare Pages**.

> **English:** Bilingual (Arabic RTL / English LTR) dental clinic educational PWA built with pure Vanilla HTML/CSS/JS — no backend, database, login, cookies or tracking. See the [English overview](#english-overview) below and the [Brand Assets Guide](assets/branding/README.md).

## هيكل المشروع

```
├── index.html            # الرئيسية (بطاقة العيادة، الحالة الحية، الطوارئ، التواصل، معرض الصور #gallery)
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
├── css/gallery.css       # تصميم قسم المعرض والعارض الداكن (متغيرات السمات فقط)
├── js/i18n.js            # القواميس المحمّلة مسبقاً، t()، وحدث languageChanged
├── data/i18n/ar.json     # القاموس العربي (الواجهة + البيانات الوصفية)
├── data/i18n/en.json     # القاموس الإنجليزي
├── data/i18n/topics-en.json # ترجمات عناوين وملخصات المواضيع والتصنيفات
├── brand/                # مجموعة الهوية البصرية القديمة (شعارات SVG، أيقونات، غلاف) — محفوظة كمرجع
├── assets/branding/      # الشعار الرسمي المعتمد (source-logo.png) والشعار الكلاسيكي البديل (logo-classic.png) + README
├── js/themes.js          # تبديل السمات وحفظها
├── js/splash.js          # منطق الشاشة الافتتاحية
├── js/status.js          # حالة مفتوح/مغلق حسب توقيت القاهرة
├── js/feedback.js        # نماذج الرأي والتقييم
├── js/gallery.js         # معرض الصور: التحميل، التصفية، العارض، لوحة المفاتيح، اللمس RTL/LTR
├── js/app.js             # منطق جميع الأقسام والتخزين المحلي
├── data/topics.json      # 58 موضوعاً + 682 شريحة + 57 ملف PDF
├── data/topics.js        # نسخة احتياطية لفتح الصفحات مباشرة من الحاسوب
├── data/faq.json         # الأسئلة الشائعة
├── data/services.json    # الخدمات
├── data/tips.json        # النصائح اليومية
├── data/changelog.json   # سجل الإصدارات
├── data/before-after.json# حالات قبل/بعد (فارغ حتى إضافة صور معتمدة)
├── data/gallery.json     # عناصر معرض الصور (8 عناصر توضيحية حالياً)
└── assets/               # الخط المحلي، الأيقونات (assets/icons/)، الشعارات (assets/branding/)، الشرائح، ملفات PDF، صور المعرض (assets/gallery/)
```

## المزايا والأقسام (18 قسماً)

| # | القسم | الوصف |
|---|-------|-------|
| 1 | الرئيسية | هوية العيادة + مؤشر «مفتوح الآن» + 3 أزرار تواصل + شريط ساعات العمل + شريط طوارئ + **معرض الصور (#gallery)** + إخلاء المسؤولية |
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

شاشة الافتتاحية (`splash.html` / `css/splash.css` / `js/splash.js`) تعكس السمة واللغة المختارتين قبل أول رسم، و`manifest.json` يستخدم `theme_color: #0A2E5C` (أزرق داكن متناسق مع الشعار الرسمي والسمة الافتراضية) و`background_color: #FFFFFF` (خلفية الأيقونات البيضاء) مع حقول `*_en` للنسخة الإنجليزية.

### معرض الصور في الرئيسية (`#gallery`)
- يظهر قسم «معرض الصور» في الصفحة الرئيسية بين «تصفّح حسب الموضوع» و«خدمات سريعة»، ويُدار بالكامل عبر `data/gallery.json` (المخطط: `items[]` بالحقول `id, image, full, title_ar, title_en, desc_ar, desc_en, category, placeholder?, date?`) ويمكن الوصول إليه من رابط «المعرض» في قائمة «المزيد» في جميع الصفحات.
- الشبكة متجاوبة: عمودان على الهاتف، 3 على الجهاز اللوحي (≥640px)، 4 على سطح المكتب (≥1024px)، بنسبة 4:3 وزوايا 16px وظل ناعم وارتفاع خفيف مع تكبير `scale(1.03)` عند المرور، مع `loading="lazy"` و`decoding="async"` لكل صورة مصغّرة وبدون إزاحة تخطيط.
- التصنيفات: `all` / `clinic` / `before_after` / `team` / `equipment` مع عدّاد لكل تصنيف وحالة فارغة، والألوان كلها من متغيرات السمات الثلاث (زر الإغلاق في العارض بلون `var(--accent)`).
- العارض (Lightbox): خلفية `rgba(0, 0, 0, .85)` ونصوص فاتحة، أسهم معكوسة تلقائياً حسب اتجاه اللغة، دعم `Esc` والأسهم و`Home/End`، السحب باللمس، النقر على الخلفية للإغلاق، حبس التركيز وإعادته، وتحديث النصوص فوراً عند تبديل اللغة. **الصور الكاملة (`full`) لا تُطلب إلا عند فتح العارض** ثم تُخزَّن بـ cache-first.
- **الصور الحالية توضيحية مؤقتة** (`"placeholder": true`) وتظهر عليها شارة «توضيحي» وملاحظة أسفل الشبكة؛ ولا تُنسب أي حالة لمريض حقيقي.

**استبدال الصور التوضيحية بصور حقيقية:**
1. ضع الصورة المصغّرة الجديدة بصيغة WebP بعرض 300–400px وجودة 70–80% مكان `assets/gallery/thumb-XX.webp` (نسبة 4:3 مفضّلة، والمقاس الحالي 400×300).
2. ضع الصورة الكاملة بصيغة WebP بعرض أقصى 1200px مكان `assets/gallery/full-XX.webp` (المقاس الحالي 1200×900) بنفس رقم العنصر.
3. عدّل `data/gallery.json`: حدّث `title_ar` و`title_en` و`desc_ar` و`desc_en` و`category`، واحذف `"placeholder": true` من العنصر بعد استبداله (تُزال شارة «توضيحي» والملاحظة تلقائياً عندما تصبح كل العناصر حقيقية).
4. لإضافة صورة جديدة: أضف ملفي `thumb-XX.webp` و`full-XX.webp` في `assets/gallery/` وعنصراً جديداً في `data/gallery.json`، ثم أضف الصورة المصغّرة إلى `APP_SHELL` في `sw.js` وارفع `CACHE_NAME` (من `v9` إلى `v10`).
5. لا تنشر صور «قبل/بعد» أو صور الفريق أو الطبيبة إلا بعد الحصول على موافقة خطية، وتأكد من عدم ظهور بيانات مرضى في الصور.

### اللغة والاتجاه (AR / EN)
المفتاح `clinic_lang` في `localStorage` (الافتراضي `ar`)، ويُطبَّق قبل أول رسم في جميع الصفحات. شريط التحكم الزجاجي الموحد في الترويسة يضم `AR | EN` ونقاط السمات الثلاث مع قرص دوران 180°، ويبدّل اللغة **فوراً دون إعادة تحميل** عبر القواميس المحمّلة مسبقاً في `js/i18n.js` وحدث `languageChanged`؛ عند غياب ترجمة إنجليزية يظهر النص العربي الأصلي مع وسم `AR` صغير. تُترجم الواجهة والأسئلة الشائعة والخدمات والنصائح وسجل التحديثات و58 موضوعاً، مع إبقاء رقم الهاتف والروابط والأرقام دون ترجمة.

### الهوية البصرية والشعار الرسمي
- **الشعار الرسمي المعتمد:** السن الأبيض ثلاثي الأبعاد مع المدارات الزرقاء/الحمراء — المصدر في `assets/branding/source-logo.png`، وتُولَّد منه كل الأيقونات والشعارات في `assets/icons/` (انظر `assets/branding/README.md`).
- **أيقونات التطبيق (PWA / iOS / Android / سطح المكتب):** `icon-1024.png` (الأساس للمتاجر)، `icon-512.png`، `icon-192.png`، `icon-maskable-512.png` (منطقة آمنة 80%، `purpose: "any maskable"`)، `apple-touch-icon-180.png` (غير شفافة)، و`apple-touch-icon.png` — جميعها بخلفية بيضاء `#FFFFFF` وهامش آمن 10% مع الحفاظ على كامل الشعار دون قص أو تمدد.
- **الفافيكون:** `favicon.ico` في الجذر (16/32/48) و`assets/icons/favicon-16.png` و`favicon-32.png` بخلفية شفافة، وروابط `<link rel="icon">` و`apple-touch-icon` في جميع الصفحات تشير إلى الملفات الجديدة.
- **شعار الهيدر:** `assets/icons/logo-header.png` + `logo-header.webp` (شفاف 160×160) داخل لوحة بيضاء مستديرة `.brand-icon` في جميع الصفحات، ليبقى واضحاً في السمات الثلاث (الأزرق الداكن، الوردي الرملي الفاتح، الزمردي الداكن).
- **شاشة الافتتاح:** `assets/icons/logo-splash.png` + `logo-splash.webp` (شفاف 512×512) في شاشة `splash.html` وفي الشاشة المدمجة في `index.html`، مع الحفاظ على الحلقة والجزيئات والحركات الحالية.
- **الشعار الكلاسيكي البديل:** التفاحة الحمراء + السن في `assets/branding/logo-classic.png` (مناسب لبطاقات العيادة وصفحة الفيسبوك والغلاف).
- **مجموعة `brand/` القديمة** (شعارات SVG وأيقونات `icon.svg`/`favicon.svg`/`icon-maskable.svg`) محفوظة دون حذف كمرجع تاريخي فقط ولم تعد مرجوعة من الصفحات أو المانيفست أو الـ Service Worker.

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
- جميع الصفحات وملفات JSON (بما فيها القواميس و`data/gallery.json`) والخط والسمات وصور المعرض المصغّرة الثماني والشعارات والأيقونات الجديدة مُخزّنة مسبقاً في `sw.js` (`taghrid-dental-v9` — 65 عنصراً)، وزر «تحميل المادة كاملة» يحفظ الشرائح وملفات PDF والصور الكاملة للمعرض (≈100 ميجابايت) للعمل الكامل دون إنترنت. الصور الكاملة للمعرض لا تُحمَّل إلا عند فتح العارض (أو عند طلب التحميل الكامل) وتُخزَّن بـ cache-first.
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
- **Home photo gallery (`#gallery`):** responsive 2/3/4-column grid, category filters (`all`, `clinic`, `before_after`, `team`, `equipment`), empty state, and an accessible RTL/LTR lightbox (keyboard, swipe, focus trap, `var(--accent)` close button). Thumbnails are precached; full images load only when the lightbox opens. Images are currently clearly marked illustrative placeholders defined in `data/gallery.json` — see the Arabic section above for replacement steps.
- **Brand & app icon:** official logo is the 3D white tooth with blue/red orbits (`assets/branding/source-logo.png`), generated into all PWA/iOS/Android/desktop icons (`assets/icons/icon-1024/512/192.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png`, `favicon.ico` + PNG favicons) and transparent header/splash logos (`logo-header.png/.webp`, `logo-splash.png/.webp`). Manifest `theme_color` is `#0A2E5C` and `background_color` is `#FFFFFF`. The apple+tooth classic logo is kept as an alternate in `assets/branding/logo-classic.png`; see [`assets/branding/README.md`](assets/branding/README.md). The older `brand/` SVG kit remains as a legacy reference.
- **Offline & privacy:** installable service worker (`taghrid-dental-v9`, 65 precached shell entries), local-only `localStorage`, no cookies, no tracking, no backend.
- **Hosting:** free Cloudflare Pages Direct Upload (root as output directory, no build command).

*Educational content from the clinic; not a substitute for consulting a qualified dentist.*
