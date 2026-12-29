# Single-PC Control & Security — ضوابط الأمان وتقوية الإنتاج

هذا الملف يوثّق طبقات الحماية المطبّقة على مشروع «عيادة د. تغريد سعد أبو حطب» (PWA ثنائية اللغة، بدون تسجيل دخول) في مهمّتي **تحديثات العيادة / Clinic Updates** و**تقوية أمان الإنتاج / Production Security Hardening**، مع الخطوات اليدوية المطلوبة من المطوّرة على GitHub وCloudflare وWindows.

## الأدوار
- **المطوّرة (هذا الحاسب فقط):** تعديل الكود، الدفع إلى `main`، النشر على Cloudflare.
- **الزوار:** تصفح عام، مشاركة، تبديل السمات واللغة، العمل دون اتصال. لا تسجيل دخول ولا واجهة إدارة.

> الزوار لا يرون أي واجهة إدارة؛ التطبيق عام للقراءة فقط، وكل ما يحفظه يبقى محلياً في `localStorage` على جهازهم.

## طبقات الحماية
1. SSH key خاص بهذا الحاسب فقط + passphrase.
2. إلغاء كل Personal Access Tokens.
3. حماية فرع `main` (PR + review + منع force push/deletion).
4. Cloudflare API Token مقتصر على مشروع واحد + 2FA.
5. رؤوس أمان في `_headers` + CSP.
6. NTFS lock لمجلد المشروع.

---

## 1) رؤوس الأمان HTTP — `_headers`

الملف `_headers` في جذر المستودع يُقرأ تلقائياً عند نشر Cloudflare، ويضيف:

- `X-Content-Type-Options: nosniff` (منع تخمين نوع المحتوى).
- `X-Frame-Options: DENY` + `frame-ancestors 'none'` (منع تحميل الموقع داخل iframe أو window).
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()` — **بدون** `share=()` حتى لا يتأثر زر مشاركة التطبيق (Web Share / نسخ الرابط).
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
- `Content-Security-Policy`:
  - `default-src 'self'; script-src 'self'` — لا سكربتات داخلية ولا نطاقات خارجية. لذلك نُقلت سكربتات تهيئة السمة/اللغة الداخلية في جميع الصفحات السبع عشرة إلى الملف الخارجي `js/theme-init.js` (يُحمَّل بشكل حاجب داخل `<head>` قبل أول رسم)، واستُبدل `onclick="location.reload()"` في شاشة الخطأ بمستمع حدث `addEventListener` في `js/app.js`.
  - `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com` — `unsafe-inline` للأنماط فقط (سمات `style` التي يولّدها JS)، والخطوط الفعلية محلية `assets/fonts/cairo-*.woff2` عبر `font-src 'self' https://fonts.gstatic.com data:`.
  - `img-src 'self' data: blob: https://*.fbcdn.net https://*.fbsbx.com https://*.facebook.com` — امتداد ضروري لصور منشورات فيسبوك المصغّرة في قسم «تحديثات العيادة» (المصادر الأصلية كانت `'self' data: blob:` فقط).
  - `connect-src 'self' https://facebook-feed-worker.taghreed-dental-clinic.workers.dev https://*.fbcdn.net https://*.fbsbx.com https://*.facebook.com` — امتداد ضروري لطلب العامل المستقل لتحديثات فيسبوك، ولجلب Service Worker لصور فيسبوك المصغّرة وتخزينها دون اتصال (توجيه `sw.js` نفسه يخضع لـ CSP، لذا يجب السماح لنطاقات فيسبوك في `connect-src` أيضاً)؛ الجلب من نفس الأصل `/api/facebook-feed` يبقى ضمن `'self'`.
  - `media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me https://www.facebook.com`.
- `/assets/*`: `Cache-Control: public, max-age=31536000, immutable`.
- `/sw.js`: `Cache-Control: no-cache` حتى تلتقط المتصفحات التحديثات فوراً.
- مقطع Cloudflare Web Analytics الاختياري في الصفحات بقي **معلّقاً** (تعليق HTML) ولا يُحمَّل أي سكربت خارجي.

