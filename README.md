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
├── updates.html          # تحديثات العيادة من صفحة الفيسبوك (آخر 6 منشورات)
├── privacy.html          # سياسة الخصوصية (جاهزة للمتاجر)
├── manifest.json         # ملف التثبيت PWA
├── sw.js                 # Service Worker (تحميل مسبق + عمل دون اتصال)
├── css/themes.css        # متغيرات السمات الثلاث
├── css/style.css         # التصميم المتجاوب ومكوّنات الأقسام
├── css/splash.css        # تصميم وحركات الشاشة الافتتاحية
├── css/controls.css      # شريط التحكم الزجاجي الموحد (اللغة + السمة)
├── css/gallery.css       # تصميم قسم المعرض والعارض الداكن (متغيرات السمات فقط)
├── css/updates.css       # تصميم قسم تحديثات العيادة وشارات «جديد» (متغيرات السمات فقط)
├── js/i18n.js            # القواميس المحمّلة مسبقاً، t()، وحدث languageChanged
├── data/i18n/ar.json     # القاموس العربي (الواجهة + البيانات الوصفية)
├── data/i18n/en.json     # القاموس الإنجليزي
├── data/i18n/topics-en.json # ترجمات عناوين وملخصات المواضيع والتصنيفات
├── brand/                # مجموعة الهوية البصرية القديمة (شعارات SVG، أيقونات، غلاف) — محفوظة كمرجع
├── assets/branding/      # الشعار الرسمي المعتمد (source-logo.png) والشعار الكلاسيكي البديل (logo-classic.png) + README
├── js/theme-init.js      # تهيئة السمة واللغة قبل أول رسم (خارجي لدعم CSP: script-src 'self')
├── js/themes.js          # تبديل السمات وحفظها
├── js/splash.js          # منطق الشاشة الافتتاحية
├── js/status.js          # حالة مفتوح/مغلق حسب توقيت القاهرة
├── js/feedback.js        # نماذج الرأي والتقييم
├── js/gallery.js         # معرض الصور: التحميل، التصفية، العارض، لوحة المفاتيح، اللمس RTL/LTR
├── js/updates.js         # تحديثات العيادة: جلب من العامل/الجسر اليدوي، شارة «جديد»، مشاركة، دون اتصال
├── js/app.js             # منطق جميع الأقسام والتخزين المحلي
├── data/topics.json      # 58 موضوعاً + 682 شريحة + 57 ملف PDF
├── data/topics.js        # نسخة احتياطية لفتح الصفحات مباشرة من الحاسوب
├── data/faq.json         # الأسئلة الشائعة
├── data/services.json    # الخدمات
├── data/tips.json        # النصائح اليومية
├── data/changelog.json   # سجل الإصدارات
├── data/before-after.json# حالات قبل/بعد (فارغ حتى إضافة صور معتمدة)
├── data/gallery.json     # عناصر معرض الصور (8 عناصر توضيحية حالياً)
├── data/facebook.json    # الجسر اليدوي لتحديثات فيسبوك (حتى تفعيل العامل) — فارغ حالياً
├── worker/facebook-feed-worker.js # عامل Cloudflare لقراءة منشورات الصفحة (قراءة فقط، يعمل تلقائياً بدون توكن مع دعم اختياري لتوكن في Secrets)
├── worker/wrangler.toml  # إعداد العامل (داخل worker/ فقط — لا يوجد wrangler.toml في الجذر)
├── worker/README.md      # دليل نشر العامل (بدون توكن) والتوكن الاختياري والتحقق
├── _headers              # رؤوس الأمان HTTP + CSP + كاش الأصول وsw.js (Cloudflare)
├── .github/CODEOWNERS    # مالك المستودع لكل الملفات (@tagsaad010122-ctrl)
├── .github/SECURITY.md   # سياسة الإبلاغ الأمني ونطاق الحماية
├── SECURITY_CONTROL.md   # طبقات الحماية (حاسوب واحد)، رؤوس الأمان، توكن الفيسبوك، والخطوات اليدوية
└── assets/               # الخط المحلي، الأيقونات (assets/icons/)، الشعارات (assets/branding/)، الشرائح، ملفات PDF، صور المعرض (assets/gallery/)
```

## المزايا والأقسام (19 قسماً)

| # | القسم | الوصف |
|---|-------|-------|
| 1 | الرئيسية | هوية العيادة + مؤشر «مفتوح الآن» + 3 أزرار تواصل + شريط ساعات العمل + شريط طوارئ + **تحديثات العيادة (#clinic_updates)** + **معرض الصور (#gallery)** + إخلاء المسؤولية |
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
| 19 | تحديثات العيادة | آخر 6 منشورات من صفحة فيسبوك عبر عامل Cloudflare (أو الجسر اليدوي مؤقتاً) + شارة «جديد» + مشاركة + عرض دون اتصال |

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
- **الصور الحالية توضيحية** (`"placeholder": true`): استُبدلت الصور الثماني بصور ورسوم توضيحية (فحص وعلاج الأسنان، تقويم الأسنان، العناية بأسنان الأطفال، خطة العلاج والمتابعة، كرسي العلاج ووحدة الأسنان، تشريح السن، طبقات السن واللب، جهاز الأشعة السينية المحمول) وتظهر عليها شارة «توضيحي» وملاحظة أسفل الشبكة؛ ولا تُنسب أي حالة لمريض حقيقي. تُزال الشارة والملاحظة تلقائياً عندما تصبح جميع العناصر صوراً حقيقية للعيادة.

**استبدال الصور التوضيحية بصور حقيقية:**
1. ضع الصورة المصغّرة الجديدة بصيغة WebP بعرض 300–400px وجودة 70–80% مكان `assets/gallery/thumb-XX.webp` (نسبة 4:3 مفضّلة، والمقاس الحالي 400×300).
2. ضع الصورة الكاملة بصيغة WebP بعرض أقصى 1200px مكان `assets/gallery/full-XX.webp` (المقاس الحالي 1200×900) بنفس رقم العنصر.
3. عدّل `data/gallery.json`: حدّث `title_ar` و`title_en` و`desc_ar` و`desc_en` و`category`، واحذف `"placeholder": true` من العنصر بعد استبداله (تُزال شارة «توضيحي» والملاحظة تلقائياً عندما تصبح كل العناصر حقيقية).
4. لإضافة صورة جديدة: أضف ملفي `thumb-XX.webp` و`full-XX.webp` في `assets/gallery/` وعنصراً جديداً في `data/gallery.json`، ثم أضف الصورة المصغّرة إلى `APP_SHELL` في `sw.js` وارفع `CACHE_NAME` (مثلاً من `v12` إلى `v13`).
5. لا تنشر صور «قبل/بعد» أو صور الفريق أو الطبيبة إلا بعد الحصول على موافقة خطية، وتأكد من عدم ظهور بيانات مرضى في الصور.

### تحديثات العيادة من فيسبوك (`#clinic_updates` / `updates.html`)
- **أين تظهر:** بطاقة بارزة في الصفحة الرئيسية بعد شريط الإحصائيات وقبل «تصفّح حسب الموضوع»، وصفحة مستقلة `updates.html`، وعنصر «التحديثات» في شريط التنقل السفلي (مع شارة عدّادية عند وجود منشورات غير مقروءة) وفي قائمة «المزيد».
- **المحتوى:** حتى 6 منشورات من صفحة العيادة على فيسبوك، لكل منشور: صورة مصغّرة إن وُجدت، مقتطف من أول 120 حرفاً، تاريخ نسبي عربي/إنجليزي (منذ دقيقة/دقيقتين/3 دقائق/ساعة/يومين…)، زر «اقرأ المزيد على فيسبوك» يفتح المنشور الأصلي في تبويب جديد، وزر مشاركة (Web Share API مع نسخ الرابط كبديل)، ورابط «عرض الكل على فيسبوك».
- **الحالات:** هيكل تحميل (Skeleton) أثناء الجلب، حالة فارغة «لا توجد تحديثات حالياً» مع زر «متابعة الصفحة على فيسبوك»، وعند انقطاع الاتصال تُعرض آخر نسخة محفوظة مع شارة «دون اتصال — يتم عرض آخر نسخة محفوظة» وسطر «آخر تحديث منذ …».
- **شارة «جديد»:** تُحفظ معرّفات آخر ظهور في `clinic_fb_last_seen`؛ عند أول زيارة يُسجَّل خط أساس بلا شارات، وبعدها تحصل المنشورات الجديدة على شارة «جديد» (حمراء في السمتين الأزرق والوردي، ذهبية في السمة الزمردية). تظهر شارة عدّادية على عنصر «التحديثات» في شريط التنقل في الصفحات الأخرى حتى يفتح المستخدم الرئيسية أو صفحة التحديثات.
- **المصادر بالترتيب:** `/api/facebook-feed` على نفس الأصل ← عامل التحديثات `https://facebook-feed-worker.taghreed-dental-clinic.workers.dev/api/facebook-feed` ← الجسر اليدوي `data/facebook.json` ← النسخة المحلية `clinic_fb_cache` ← الحالة الفارغة. يمكن تجاوز رابط العامل عبر `window.CLINIC_FEED_CONFIG = { workerUrl: '…' }` قبل `js/updates.js`.
- **العامل (`worker/facebook-feed-worker.js`):** وسيط **قراءة فقط** بلا أي مفاتيح إلزامية: إن وُجد `FB_PAGE_TOKEN` في **Cloudflare Secrets** (اختياري، غير موجود في المستودع) يستدعي `GET https://graph.facebook.com/v19.0/61590198012967/posts?fields=id,message,created_time,permalink_url,full_picture&limit=6`؛ وإلا (أو عند فشل Graph) يجلب تلقائياً صفحة Page Plugin العامة على فيسبوك (`https://www.facebook.com/plugins/page.php?...&tabs=timeline`) ويستخرج آخر 5 منشورات عامة من JSON المضمَّن (`timelinePosts`) دون تسجيل دخول أو توكن. يخزّن النتيجة 15 دقيقة (Cache API + ذاكرة + KV اختياري `FEED_CACHE`)، ويعيد `{ updated_at, items: [{ id, message, created_time, permalink_url, image_url }] }`، وعند فشل المصدرين يعيد آخر نسخة مخزّنة أو `200 { items: [] }`. CORS مسموح فقط لنطاق التطبيق (وللتنمية المحلية)، والطريقة المسموحة `GET`/`OPTIONS` فقط، والمسار `/api/facebook-feed` فقط.
- **الوضع الحالي:** لم يُنشر العامل بعد (يلزم `npx wrangler login` ثم `npx wrangler deploy` من `worker/` بحساب Cloudflare — لا يلزم توكن فيسبوك)، لذلك يعمل القسم حالياً عبر الجسر اليدوي `data/facebook.json` وهو حالياً `items: []` (تظهر الحالة الفارغة مع زر متابعة الصفحة). ما إن يُنشر العامل حتى يتحول التطبيق إليه تلقائياً دون أي تعديل في الواجهة.
- **خطوات النشر الكاملة (`wrangler login`، `wrangler deploy`، التوكن الاختياري `wrangler secret put FB_PAGE_TOKEN`، التحقق والاستكشاف):** انظر [`worker/README.md`](worker/README.md). **ضوابط الأمان:** انظر [`SECURITY_CONTROL.md`](SECURITY_CONTROL.md).
- **الجسر اليدوي `data/facebook.json`:** `{ "manual": true, "updated_at": "ISO", "items": [{ "id", "message", "created_time", "permalink_url", "image_url"? }] }` — حتى 6 عناصر؛ حدّثه وارفعه إلى `main` عند تعذّر العامل مؤقتاً. لا تضع أي توكن أو بيانات مرضى فيه.
- **السمات واللغة:** كل الألوان من متغيرات السمات الثلاث (`css/updates.css`)، والنصوص كلها من مفاتيح `updates.*` في `data/i18n/ar.json` و`en.json` وتتحدث فوراً عند تبديل اللغة عبر `languageChanged`.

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
`clinic_theme`، `clinic_lang`، `clinic_favorites`، `clinic_mycare`، `clinic_checklist`، `clinic_font_size`، `clinic_app_opens`، `clinic_last_seen_version`، `clinic_reminders`، `clinic_fb_last_seen` (آخر ظهور لمنشورات فيسبوك)، `clinic_fb_cache` (آخر نسخة من التحديثات للعمل دون اتصال) (+ `clinic_offline_ready` و`clinic_app_rating`). لا كوكيز ولا بيانات مستخدمين تُرسل لأي خادم؛ طلب التحديثات عند تفعيل العامل يمر عبر عامل Cloudflare الذي يقرأ المنشورات العامة للصفحة فقط.

