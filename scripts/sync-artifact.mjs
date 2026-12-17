#!/usr/bin/env node
// Đồng bộ giao diện từ artifact "MySerectary 2.0" sang public/.
// Cách dùng: node scripts/sync-artifact.mjs <thư mục chứa các file của artifact> [phiên bản artifact]
//
// Nguyên tắc: artifact là nguồn duy nhất. app.js, app.css, ảnh… được chép NGUYÊN VẸN.
// Chỉ index.html được biến đổi theo quy tắc cố định bên dưới. Không sửa tay các file chép từ artifact trong public/.
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
const version = process.argv[3] || '';
if (!src || !fs.existsSync(path.join(src, 'index.html')) || !fs.existsSync(path.join(src, 'app.js'))) {
  console.error('Cần thư mục có index.html và app.js của artifact.');
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, '..');
const pub = path.join(root, 'public');

// File riêng của bản máy chủ: không bao giờ bị artifact ghi đè
const SERVER_ONLY = new Set(['runtime.js', 'sw.js', 'pwa.css', 'manifest.webmanifest', '_headers',
  'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'artifact.json']);
// Các capability mà public/runtime.js đã giả lập
const SUPPORTED = new Set(['db', 'mcp', 'sample', 'user', 'downloads']);

const fail = (m) => { console.error('LỖI: ' + m); process.exit(1); };

/* 1. app.js phải có chế độ máy chủ (SRV) */
const app = fs.readFileSync(path.join(src, 'app.js'), 'utf8');
if (!/const SRV=!!window\.__ME/.test(app)) fail('app.js của artifact không có dòng "const SRV=!!window.__ME" (chế độ máy chủ).');

/* 2. capability mới mà runtime.js chưa hỗ trợ (xét mọi file .js của artifact) */
const js = fs.readdirSync(src).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
const used = new Set([...js.matchAll(/use\('([a-z]+)'\)/g)].map((m) => m[1]));
const missing = [...used].filter((u) => !SUPPORTED.has(u));
if (missing.length) fail('artifact dùng capability chưa có trong public/runtime.js: ' + missing.join(', ') + '. Thêm phần giả lập rồi chạy lại.');

/* 3. chép nguyên vẹn mọi file (trừ index.html), kể cả thư mục con như staff/ */
const copied = [];
const walk = (rel) => {
  for (const f of fs.readdirSync(path.join(src, rel))) {
    if (f.startsWith('.')) continue;
    const r = rel ? rel + '/' + f : f;
    const p = path.join(src, r);
    if (fs.statSync(p).isDirectory()) { walk(r); continue; }
    if (r === 'index.html') continue;
    if (!rel && SERVER_ONLY.has(f)) fail(`artifact có file trùng tên với file riêng của máy chủ: ${f}`);
    fs.mkdirSync(path.dirname(path.join(pub, r)), { recursive: true });
    fs.copyFileSync(p, path.join(pub, r));
    copied.push(r);
  }
};
walk('');

/* 4. index.html: nạp runtime.js thay app.js, thêm thẻ PWA, đổi tên AI hiển thị */
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const must = (re, what) => { if (!re.test(html)) fail('index.html thiếu ' + what); };
must(/<script src="app\.js"><\/script>/, '<script src="app.js"></script>');
must(/<meta name="viewport" content="width=device-width,initial-scale=1">/, 'thẻ viewport chuẩn');
must(/<link rel="stylesheet" href="app\.css">/, 'link app.css');
// Các <script src="x.js"> nằm sau app.js (như office.js) phải chạy SAU app.js.
// runtime.js nạp app.js bất đồng bộ (sau khi kiểm tra đăng nhập), nên chuyển chúng vào data-after để runtime.js nạp tiếp theo thứ tự.
const after = [];
html = html.replace(/(<script src="app\.js"><\/script>)([\s\S]*)$/, (m, a, rest) => a + rest.replace(/\n?<script src="([^"]+\.js)"><\/script>/g, (_, f) => { after.push(f); return ''; }));
html = html
  .replace('<script src="app.js"></script>', `<script src="runtime.js"${after.length ? ` data-after="${after.join(' ')}"` : ''}></script>`)
  .replace('<meta name="viewport" content="width=device-width,initial-scale=1">', [
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<link rel="manifest" href="/manifest.webmanifest">',
    '<meta name="theme-color" content="#2a8286">',
    '<link rel="icon" type="image/png" href="/favicon.png">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="apple-mobile-web-app-title" content="MySerectary">',
  ].join('\n'))
  .replace('<link rel="stylesheet" href="app.css">', '<link rel="stylesheet" href="app.css">\n<link rel="stylesheet" href="pwa.css">')
  .replace(/Claude/g, 'Gemini');
fs.writeFileSync(path.join(pub, 'index.html'), html);

/* 5. ghi lại phiên bản đã đồng bộ */
fs.writeFileSync(path.join(pub, 'artifact.json'), JSON.stringify({ version, syncedAt: new Date().toISOString(), files: ['index.html', ...copied].sort() }, null, 2) + '\n');
console.log(`Đã đồng bộ ${copied.length + 1} file từ artifact${version ? ' ' + version : ''}: index.html, ${copied.join(', ')}`);