> **تنبيه:** إذا أُضيف لاحقاً سكربت خارجي أو خط/صورة من نطاق جديد فيجب إضافته إلى التوجيه المناسب في CSP داخل `_headers` وإلا سيمنعه المتصفح.

## 2) تقوية Service Worker — `sw.js`

- `CACHE_NAME = 'taghrid-dental-v12'` (رُفع من `v11` بعد استبدال صور المعرض التوضيحية) ومُحدَّث أيضاً في `js/app.js` (`CACHE_NAME` وزر «تحميل المادة كاملة»).
- `APP_SHELL` يحتفظ بجميع الملفات المخزّنة سابقاً (69 عنصراً) ويضيف `js/theme-init.js` ⇒ **70 عنصراً**، دون حذف أي ملف من precache.
- في `install`: تُجلب عناصر `APP_SHELL` بطلبات تحمل `cache: 'reload'` لتجاوز الكاش الوسيط للمتصفح (استجابات `/assets/*` تحمل `immutable`) وضمان وصول الصور والملفات المحدّثة إلى الزوار العائدين، ثم `self.skipWaiting()`.
- عند `activate`: تُحذف كل الكاشات القديمة ما عدا `taghrid-dental-v12` و`taghrid-feed-v1` و`taghrid-fb-img-v1`، ثم `self.clients.claim()`.
- **HTML:** الشبكة أولاً ثم النسخة المخزّنة. **الأصول الثابتة:** الذاكرة أولاً (Cache-first) ثم الشبكة. **`/api/facebook-feed`:** الشبكة أولاً مع التحقق من صيغة JSON (`items` مصفوفة) ثم آخر نسخة ثم الجسر اليدوي ثم استجابة فارغة. **صور فيسبوك المصغّرة:** الذاكرة أولاً بحد أقصى 20 صورة (FIFO).
- **لا بيانات شخصية في الكاش:** المخزَّن هو ملفات التطبيق العامة + آخر استجابة عامة لمنشورات الصفحة + صور منشورات عامة فقط. لا تُخزَّن نماذج الحجز/الرأي/التقييم/بطاقة المريض ولا أي `localStorage` داخل كاش Service Worker (تلك تبقى في `localStorage` على جهاز الزائر فقط).
- الطلبات غير `GET` لا تُعترض، وطلبات النطاقات الخارجية (واتساب/فيسبوك/الخرائط) تمر مباشرة.

## 3) ملفات المستودع

- `.gitignore`: يشمل `node_modules/` و`.DS_Store` و`*.log` و`.env` و`.vscode/` و`.wrangler/` بالإضافة إلى `*.pem` و`*.key` و`.dev.vars` و`worker/.dev.vars` و`worker/.wrangler/` و`Thumbs.db` و`*.tmp` و`*.bak` و`.idea/`.
- `.github/CODEOWNERS`: المالك `@tagsaad010122-ctrl` لكل الملفات (`* @tagsaad010122-ctrl`).
- `.github/SECURITY.md`: سياسة الإبلاغ عن الثغرات ونطاقها (عدم رفع Tokens أو مفاتيح SSH، وقصر الدفع إلى `main` على الحاسب المصرح به).
- `SECURITY_CONTROL.md`: هذا الملف.

## 4) فحوص كود التطبيق