## ملاحظات مهمة حول المحتوى
- **عدد المواضيع:** مصادر العيادة تحتوي على **58** موضوعاً (وليس 59)، وقد رُبطت جميعها بالشرائح وملفات PDF دون استثناء.
- **الأسعار:** لم تُزوّدنا العيادة بقائمة أسعار فعلية؛ لذلك تُعرض الخدمات مع «يُحدّد بعد الفحص» ولا تُختلق أرقام. لإضافة نطاق سعري تقريبي، عدّل حقل `price` في `data/services.json`.
- **معرض قبل/بعد:** لم ننشر أي صورة حالات دون موافقة خطية من المرضى؛ المصفوفة `cases` في `data/before-after.json` جاهزة لإضافة صور معتمدة توضع في `assets/before-after/`.
- **صورة الطبيبة:** استُخدم رمز سن احترافي في صفحة «عن الطبيبة» إلى حين توفير صورة رسمية معتمدة.
- **نماذج التواصل:** نموذج «رأيك يهمنا» يُرسل عبر واتساب فقط، وخيار Google Forms معطّل (الثابت `GOOGLE_FORM_URL` فارغ)؛ لا ترسل النماذج بيانات لأي خادم غير واتساب/فيسبوك المصرّح بهما (وفق سياسة الأمان في `SECURITY_CONTROL.md`).
- **Cloudflare Web Analytics:** مقطع الاختيار مُعلّق في `<head>` لكل صفحة؛ أضف `data-cf-beacon` بالرمز الخاص بك لتفعيله مجاناً دون كوكيز.

