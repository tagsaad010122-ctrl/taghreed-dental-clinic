# هوية عيادة د. تغريد سعد أبو حطب — دليل الأصول والاستخدام

## 1) الملخص
تم بناء حزمة هوية مرئية رقمية (SVG-first) متوافقة مع سمات التطبيق الثلاث:
- `blue` أزرق طبي (الافتراضي للتطبيق): `#0A2E5C / #1565C0 / #29B6F6`
- `rose_sand_olive` وردي رملي + أخضر زيتي: `#FBF6F2 / #7A4A3A / #6F8A6A`
- `emerald_ivory_gold` زمردي داكن + عاجي + ذهبي: `#0F2A24 / #D4AF6A / #F7F1E3`

العلامة: سن هندسي مبسّط بخطوط ناعمة + لمسة لمعان + قوس حماية سفلي. بدون رسومات كرتونية وبدون نص داخل أيقونة التطبيق.

## 2) الملفات المُسلَّمة (داخل `brand/`)
### الشعارات
- `logo-horizontal-blue.svg` / `logo-horizontal-emerald.svg` / `logo-horizontal-rose.svg`
- `logo-horizontal-mono-dark.svg` / `logo-horizontal-mono-light.svg`
- `logo-stacked-blue.svg` / `logo-stacked-emerald.svg` / `logo-stacked-rose.svg`
- `logo-stacked-mono-dark.svg` / `logo-stacked-mono-light.svg`

### أيقونات التطبيق/المتصفح
- `icons/app-icon-blue.svg` (المصدر الرئيسي الافتراضي) + `app-icon-blue-1024.png`
- `icons/app-icon-emerald.svg` + `app-icon-emerald-1024.png`
- `icons/app-icon-rose.svg` + `app-icon-rose-1024.png`
- `icons/app-icon-maskable-blue.svg` + `app-icon-maskable-blue-512.png`
- `icons/app-icon-maskable-emerald.svg` + `app-icon-maskable-emerald-512.png`
- `icons/favicon.svg` / `icons/favicon-white.svg` / `icons/favicon-emerald.svg`
- `favicon.ico` (مقاسات 16/32/48/64/128/256 مدمجة) — نسخة مطابقة في `../assets/icons/favicon.ico`

### السوشيال ميديا (SVG + PNG جاهز للرفع)
- `social/profile-blue.svg` / `profile-rose.svg` / `profile-emerald.svg` و`*.png` (1024×1024)
- `social/cover-blue.svg` / `cover-rose.svg` / `cover-emerald.svg` و`*.png` (1640×856، مع اسم/تخصص/عنوان/هاتف/ساعات)

### الشعارات PNG (خلفية شفافة)
- `logo-horizontal-{blue,emerald,rose,mono-dark,mono-light}.png` (2200×640)
- `logo-stacked-{blue,emerald,rose,mono-dark,mono-light}.png` (1024×1240)

### التصدير
- `export-icons.html` — أداة محلية (تفتح في المتصفح) لتصدير PNG بالمقاسات: 1024/512/192/180/32/16، وتوليد `favicon.ico` + PNG 16/32، وتصدير السوشيال والشعارات.
- جميع ملفات PNG و`favicon.ico` المُسلَّمة صُدِّرت من نفس مصادر SVG بعد اعتماد النصوص العربية ومحاذاة RTL.

## 3) ملفات التطبيق المحدّثة
- `assets/icons/icon.svg` ← نسخة من أيقونة الأزرق الطبي (الافتراضي).
- `assets/icons/icon-maskable.svg` ← نسخة maskable زرقاء.
- `assets/icons/favicon.svg` ← فافيكون SVG مبسّط.
- `splash.html` + `css/splash.css` + `js/splash.js` ← محدّثة مسبقاً لتتبع السمات الثلاث الجديدة قبل أول رسم.

> تم تحديث ملفات PNG النشطة في `assets/icons/` (`icon-192.png`, `icon-512.png`, `icon-1024.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-16.png`, `favicon-32.png`, `favicon.ico`) من مصادر الهوية المعتمدة، وأُضيفت إلى `manifest.json` وروابط الصفحات.

## 4) مواصفات تقنية
- منطقة الأمان للأيقونة: محتوى العلامة داخل 80% (النسخة maskable تستخدم هامش أكبر).
- الألوان: RGB للشاشات. للطباعة يُحوَّل إلى CMYK عند التسليم للمطبعة (مع الحفاظ على قيم Pantone/CMYK المكافئة).
- الخط داخل SVG: `Cairo` مع بدائل `Noto Naskh Arabic / Segoe UI / Arial`. الشعارات النصية تُصدَّر PNG من جهاز مثبت عليه Cairo لضمان تطابق الشكل.
- قابلية التصغير: علامة السن تعمل وحدها بدون نص في 16px/32px (favicon).

## 5) manifest.json (الحالة الفعلية للمشروع)
المشروع يحافظ على الافتراضي الأزرق الطبي (حسب متطلبات التطبيق):
```json
{
  "name": "عيادة د. تغريد سعد أبو حطب",
  "short_name": "عيادة د. تغريد",
  "theme_color": "#0A2E5C",
  "background_color": "#0A2E5C",
  "display": "standalone",
  "dir": "rtl",
  "lang": "ar"
}
```
إذا رغبتِ اعتماد مظهر زمردي/عاجي على مستوى المانيفست (حسب مسودة البراند)، غيّري القيم إلى:
`"theme_color": "#0F2A24", "background_color": "#FBF6F2"` — لكن يُفضّل إبقاؤها متوافقة مع السمة الافتراضية (`blue`) لتجنب وميض لون مخالف عند الإقلاع.

## 6) قواعد استخدام سريعة
- لا تمددي الشعار أو تغيّري نسبه.
- اتركي فراغ حماية حول الشعار لا يقل عن ارتفاع حرف «ت».
- استخدمي النسخة الأحادية (mono) فوق الصور أو الخلفيات المزدحمة.
- لا تضعي نصاً داخل أيقونة التطبيق.
- نسخة maskable للتطبيقات التي تقص الأيقونة (Android adaptive).

## 7) ملاحظة توافق
الأصول المتجهة (SVG) هي المصدر المعتمد، وملفات PNG/ICO المُرفقة مُصدَّرة منها وجاهزة للنشر. لإنتاج `.icns` (macOS): استخدم `iconutil` على جهاز Mac من `app-icon-blue-1024.png` (بمقاسات 16/32/64/128/256/512/1024).