- **لا Tokens / مفاتيح / أسرار في المستودع:** فحص شامل لجميع ملفات HTML/JS/CSS/JSON/MD/TOML — لا توجد مفاتيح فيسبوك (`EAA…`)، ولا مفاتيح Google، ولا رموز GitHub، ولا مفاتيح خاصة. المقطع الوحيد `YOUR_TOKEN` موجود داخل تعليق HTML اختياري لتحليلات Cloudflare ولا يُنفَّذ. عامل التحديثات لا يحتاج أي مفتاح: يجلب المنشورات العامة عبر Page Plugin العام، والتوكن الاختياري الوحيد في المشروع هو `FB_PAGE_TOKEN` ويُقرأ من `env.FB_PAGE_TOKEN` في Cloudflare Secrets فقط إن أُضيف.
- **السجلات:** لا يوجد `console.log` في كود التطبيق. يوجد `console.error(err)` واحد في شاشة الخطأ العامة (`js/app.js`) و`console.warn` في العامل برسالة عامة (`graph_*` و`plugin_*` دون التوكن). سكربت البناء `assets/branding/generate-assets.js` غير محمّل في الموقع.
- **الروابط الخارجية:** كل روابط `target="_blank"` في HTML وسكربتات التوليد (`js/app.js` و`js/updates.js` و`js/feedback.js`) تحمل `rel="noopener noreferrer"`، و`window.open` يستخدم `'noopener,noreferrer'`.
- **النماذج:** لا تحتوي أي `<form>` على `action` خارجي ولا ترسل بيانات عبر `fetch`/XHR.
  - نموذج الحجز (`bookingForm`): يفتح واتساب برسالة جاهزة فقط (`window.open` إلى `wa.me`).
  - نموذج «رأيك يهمنا» (`feedbackForm`): الإرسال عبر واتساب فقط. خيار «Google Forms» معطّل لأن الثابت `GOOGLE_FORM_URL` فارغ؛ عند اختياره يظهر إشعار التعطيل ويُفتح واتساب.
  - نموذج التقييم (`ratingForm`): يُحفظ محلياً في `localStorage` مع خيار إرسال عبر واتساب.
  - نموذج بطاقة المريض (`myCareForm`): يُحفظ محلياً فقط.
  - لا تُرسل أي بيانات إلى أي خادم غير واتساب/فيسبوك المصرّح بهما.
- **CSP:** لا سكربتات داخلية في أي صفحة (`<script>` بدون `src`) ولا معالجات أحداث مضمّنة (`onclick`/`onerror`…) في HTML أو السلاسل المولّدة، ولا كتل `<style>`.

## 5) فرض القيود على الحاسب المحلي (نُفِّذ على هذا الحاسب)

نُفِّذت الأوامر التالية على حاسوب العيادة فقط (`C:\Users\M&GH\Documents\Default Project`):

```bat
cd /d "C:\Users\M&GH\Documents\Default Project"
git remote set-url origin git@github.com:tagsaad010122-ctrl/taghreed-dental-clinic.git
git config --local credential.helper ""
git remote -v
```

- أصبح `origin` عبر SSH فقط: `git@github.com:tagsaad010122-ctrl/taghreed-dental-clinic.git` (لا عنوان HTTPS ولا تخزين بيانات دخول في المستودع المحلي).
- `credential.helper` المحلي فارغ ⇒ Git لا يستخدم مدير بيانات الاعتماد في هذا المستودع؛ الدفع يتطلب مفتاح SSH الموجود على هذا الحاسب فقط.
- وُلِّد مفتاح SSH جديد (ed25519) خاص بهذا الحاسب في `%USERPROFILE%\.ssh\id_ed25519`، ويُضاف المفتاح **العام** فقط (`.pub`) إلى GitHub ← Settings → SSH and GPG keys. **لا يُنسخ المفتاح الخاص لأي جهاز آخر ولا يُرفع للمستودع.**
- ملاحظة: الدفع النهائي لمهمّتي التحديثات والأمان تم قبل تحويل `origin` إلى SSH (باستخدام mediator الدفع المؤقت `direct-push.ps1`)، وبعد إضافة المفتاح العام إلى GitHub تصبح الدفعات التالية عبر SSH مباشرة.