## الأداء والعمل دون اتصال
- مجموع ملفات JS غير المضغوطة ≈ 157KB (منها `data/topics.js`)، وبعد ضغط Cloudflare (Brotli/gzip) ≈ **45KB** فقط — أقل من حد 80KB.
- جميع الصفحات وملفات JSON (بما فيها القواميس و`data/gallery.json` و`data/facebook.json` و`css/updates.css` و`js/updates.js` و`js/theme-init.js` و`updates.html`) والخط والسمات وصور المعرض المصغّرة الثماني والشعارات والأيقونات الجديدة مُخزّنة مسبقاً في `sw.js` (`taghrid-dental-v12` — 70 عنصراً)، وزر «تحميل المادة كاملة» يحفظ الشرائح وملفات PDF والصور الكاملة للمعرض (≈100 ميجابايت) للعمل الكامل دون إنترنت. الصور الكاملة للمعرض لا تُحمَّل إلا عند فتح العارض (أو عند طلب التحميل الكامل) وتُخزَّن بـ cache-first.
- **تخزين تحديثات فيسبوك:** `/api/facebook-feed` (نفس الأصل) شبكة أولاً مع حفظ آخر استجابة صحيحة في `taghrid-feed-v1` (وتبدأ الصفحة بـ `/api/facebook-feed` للتوجيه عبر Service Worker)، ثم الرجوع إلى آخر نسخة ثم `data/facebook.json` ثم قائمة فارغة. صور منشورات فيسبوك المصغّرة تُخزَّن في `taghrid-fb-img-v1` بـ cache-first بحد أقصى 20 صورة (FIFO). طلب التحديثات غير حاجب لرسم الصفحة الرئيسية (الهيكل يظهر فوراً ثم يُملأ المحتوى).
- عند تعديل ملفات CSS/JS، ارفع `CACHE_NAME` في `sw.js` و`js/app.js` إلى إصدار أعلى لتحديث ذاكرة التخزين لدى المستخدمين.

