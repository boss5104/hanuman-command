#!/usr/bin/env node
// สร้าง css/tailwind.css จากคลาสที่ใช้ใน index.html แล้วอัปเดต ?v=<hash> ในลิงก์ของ index.html
// (เมื่อ CSS เปลี่ยน ไฟล์ index.html เปลี่ยนตาม => ระบบแจ้งอัปเดตอัตโนมัติจับได้ และเบราว์เซอร์ไม่ใช้ CSS เก่าที่แคชไว้)
// ใช้ (ในโฟลเดอร์ tools): npm install แล้ว npm run build:css   •   ตรวจว่าเป็นปัจจุบัน: npm run check:css
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const out = path.join(root, 'css/tailwind.css');
const check = process.argv.includes('--check');
const tmp = check ? path.join(require('os').tmpdir(), 'hanuman-tw-check.css') : out;
execFileSync(process.execPath, [require.resolve('tailwindcss/lib/cli.js'), '-c', path.join(__dirname, 'tailwind.config.js'), '-i', path.join(__dirname, 'tailwind.src.css'), '-o', tmp, '--minify'], { cwd: root, stdio: 'inherit' });
const css = fs.readFileSync(tmp);
const hash = crypto.createHash('sha1').update(css).digest('hex').slice(0, 10);
const idxPath = path.join(root, 'index.html');
const html = fs.readFileSync(idxPath, 'utf8');
const re = /href="css\/tailwind\.css\?v=[^"]*"/;
if (!re.test(html)) { console.error('ไม่พบ <link href="css/tailwind.css?v=..."> ใน index.html'); process.exit(1); }
if (check) {
    const cur = (html.match(re)[0].match(/v=([^"]*)/) || [])[1];
    const same = fs.existsSync(out) && Buffer.compare(fs.readFileSync(out), css) === 0 && cur === hash;
    console.log(same ? 'css/tailwind.css เป็นปัจจุบัน' : 'css/tailwind.css ไม่ตรงกับ index.html — รัน npm run build:css');
    process.exit(same ? 0 : 1);
}
fs.writeFileSync(idxPath, html.replace(re, `href="css/tailwind.css?v=${hash}"`));
console.log(`css/tailwind.css ${css.length} ไบต์ • v=${hash}`);