### تفعيل passphrase للمفتاح (مستحسن)
```powershell
ssh-keygen -p -f "$env:USERPROFILE\.ssh\id_ed25519"
# اختر passphrase قوية، ثم أضف المفتاح إلى ssh-agent إن رغبت:
Start-Service ssh-agent
ssh-add "$env:USERPROFILE\.ssh\id_ed25519"
```

---

## 6) الخطوات اليدوية المطلوبة (لا يمكن تنفيذها من الكود)

### GitHub
1. **حماية فرع `main`:** Settings → Branches → Add branch protection rule → `main`:
   - Require a pull request before merging + Require approvals.
   - Require review from Code Owners (بعد وجود `.github/CODEOWNERS`).
   - Do not allow bypassing the above settings.
   - Restrict pushes that create matching branches / Restrict who can push (`tagsaad010122-ctrl` فقط).
   - Do not allow force pushes + Do not allow deletions.
2. **الجلسات:** Settings → Sessions → Sign out of all other sessions.
3. **الرموز:** Settings → Developer settings → Personal access tokens → revoke كل الرموز القديمة/غير المستخدمة (بعد إضافة مفتاح SSH والعمل عبره).
4. **مفتاح SSH العام:** أضف محتوى `id_ed25519.pub` (المطبوع في تقرير التنفيذ) إلى Settings → SSH and GPG keys، ثم اختبر: `ssh -T git@github.com`.
5. **2FA** لحساب GitHub إن لم تكن مفعّلة.

### Cloudflare
1. My Profile → API Tokens → revoke كل الرموز القديمة/غير المستخدمة.
2. أنشئ Token جديد بصلاحية **Edit** (Editor) مقصوراً على مشروع `taghreed-dental-clinic-app` فقط (أو نطاق العامل المطلوب)، ولا تستخدم Global API Key.
3. My Profile → Authentication → فعّل 2FA.
4. عند نشر العامل: `cd worker` ثم `npx wrangler login` (عبر المتصفح) ثم `npx wrangler deploy` — لا يلزم توكن فيسبوك؛ وإن أردت Graph API لاحقاً: `npx wrangler secret put FB_PAGE_TOKEN`. راجع `worker/README.md`.
5. بعد أول نشر للموقع: افتح DevTools → Network وتأكد من ظهور رؤوس `Content-Security-Policy` و`X-Frame-Options` و`X-Content-Type-Options` و`Referrer-Policy` و`Permissions-Policy` و`Strict-Transport-Security` و`Cache-Control` لـ `/sw.js` و`/assets/*`.

### Windows (NTFS)
لتقييد الوصول إلى مجلد المشروع لحساب `M&GH` فقط (شغّل PowerShell كمسؤول على هذا الحاسب فقط):
```powershell
$p = "C:\Users\M&GH\Documents\Default Project"
icacls "$p" /inheritance:r
icacls "$p" /grant:r "M&GH:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "Administrators:(OI)(CI)F"
icacls "$p"
```
> `SYSTEM` و`Administrators` ضروريان لاستقرار Windows/النسخ الاحتياطي؛ لا تمنح `Users` أو `Everyone` أي صلاحية. راجع النتيجة قبل إغلاق الجلسة.

---

## 7) سرية توكن صفحة فيسبوك (FB_PAGE_TOKEN)