## الأمان وتقوية الإنتاج
- **`_headers` (Cloudflare):** يضيف لكل الاستجابات `X-Content-Type-Options: nosniff` و`X-Frame-Options: DENY` و`Referrer-Policy: strict-origin-when-cross-origin` و`Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()` (بدون `share=()` حتى تعمل مشاركة التطبيق) و`Strict-Transport-Security` و`Content-Security-Policy` صارمة (`script-src 'self'`، `style-src 'self' 'unsafe-inline'` للأنماط فقط، `object-src 'none'`، `frame-ancestors 'none'`، `base-uri 'self'`، `form-action 'self' https://wa.me https://www.facebook.com`). كما يضبط كاش `/assets/*` سنة كاملة (`immutable`) و`/sw.js` بـ `no-cache`.
- **امتدادات CSP الضرورية لتحديثات العيادة:** `img-src` يسمح بنطاقات صور فيسبوك (`https://*.fbcdn.net https://*.fbsbx.com https://*.facebook.com`) و`connect-src` يسمح بنطاق عامل التحديثات (`https://facebook-feed-worker.taghreed-dental-clinic.workers.dev`) وبالنطاقات الثلاثة نفسها لصور فيسبوك (لأن `sw.js` نفسه يخضع لـ CSP عند جلبه الصور المصغّرة وتخزينها)؛ بقية المصادر تبقى `'self'` فقط.
- **سكربتات خارجية فقط:** نُقلت سكربتات تهيئة السمة واللغة من جميع الصفحات (17 صفحة) إلى `js/theme-init.js` المحمّل حاجباً في `<head>` قبل أول رسم (يمنع وميض السمة، ويحافظ على `from-splash` و`lang`/`dir`)، واستُبدل `onclick` في شاشة الخطأ بمستمع حدث. لا توجد سكربتات داخلية ولا معالجات أحداث مضمّنة.
- **Service Worker v12 (الحالي):** يرفع إصدار الكاش إلى `taghrid-dental-v12` (ويُحذف `v11` وكل كاش قديم تلقائياً في `activate`)، ويجلب عناصر `APP_SHELL` (70 عنصراً) بطلبات `cache: 'reload'` لتجاوز ذاكرة المتصفح الوسيطة (لأن `/assets/*` تُخدَم بـ `immutable`) فتصل صور المعرض الجديدة والملفات المحدّثة فوراً إلى الزوار العائدين، مع الإبقاء على سياسة HTML شبكة-أولاً والأصول ذاكرة-أولاً، ولا يخزّن أي بيانات شخصية.
- **Service Worker v11:** أضاف `js/theme-init.js` إلى `APP_SHELL` (70 عنصراً) ورفع الكاش إلى `taghrid-dental-v11`.
- **المستودع:** `.github/CODEOWNERS` و`.github/SECURITY.md` و`.gitignore` الموسّع (يمنع الأسرار وملفات الاعتماد والمفاتيح).
- **التحكم بحاسوب واحد والخطوات اليدوية:** راجع [`SECURITY_CONTROL.md`](SECURITY_CONTROL.md) لطبقات الحماية الست، أوامر Git المحلية (SSH فقط + تعطيل credential helper)، ومفتاح SSH، وحماية فرع `main` على GitHub، وإلغاء الرموز القديمة، وتوكن Cloudflare المقيّد + 2FA، وصلاحيات NTFS.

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

