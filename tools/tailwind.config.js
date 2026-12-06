// HANUMAN — ตั้งค่า Tailwind CSS (คอมไพล์ล่วงหน้าเป็น css/tailwind.css — ไม่ใช้ cdn.tailwindcss.com แล้ว ตั้งแต่ v2.32.0)
// แก้ไข / เพิ่มคลาส Tailwind ใน index.html แล้ว ให้รัน:  cd tools && npm run build:css
module.exports = {
    content: [require('path').join(__dirname, '../index.html')],
    // คลาสที่ประกอบขึ้นจากตัวแปรในโค้ด (สแกนจากไฟล์ไม่เจอ)
    safelist: ['text-emerald-500', 'text-amber-500', 'text-red-500'],
    theme: {
        extend: {
            colors: {
                navy: { 950: '#050914', 900: '#0a1128', 800: '#122240', 700: '#1c335e', 600: '#274680' },
                gold: { 300: '#f3d98b', 400: '#e6c25b', 500: '#c5a059', 600: '#a3803b' }
            },
            fontFamily: {
                sans: ['Prompt', 'sans-serif'],
                body: ['Sarabun', 'sans-serif']
            }
        }
    }
};