- التوكن (اختياري) يُقرأ **فقط** من `env.FB_PAGE_TOKEN` (Cloudflare Secrets). لا يوجد أي توكن مكتوب في المستودع (كود العامل، `wrangler.toml`، الواجهة، الاختبارات، الوثائق).
- `worker/wrangler.toml` يحتوي فقط على `FB_PAGE_ID = "61590198012967"` وهو معرّف عام للصفحة وليس سراً.
- التوكن لا يُعاد في أي استجابة ولا يُسجَّل في `console.warn/log`؛ رسائل فشل Graph/Page Plugin عامة (`graph_http_<code>`, `graph_network_error`, `graph_invalid_json`, `graph_invalid_payload`, `plugin_http_<code>`, `plugin_network_error`, `plugin_invalid_payload`) لا تتضمن التوكن ولا رابط Graph الكامل.
- التوكن لا يُرسل إلى المتصفح إطلاقاً؛ المتصفح يتصل بالعامل فقط، والعامل هو من يضيف `access_token` في نداء الخادم إلى `graph.facebook.com` عند وجوده.
- `.gitignore` يستثني `.env` و`.dev.vars` و`worker/.dev.vars` و`worker/.wrangler/` و`*.pem` و`*.key`؛ لا تُنشئ ملفات أسرار داخل المستودع.
- عند الحاجة لتدوير التوكن: `npx wrangler secret put FB_PAGE_TOKEN`، ولإزالته: `npx wrangler secret delete FB_PAGE_TOKEN` (انظر `worker/README.md`).
- **لا يوجد توكن حالياً** وغير مطلوب: العامل مصمَّم ليعمل تلقائياً عبر Page Plugin العام دون أي مفاتيح؛ لذلك العامل غير منشور بعد (يلزم تسجيل دخول Cloudflare ونشره فقط) والتطبيق يعمل حالياً عبر الجسر اليدوي العام `data/facebook.json`.

## 8) العامل (Cloudflare Worker) — قراءة فقط ومحدودية الوصول

- **الطريقة:** `GET` و`OPTIONS` (preflight) فقط؛ أي طريقة أخرى تعيد `405 method_not_allowed`.
- **المسار:** `/api/facebook-feed` فقط (مع `/` النهائي)؛ أي مسار آخر يعيد `404 not_found`.
- **قراءة فقط من Graph API (اختياري عند وجود التوكن):** `GET /v19.0/{FB_PAGE_ID}/posts` بالحقول `id,message,created_time,permalink_url,full_picture` و`limit=6` فقط. الصلاحيات الموصى بها: `pages_read_engagement` و`pages_read_user_content` (و`pages_show_list` لإنشاء التوكن فقط).
- **المصدر الاحتياطي بدون توكن (Page Plugin العام):** `GET https://www.facebook.com/plugins/page.php?href=https://www.facebook.com/profile.php?id=61590198012967&tabs=timeline&...` من جهة الخادم فقط، ثم استخراج مصفوفة `timelinePosts` بمطابقة أقواس آمنة و`JSON.parse` دون `eval`، وتطبيع كل منشور بنفس المخطط (حد أقصى 5 منشورات، `permalink_url` = رابط الصفحة، و`image_url` فقط إن كان `http`/`https`).
- **CORS صارم:** `Access-Control-Allow-Origin` يُضاف فقط إذا كان `Origin` ضمن قائمة سماح صريحة (نطاق التطبيق الرسمي + `http://localhost` / `http://127.0.0.1` للتطوير المحلي)، مع `Vary: Origin`.
- **تنقية المدخلات:** كل منشور يُطبَّع (`normalizePost` / `normalizePluginPost`) والحقول النصية تُحوَّل إلى نصوص، والروابط تُفحص عبر `new URL` وتُقبل فقط إذا كان المخطط `http:` أو `https:`، والأوقات غير المنطقية تُستبعد. الحد الأقصى 6 عناصر مع Graph و5 مع Page Plugin.
- **العمل عند الفشل:** فشل المصدرين (Graph إن وُجد، ثم Page Plugin) لا يُسرّب تفاصيل؛ يعيد العامل آخر نسخة مخزّنة (`STALE`) أو `200 { items: [] }` (`EMPTY`) بدلاً من 5xx.
- **لا قاعدة بيانات ولا حساب مستخدم:** العامل لا يستقبل أي بيانات من المستخدم ولا يخزّنها؛ يخزّن فقط آخر استجابة عامة لمدة 15 دقيقة.

## 9) الواجهة (js/updates.js / css/updates.css)