### نشر عامل تحديثات فيسبوك (منفصل عن نشر التطبيق)
> يتم من حاسوب العيادة فقط، وداخل مجلد `worker/` (لا يوجد `wrangler.toml` في جذر المستودع). **لا يلزم توكن فيسبوك:** يكفي تسجيل الدخول إلى Cloudflare والنشر ليعمل الجلب التلقائي للمنشورات العامة:
```powershell
cd worker
npx wrangler login
npx wrangler deploy
# اختياري فقط لتفعيل Graph API كمصدر أساسي:
# npx wrangler secret put FB_PAGE_TOKEN
```
الدليل الكامل (النشر بدون توكن، التوكن الاختياري والصلاحيات، KV الاختياري، التحقق، استكشاف الأخطاء، الجسر اليدوي) في [`worker/README.md`](worker/README.md).

## التثبيت والخصوصية
- **الهاتف / الحاسوب:** افتح الرابط في Chrome أو Safari ← «إضافة إلى الشاشة الرئيسية» / «Install App»؛ يبدأ التطبيق بالشاشة الافتتاحية ثم الرئيسية.
- **الخصوصية:** لا خادم، لا قاعدة بيانات، لا تسجيل دخول، لا كوكيز، ولا تتبّع شخصي؛ كل ما يحفظه التطبيق يبقى في `localStorage` على جهاز المستخدم ويمكن حذفه من صفحة «سياسة الخصوصية».

---
*هذه المعلومات مقدمة من عيادة الدكتورة تغريد سعد أبو حطب للأغراض التوعوية والتثقيفية ولا تغني عن استشارة طبيب الأسنان المختص.*

---

## English Overview

**Dr. Taghreed Saad Abu Hatab Dental Clinic — Educational PWA v2.0.0**
Oral Medicine, Oral Surgery & Orthodontics Specialist · Next to Al-Sabaa Mosque - Deibi Village - Rashid · `01018450815` · Saturday–Thursday 2 PM–8 PM (Friday closed).

