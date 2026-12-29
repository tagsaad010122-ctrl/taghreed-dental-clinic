# دليل تشغيل عامل تحديثات فيسبوك (facebook-feed-worker)

هذا العامل (Cloudflare Worker) وسيط **قراءة فقط** بين تطبيق العيادة وصفحة الفيسبوك الرسمية، حتى تظهر أحدث منشورات الصفحة داخل قسم «تحديثات العيادة / Clinic Updates» تلقائياً كل ≤ 15 دقيقة.

> **الوضع الحالي:** العامل غير منشور بعد (يلزم تسجيل دخول Cloudflare فقط: `npx wrangler login` ثم `npx wrangler deploy`). **لا يلزم توكن فيسبوك:** العامل يجلب آخر المنشورات العامة تلقائياً دون أي مفاتيح عبر Page Plugin العام، ويستخدم Graph API تلقائياً إذا أُضيف `FB_PAGE_TOKEN` لاحقاً. التطبيق يعمل الآن عبر **الجسر اليدوي** `data/facebook.json`، وبمجرد نشر العامل يتحول إليه **تلقائياً دون أي تعديل في الواجهة أو أي توكن**.

---

## 1) كيف يعمل النظام؟

```
التطبيق (index.html / updates.html)
   │  1. GET /api/facebook-feed            (نفس الأصل — يُوجَّه لاحقاً إن أردت)
   │  2. GET https://facebook-feed-worker.taghreed-dental-clinic.workers.dev/api/facebook-feed
   │  3. GET data/facebook.json             (الجسر اليدوي)
   │  4. localStorage: clinic_fb_cache       (آخر نسخة محلية — تعمل دون اتصال)
   ▼
facebook-feed-worker (Cloudflare Worker)
   │  1. إن وُجد FB_PAGE_TOKEN: GET https://graph.facebook.com/v19.0/61590198012967/posts
   │      ?fields=id,message,created_time,permalink_url,full_picture&limit=6
   │      &access_token=<FB_PAGE_TOKEN من Cloudflare Secrets>
   │  2. المصدر الاحتياطي (بدون أي توكن): GET https://www.facebook.com/plugins/page.php
   │      ?href=https://www.facebook.com/profile.php?id=61590198012967&tabs=timeline...
   │      ثم استخراج آخر المنشورات من JSON المضمَّن (timelinePosts)
   ▼
استجابة موحّدة: { "updated_at": "ISO", "items": [ { "id", "message", "created_time",
                  "permalink_url", "image_url" } ] }
```

- **التخزين المؤقت في العامل:** 15 دقيقة (900 ثانية) عبر Cache API + ذاكرة العامل، مع دعم اختياري لـ KV عبر الربط `FEED_CACHE`. عند فشل المصدرين يعيد العامل آخر نسخة مخزّنة (`X-Feed-Cache: STALE`)، وإن لم توجد يعيد `200 { items: [] }` (`X-Feed-Cache: EMPTY`).
- **المصدران:** Graph API أولاً عند وجود `FB_PAGE_TOKEN` (حتى 6 منشورات مع رابط كل منشور)، ثم Page Plugin العام تلقائياً عند غياب التوكن أو فشل Graph (حتى 5 منشورات عامة حديثة؛ المنشورات الصورية فقط تُعرض ببطاقة صورة مع عبارة «منشور من صفحة العيادة على فيسبوك» في التطبيق). لا يحتاج Page Plugin أي تسجيل دخول أو صلاحيات أو مفاتيح.
- **CORS:** مسموح فقط لنطاق التطبيق `https://taghreed-dental-clinic-app.taghreed-dental-clinic.workers.dev` (وللتنمية المحلية `http://localhost:*` و`http://127.0.0.1:*`).
- **التوكن (اختياري):** يُقرأ من `env.FB_PAGE_TOKEN` (Cloudflare Secret) فقط؛ **غير موجود** في الكود ولا في `wrangler.toml` ولا يُعاد في أي استجابة ولا يُسجَّل في السجلات. العامل يعمل كاملاً بدونه.
- التطبيق يتصل بالعامل على نطاقه الفرعي `*.workers.dev` (لأن Cloudflare لا يدعم Routes على نطاقات `*.workers.dev`)؛ لذلك الإعداد الافتراضي في `wrangler.toml` هو `workers_dev = true`.