- **لا توكن ولا مفاتيح:** الواجهة تتصل بـ `/api/facebook-feed` ثم بنطاق العامل المستقل ثم `data/facebook.json` ثم `localStorage`.
- **منع XSS:** كل نص قادم من المصدر (الرسالة، الوقت، الروابط، المعرّفات) يُهرَّب عبر `esc()`، والصورة تُعرض كعنصر `<img>` بمصدر مُتحقَّق منه (http/https فقط، أو مسار محلي يبدأ بـ `assets/` عند الجسر اليدوي).
- **روابط خارجية آمنة:** كل روابط فيسبوك تفتح بـ `target="_blank" rel="noopener noreferrer"`، والصور بـ `referrerpolicy="no-referrer"` و`loading="lazy"`.
- **شبكة:** طلبات `fetch` تستخدم `credentials: 'omit'` و`cache: 'no-store'` ولا ترسل أي بيانات مستخدم؛ مهلة 4.5 ثانية (3.5 للجسر اليدوي) عبر `AbortController`.
- **لا كوكيز ولا تتبّع:** التخزين محلي فقط (`clinic_fb_cache` و`clinic_fb_last_seen`)، ويمكن مسحه من «سياسة الخصوصية ← مسح كل البيانات المحلية».

## 10) قائمة تحقق أمنية (تُنفَّذ قبل كل نشر)

- [ ] لا نتائج لفحص الأنماط الحساسة (`EAA…` بطول ≥ 40، `AIza…`، `ghp_…`، `github_pat_…`، `sk-…`، `-----BEGIN … PRIVATE KEY-----`، `Bearer …`) في المستودع.
- [ ] `worker/wrangler.toml` لا يحتوي `FB_PAGE_TOKEN` ولا أي سر.
- [ ] لا سكربتات داخلية (`<script>` بدون `src`) ولا معالجات `on*=` في HTML أو السلاسل المولّدة.
- [ ] كل `target="_blank"` يتبعه `rel="noopener noreferrer"`، وكل `window.open` يستخدم `'noopener,noreferrer'`.
- [ ] `_headers` يحتوي CSP مع نطاق العامل و`*.fbcdn.net` و`*.fbsbx.com` و`*.facebook.com`، وبدون `share=()`.
- [ ] `sw.js` و`js/app.js` يحملان نفس إصدار الكاش (`taghrid-dental-v12`)، و`APP_SHELL` يحتوي 70 عنصراً منها `js/theme-init.js`.
- [ ] اختبار العامل (Mock): `MISS`/`HIT`/`STALE`/`EMPTY`، مسار Page Plugin بدون توكن (نجاح/فشل/حقول غير آمنة)، رفض CORS لأصل غير مسموح، `405` لـ POST، `404` لمسار خاطئ، وعدم وجود التوكن في الاستجابة أو السجلات.
- [ ] اختبار واجهة «تحديثات العيادة»: لا HTML خام من المنشور، روابط `javascript:` تُستبدل، صور المصغّرات تعمل تحت CSP.
- [ ] اختبار المتصفح تحت رؤوس `_headers`: لا أخطاء Console/CSP، تبديل السمات الثلاث واللغتين، المعرض والعارض، المشاركة، أزرار واتساب/الهاتف/فيسبوك، العمل دون اتصال، منع iframe، والخطوط العربية.
- [ ] بعد النشر: فحص الترويسات الحقيقية على الموقع الحيّ (`curl -I` أو DevTools → Network).

## 11) الإبلاغ عن حادث

إن اشتبهت في تسريب التوكن: أبطله فوراً من Meta (App Dashboard / Graph API) أو أعد توليده، ثم حدّث السر عبر `npx wrangler secret put FB_PAGE_TOKEN`، وراجع سجلات `npx wrangler tail` (التي لا تحتوي التوكن أصلاً)، وأزل أي ملف/التزام يحتوي سراً من المستودع. لأي ثغرة أخرى تواصل مع مالك المستودع قبل أي نشر علني (وفق `.github/SECURITY.md`).
