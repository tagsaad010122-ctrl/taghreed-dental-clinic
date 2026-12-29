/* توليد أصول التطبيق من مصدرين منفصلين:
   - أيقونات التطبيق والفافيكون: من source-icon.png (السن الأبيض داخل الدائرة الزرقاء الشعاعية مع الأسهم الدائرية الأربعة)
   - شعارا الهيدر والافتتاح: من source-logo.png (الشعار الرسمي: السن الأبيض ثلاثي الأبعاد مع المدارات الزرقاء/الحمراء)
   التشغيل من جذر المشروع: node assets/branding/generate-assets.js
   المتطلب: sharp (مثلًا npm i sharp في مجلد مؤقت ثم NODE_PATH=... أو تشغيل السكربت من مجلد يحتوي node_modules) */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC_LOGO = path.join(__dirname, 'source-logo.png');
const SRC_ICON = path.join(__dirname, 'source-icon.png');
const OUT = path.join(ROOT, 'assets', 'icons');

let trimmedBuf, TW, TH;

async function loadSource(file) {
  const t = await sharp(file).trim().png().toBuffer({ resolveWithObject: true });
  trimmedBuf = t.data; TW = t.info.width; TH = t.info.height;
  console.log('trimmed source:', path.basename(file), TW + 'x' + TH);
}

async function fitLogo(maxW, maxH) {
  const scale = Math.min(maxW / TW, maxH / TH);
  const w = Math.max(1, Math.round(TW * scale));
  const h = Math.max(1, Math.round(TH * scale));
  const buf = await sharp(trimmedBuf).resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer();
  return { buf, w, h };
}

async function makeSquare(size, ratio, file, opts) {
  opts = opts || {};
  const bg = opts.transparent ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 255, g: 255, b: 255, alpha: 1 };
  const box = size * ratio;
  const logo = await fitLogo(box, box);
  let img = sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{
    input: logo.buf, left: Math.round((size - logo.w) / 2), top: Math.round((size - logo.h) / 2)
  }]);
  if (!opts.transparent) img = img.flatten({ background: '#FFFFFF' });
  const out = opts.webp
    ? await img.webp({ quality: opts.quality || 86, alphaQuality: 100, effort: 6 }).toBuffer()
    : await img.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
  if (file) fs.writeFileSync(file, out);
  return { buf: out, w: size, h: size };
}

function buildIco(entries) {
  const count = entries.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(count, 4);
  const dir = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  entries.forEach((e, i) => {
    const o = i * 16;
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o);
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1);
    dir.writeUInt8(0, o + 2); dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4); dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(e.buf.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += e.buf.length;
  });
  return Buffer.concat([header, dir, ...entries.map(e => e.buf)]);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const I = OUT + path.sep;

  // ===== أيقونات التطبيق والفافيكون من source-icon.png =====
  await loadSource(SRC_ICON);
  // أيقونات التطبيق: خلفية بيضاء + هامش آمن ~10%
  await makeSquare(1024, 0.80, I + 'icon-1024.png');
  await makeSquare(512, 0.80, I + 'icon-512.png');
  await makeSquare(192, 0.80, I + 'icon-192.png');
  // maskable: المحتوى داخل 58% ليبقى ضمن الدائرة الآمنة 80%
  await makeSquare(512, 0.58, I + 'icon-maskable-512.png');
  // iOS
  await makeSquare(180, 0.80, I + 'apple-touch-icon-180.png');
  fs.copyFileSync(I + 'apple-touch-icon-180.png', I + 'apple-touch-icon.png');
  // فافيكون شفاف
  await makeSquare(32, 0.94, I + 'favicon-32.png', { transparent: true });
  await makeSquare(16, 0.96, I + 'favicon-16.png', { transparent: true });
  const f48 = await makeSquare(48, 0.92, null, { transparent: true });
  const f32 = { size: 32, buf: fs.readFileSync(I + 'favicon-32.png') };
  const f16 = { size: 16, buf: fs.readFileSync(I + 'favicon-16.png') };
  const ico = buildIco([f16, f32, { size: 48, buf: f48.buf }]);
  fs.writeFileSync(path.join(ROOT, 'favicon.ico'), ico);
  fs.writeFileSync(I + 'favicon.ico', ico);

  // ===== شعارا الهيدر والافتتاح من source-logo.png (الشعار الرسمي) =====
  await loadSource(SRC_LOGO);
  // شعار الهيدر الشفاف + WebP
  await makeSquare(160, 0.86, I + 'logo-header.png', { transparent: true });
  await makeSquare(160, 0.86, I + 'logo-header.webp', { transparent: true, webp: true, quality: 86 });
  // شعار الشاشة الافتتاحية الشفاف + WebP
  await makeSquare(512, 0.88, I + 'logo-splash.png', { transparent: true });
  await makeSquare(512, 0.88, I + 'logo-splash.webp', { transparent: true, webp: true, quality: 86 });

  console.log('done ->', OUT);
})().catch(e => { console.error(e); process.exit(1); });