---

## 2) المتطلبات (على حاسوب العيادة فقط)

- حساب Cloudflare يملك المشروع `taghreed-dental-clinic-app` (يكفي لتسجيل الدخول ونشر العامل).
- Node.js 18 أو أحدث + Wrangler (يُفضَّل `npx wrangler` دون تثبيت عام).
- **اختياري:** صلاحية **مدير** لصفحة الفيسبوك <https://www.facebook.com/profile.php?id=61590198012967> (المعرّف: `61590198012967`) فقط إذا أردت إضافة توكن Graph API؛ النشر التلقائي بدون توكن لا يحتاجها.
- **لا تنفّذ هذه الخطوات من الهاتف** ولا تضع التوكن في أي ملف داخل المستودع أو في محادثة أو لقطة شاشة.

---

## 3) (اختياري) إنشاء توكن صفحة فيسبوك (Page Access Token)

> تخطَّ هذا القسم بالكامل إن أردت الحل التلقائي بدون أي توكن: انتقل إلى القسم 5 ونفّذ `npx wrangler login` ثم `npx wrangler deploy` فقط.

1. افتح [Graph API Explorer](https://developers.facebook.com/tools/explorer/) وسجّل الدخول بحساب مدير الصفحة.
2. أنشئ تطبيقاً من [Meta for Developers](https://developers.facebook.com/apps/) إن لم يوجد (النوع: **Business**)، ثم اختره في Graph API Explorer.
3. من قائمة **Permissions** أضف:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_read_user_content`
4. اضغط **Generate Access Token** ووافق على الصلاحيات، واختر صفحة **عيادة د. تغريد سعد أبو حطب** (المعرّف `61590198012967`).
5. للتأكد أن التوكن توكن صفحة وليس مستخدماً: نفّذ في Graph API Explorer
   `GET /me?fields=id,name` — يجب أن يعيد اسم الصفحة ومعرّفها `61590198012967`.
6. **إطالة العمر:** افتح [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/) ← الصق التوكن ← **Extend Access Token** (توكن الصفحة الناتج عن توكن مستخدم طويل الأمد يبقى صالحاً عادةً لأشهر طويلة)، أو استخدم:
   ```
   GET /oauth/access_token?grant_type=fb_exchange_token&client_id=<APP_ID>&client_secret=<APP_SECRET>&fb_exchange_token=<USER_TOKEN>
   ثم: GET /me/accounts?fields=id,name,access_token  (يعيد توكن الصفحة)
   ```
   هذه الخطوة تتم على حاسوب العيادة فقط ولا تُحفظ فيها `APP_SECRET` أو التوكن في أي ملف بالمشروع.
7. انسخ **Page Access Token** إلى الحافظة (ستستخدمه في الخطوة 5 فقط، ولا تلصقه في أي مكان آخر).

> إن ظهر خطأ صلاحيات لاحقاً (`#10` أو `#200` أو `190`): أعد إنشاء التوكن بنفس الصلاحيات وتأكد أنك مدير للصفحة.

---

## 4) (اختياري) تفعيل KV لتخزين أكثر ثباتاً

العامل يعمل دون أي إعداد إضافي عبر Cache API. إن أردت تخزيناً دائماً (30 يوماً كنسخة احتياطية) عبر KV:

```powershell
cd worker
npx wrangler kv namespace create FEED_CACHE
```

انسخ المعرّف الناتج، ثم في `worker/wrangler.toml` أزل التعليق عن:

```toml
[[kv_namespaces]]
binding = "FEED_CACHE"
id = "<KV_NAMESPACE_ID>"
```

---

## 5) إضافة التوكن كـ Secret ونشر العامل

من حاسوب العيادة داخل مجلد `worker/` (لا تنقل `wrangler.toml` إلى جذر المستودع):

```powershell
cd worker
npx wrangler login          # يفتح المتصفح لتسجيل الدخول إلى Cloudflare
npx wrangler deploy         # يكفي هذا لنشر العامل مع المصدر التلقائي بدون توكن

# اختياري فقط (لتفعيل Graph API كمصدر أساسي بدلاً من Page Plugin):
# npx wrangler secret put FB_PAGE_TOKEN
# الصق التوكن عند الطلب ثم اضغط Enter (لن يظهر على الشاشة)

# اختياري: وضع معرّف الصفحة كـ Secret بدلاً من [vars]
# npx wrangler secret put FB_PAGE_ID
```

- الإعداد الافتراضي في `wrangler.toml`: `name = "facebook-feed-worker"` و`[vars] FB_PAGE_ID = "61590198012967"` و`workers_dev = true`.
- الناتج المتوقع: `https://facebook-feed-worker.taghreed-dental-clinic.workers.dev`.
- **لا تنشر التطبيق الرئيسي من هنا:** `taghreed-dental-clinic-app` يُنشر تلقائياً عند الدفع إلى `main`، ونشر هذا العامل مستقل تماماً.
- إن أردت لاحقاً نفس مسار `/api/facebook-feed` على نطاقك الخاص (Custom Domain / Zone Route) أزل التعليق عن `routes` في `worker/wrangler.toml` بعد إضافة النطاق إلى Cloudflare. حينها يكفي أن يضبط التطبيق `window.CLINIC_FEED_CONFIG = { workerUrl: 'https://<نطاقك>/api/facebook-feed' }` قبل `js/updates.js` (أو تعديل `WORKER_ENDPOINT` في `js/updates.js`). دون ذلك لا يلزم أي تعديل في التطبيق.

### بدء محلي اختياري (اختبار قبل النشر)

```powershell
cd worker
npx wrangler dev            # يعمل بدون أي توكن عبر Page Plugin
# اختياري: أنشئ worker/.dev.vars (مستثنى في .gitignore) بالصيغة:
#   FB_PAGE_TOKEN=<التوكن>
```

ثم اختبر `http://127.0.0.1:8787/api/facebook-feed` — التطبيق المحلي على `http://127.0.0.1:4173` مسموح له بـ CORS.

---

## 6) التحقق بعد النشر

```powershell
# 1) طلب أول (MISS) ثم طلب ثانٍ خلال 15 دقيقة (HIT)
curl.exe -i -H "Origin: https://taghreed-dental-clinic-app.taghreed-dental-clinic.workers.dev" https://facebook-feed-worker.taghreed-dental-clinic.workers.dev/api/facebook-feed
```

تحقق من:
- `HTTP/1.1 200 OK` و`Content-Type: application/json; charset=utf-8`.
- `Access-Control-Allow-Origin: https://taghreed-dental-clinic-app.taghreed-dental-clinic.workers.dev` و`X-Feed-Cache: MISS` أولاً ثم `HIT`.
- وجود `items` (حتى 6 منشورات مع Graph أو حتى 5 مع Page Plugin) و`updated_at` حديث، وعدم وجود أي توكن في الاستجابة.
- الطلب من أصل غير مسموح (مثلاً `-H "Origin: https://example.com"`): يجب ألا يحتوي `Access-Control-Allow-Origin`.
- `POST` يعيد `405`، وأي مسار آخر يعيد `404`، و`OPTIONS` يعيد `204`.
- اختبر التطبيق على الهاتف: قسم «تحديثات العيادة» في الرئيسية وصفحة `updates.html`، ثم انشر منشوراً تجريبياً وتأكد من ظهوره خلال ≤ 15 دقيقة مع شارة «جديد».

**تفسير ترويسة `X-Feed-Cache`:**
| القيمة | المعنى |
|---|---|
| `MISS` | جُلبت منشورات جديدة (من Graph API إن وُجد توكن، أو من Page Plugin العام) وحُفظت في الذاكرة 15 دقيقة |
| `HIT` | استُرجعت من الذاكرة المؤقتة دون نداء المصدر |
| `STALE` | فشل Graph (إن وُجد توكن) وفشل Page Plugin، فعُرضت آخر نسخة مخزّنة |
| `EMPTY` | فشل المصدران ولا توجد نسخة مخزّنة (`200 { items: [] }`) |

عند ظهور `STALE` أو `EMPTY` راجع سجلات العامل: `npx wrangler tail` (الرسائل مثل `graph_http_400` أو `plugin_http_<code>` أو `plugin_invalid_payload` لا تحتوي التوكن).

---

## 7) استبدال/تجديد/إزالة التوكن (اختياري)

- عند انتهاء صلاحية التوكن أو تغييره: أعد الخطوة 3 ثم:
  ```powershell
  cd worker
  npx wrangler secret put FB_PAGE_TOKEN
  ```
- لإزالة التوكن والرجوع للمصدر التلقائي بدون مفاتيح: `npx wrangler secret delete FB_PAGE_TOKEN` (لا حاجة لإعادة نشر).
- لا حاجة لتعديل كود التطبيق أو `wrangler.toml`.
- إن أردت تعطيل العامل مؤقتاً: احذف السر أو أعد `items: []`؛ سيرجع التطبيق تلقائياً إلى الجسر اليدوي `data/facebook.json` ثم إلى آخر نسخة محلية.

---

## 8) البديل المؤقت دون عامل: الجسر اليدوي `data/facebook.json`

طالما لم يُنشر العامل، يمكن للعيادة تحديث المحتوى يدوياً بتحرير `data/facebook.json` ورفعه إلى `main` (ينشر تلقائياً). التطبيق يفضّل بيانات العامل إذا احتوت منشورات، وإلا يستخدم هذا الملف، ثم النسخة المحلية دون اتصال.

المخطط:

```json
{
  "manual": true,
  "updated_at": "2026-12-27T09:00:00.000Z",
  "items": [
    {
      "id": "manual-2026-12-27-1",
      "message": "نص المنشور كما ظهر على صفحة العيادة على فيسبوك (حتى 6 منشورات).",
      "created_time": "2026-12-27T09:00:00.000Z",
      "permalink_url": "https://www.facebook.com/profile.php?id=61590198012967",
      "image_url": "assets/gallery/thumb-01.webp"
    }
  ]
}
```

- الحقول المطلوبة لكل عنصر: `id` و`message` و`created_time` (ISO 8601) و`permalink_url`. `image_url` اختياري (يُفضّل `https` أو مسار محلي يبدأ بـ `assets/`).
- الحد الأقصى المعروض: **6 منشورات**، مرتّبة من الأحدث إلى الأقدم.
- اترك `items` فارغة `[]` لعرض الحالة «لا توجد تحديثات حالياً» مع زر متابعة الصفحة.
- بعد التعديل ارفع الملف ضمن دفعة النشر المعتادة إلى `main`، ثم اختبر الصفحة الرئيسية و`updates.html` (وقد تحتاج لتحديث الصفحة مرتين إذا كان الـ Service Worker يحدّث نفسه).

---

## 9) استكشاف الأخطاء

| العَرَض | السبب المحتمل | الحل |
|---|---|---|
| القسم يعرض «لا توجد تحديثات حالياً» | العامل غير منشور والجسر اليدوي فارغ | انشر العامل (`cd worker` ثم `npx wrangler login` ثم `npx wrangler deploy`) أو املأ `data/facebook.json` |
| `X-Feed-Cache: EMPTY` أو `STALE` | فشل Page Plugin (شبكة/تغيير من فيسبوك) وفشل Graph إن وُجد توكن | راجع `npx wrangler tail`؛ أضف `FB_PAGE_TOKEN` لتحسين الموثوقية أو انتظر عودة الجلب التلقائي |
| العامل يعيد 404 | المسار ليس `/api/facebook-feed` أو لم يكتمل النشر | تأكد من `npx wrangler deploy` داخل `worker/` |
| خطأ CORS في المتصفح | فتح التطبيق من أصل غير مسموح | استخدم الرابط الرسمي أو localhost/127.0.0.1 للتطوير |
| لا تظهر المنشورات الجديدة فوراً | التخزين المؤقت 15 دقيقة | انتظر ≤ 15 دقيقة أو أعد النشر؛ التطبيق يعيد الفحص كل 5 دقائق أثناء فتح البطاقة |
| الصور لا تظهر دون اتصال | لم تُفتح الصور سابقاً أثناء الاتصال | تُخزَّن أول 20 صورة مصغّرة تلقائياً بعد أول عرض على الإنترنت |
