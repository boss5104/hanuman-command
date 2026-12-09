// HANUMAN — service worker สำหรับติดตั้งเป็นแอปบนหน้าจอ (v2.37.0)
// ไม่เก็บแคช: ทุกครั้งโหลดโค้ด/ข้อมูลล่าสุดจากเซิร์ฟเวอร์ (ระบบแจ้งอัปเดตเวอร์ชันทำงานตามเดิม)
// ออฟไลน์: แสดงหน้าแจ้งให้เชื่อมต่ออินเทอร์เน็ต แทนหน้าข้อผิดพลาดของเบราว์เซอร์
const OFFLINE_HTML = '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HANUMAN</title></head>'
    + '<body style="margin:0;font-family:sans-serif;background:#0a1128;color:#f3d98b;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:24px;box-sizing:border-box">'
    + '<div><div style="font-size:44px">&#128737;</div><h2 style="margin:8px 0">ไม่มีการเชื่อมต่ออินเทอร์เน็ต</h2><p style="color:#cbd5e1">กรุณาเชื่อมต่ออินเทอร์เน็ต แล้วลองใหม่อีกครั้ง</p>'
    + '<button onclick="location.reload()" style="margin-top:10px;padding:10px 22px;border-radius:12px;border:0;background:#e6c25b;color:#0a1128;font-weight:700;font-size:15px">ลองใหม่</button></div></body></html>';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
    if (e.request.mode !== 'navigate') return; // ไฟล์อื่น ๆ ให้เบราว์เซอร์จัดการตามปกติ
    e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