- **19 sections:** Home, Dental Emergency, Educational Library (58 topics / 682 slides / 57 PDFs), Booking via WhatsApp, My Care Card, Visit Checklist, FAQ, Before & After, Daily Tips, Services, Feedback, About the Doctor, What's New, Privacy Policy, Rate the App, Share, Care Reminders, optional privacy-friendly analytics, and **Clinic Updates (Facebook)**.
- **Clinic Updates (`#clinic_updates` / `updates.html`):** latest 6 Facebook Page posts rendered as a prominent home card plus a standalone page and a bottom-nav item with an unread counter badge. Each card shows an optional thumbnail, a 120-character excerpt, AR/EN relative dates, a “Read more on Facebook” link (`rel="noopener noreferrer"`), and a Web Share/clipboard share button. Unseen posts get a “New / جديد” badge using the `clinic_fb_last_seen` baseline; offline views show the last cached copy with a “last updated … ago” label. Data comes from a read-only Cloudflare Worker (`worker/facebook-feed-worker.js`, `/api/facebook-feed`, 15-minute cache, CORS restricted to the app origin) that works with no keys at all: it fetches the public Facebook Page Plugin timeline (latest 5 public posts) server-side and automatically switches to the Graph API (`limit=6`) when the optional `FB_PAGE_TOKEN` Cloudflare Secret is set; it then falls back to the static manual bridge `data/facebook.json`. The Worker is not deployed yet (only a Cloudflare login is required: `npx wrangler login` then `npx wrangler deploy` in `worker/`), so the manual bridge is currently active; see [`worker/README.md`](worker/README.md) and [`SECURITY_CONTROL.md`](SECURITY_CONTROL.md).
- **Bilingual AR/EN:** instant switch via `clinic_lang` with no page reload, RTL/LTR layout, preloaded dictionaries, localized UI and content, Arabic originals retained with an `AR` fallback badge when a translation is missing. Phone numbers, URLs and figures stay untranslated.
- **Three exact themes:** `blue` (default), `rose_sand_olive`, `emerald_ivory_gold`, stored in `clinic_theme`; legacy aliases migrate automatically.
- **Home photo gallery (`#gallery`):** responsive 2/3/4-column grid, category filters (`all`, `clinic`, `before_after`, `team`, `equipment`), empty state, and an accessible RTL/LTR lightbox (keyboard, swipe, focus trap, `var(--accent)` close button). Thumbnails are precached; full images load only when the lightbox opens. Images are eight illustrative images (dental examination and treatment, orthodontics, children's dental care, treatment plan, dental chair and unit, tooth anatomy, tooth layers and pulp, portable dental X-ray device) and are still clearly marked as illustrative placeholders in `data/gallery.json` — see the Arabic section above for replacement steps.
- **Brand & app icon:** official logo is the 3D white tooth with blue/red orbits (`assets/branding/source-logo.png`), generated into all PWA/iOS/Android/desktop icons (`assets/icons/icon-1024/512/192.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png`, `favicon.ico` + PNG favicons) and transparent header/splash logos (`logo-header.png/.webp`, `logo-splash.png/.webp`). Manifest `theme_color` is `#0A2E5C` and `background_color` is `#FFFFFF`. The apple+tooth classic logo is kept as an alternate in `assets/branding/logo-classic.png`; see [`assets/branding/README.md`](assets/branding/README.md). The older `brand/` SVG kit remains as a legacy reference.
- **Offline & privacy:** installable service worker (`taghrid-dental-v12`, 70 precached shell entries including the external `js/theme-init.js`, plus `taghrid-feed-v1` and `taghrid-fb-img-v1` runtime caches for updates and up to 20 Facebook thumbnails), local-only `localStorage`, no cookies, no tracking, no backend of our own (the optional read-only Facebook feed Worker holds no user data).
- **Production security hardening:** `_headers` delivers CSP (`script-src 'self'`, `style-src 'self' 'unsafe-inline'` for styles only, extended `img-src` for Facebook CDN thumbnails and `connect-src` for the feed Worker and Facebook CDN hosts (so the service worker can fetch/cache thumbnails under its own CSP), `frame-ancestors 'none'`, `object-src 'none'`, `form-action` limited to self/WhatsApp/Facebook), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (without `share=()` so app sharing keeps working) and HSTS; `/assets/*` is immutable-cached and `/sw.js` is `no-cache`. All inline theme/language bootstrap scripts were externalized into `js/theme-init.js` and no inline event handlers remain. Repository controls live in `.gitignore`, `.github/CODEOWNERS`, `.github/SECURITY.md` and `SECURITY_CONTROL.md` (single-PC SSH-only control, branch protection, token revocation, scoped Cloudflare token + 2FA, NTFS lock).
- **Hosting:** free Cloudflare Pages Direct Upload (root as output directory, no build command).

*Educational content from the clinic; not a substitute for consulting a qualified dentist.*
