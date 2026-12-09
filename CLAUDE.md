# HANUMAN TACTICAL COMMAND — บันทึกสำหรับผู้พัฒนา

เว็บแอปไฟล์เดียว: `index.html` (HTML + CSS + JavaScript ทั้งหมด) • `sw.js` (service worker) • `manifest.webmanifest` • `icons/` • `css/tailwind.css`
Deploy เป็นไฟล์ static (Vercel) — ไม่มีขั้นตอน build ตอน deploy

## Tailwind CSS (ตั้งแต่ v2.32.0 คอมไพล์ล่วงหน้า — ไม่ใช้ cdn.tailwindcss.com แล้ว)
- `css/tailwind.css` สร้างจากคลาสที่ใช้ใน `index.html` เท่านั้น
- **เพิ่ม / เปลี่ยนคลาส Tailwind ใน index.html แล้ว ต้องสร้าง CSS ใหม่** ไม่เช่นนั้นคลาสใหม่จะไม่มีผล:
  ```bash
  cd tools && npm install && npm run build:css
  ```
  สคริปต์อัปเดต `?v=<hash>` ในลิงก์ `css/tailwind.css` ของ index.html ให้เอง • ตรวจว่าเป็นปัจจุบัน: `npm run check:css`
- คลาสที่ประกอบจากตัวแปร (เช่น `` `text-${c}-500` ``) สแกนไม่เจอ — ให้เขียนชื่อคลาสเต็ม หรือเพิ่มใน `safelist` ของ `tools/tailwind.config.js`
- สี navy / gold ตั้งค่าใน `tools/tailwind.config.js`
- ชั้นตกแต่งสุดท้าย (ปุ่ม / หัวแอป / มือถือ) อยู่ใน `<style id="v32Styles">` ท้าย `<head>`

## เวอร์ชัน
เปลี่ยนเวอร์ชันทุกครั้ง: `APP_VERSION` และ `<meta name="app-version">` / `<meta name="app-update-note">` ใน index.html • บรรทัดแรกของ `sw.js` • `tools/package.json`

## รูปโปรไฟล์
ใช้ `photoSrc(photo, name)` / `localAvatar(name)` — สร้างภาพตัวอักษรย่อในเครื่อง ห้ามดึงจาก ui-avatars.com (ลิงก์ ui-avatars ในข้อมูลเดิมถือเป็น "ไม่มีรูป")

## เมนู (ตั้งแต่ v2.33.0 จัดเรียง / ซ่อน / ปักหมุดได้)
- รายการเมนูทั้งหมดอยู่ใน `MNU_ITEMS` • เมนูของแต่ละหน้าอยู่ใน `MNU_PAGES` (home / duty / personnel / roster) • ส่วนต่างๆ ของหน้าแรกอยู่ใน `MNU_HOME_SECS`
- เพิ่มเมนูใหม่: เพิ่มใน `MNU_ITEMS` แล้วใส่ id ใน `MNU_PAGES[...].ids` (ถ้าต้องการให้แสดงในหน้านั้น) — ทุกเมนูเลือกเป็นเมนูลัดได้อัตโนมัติ
- หน้าเมนูวาดด้วย `mnuPageHeadHtml()` / `mnuSecHeadHtml()` / `mnuGridHtml()` • การตั้งค่าของผู้ใช้เก็บในเครื่อง `localStorage.hanuman_menu_prefs`
- โหมดจัดการ (v2.34.0): ปกติซ่อนเครื่องมือทั้งหมด (☆ / ✕ / ปุ่มจัดการแต่ละส่วน / เพิ่มเมนูลัด) เหลือปุ่มเดียว `mnuEditBtnHtml(list)` ต่อหน้า • กดแล้ว `mnuEditing = list` → แสดงแถบเครื่องมือ `#mnuEditBar` (วาดใน `mnuEditSync()` ซึ่งเรียกทุกครั้งที่ `render()`) • เครื่องมือใหม่ที่ควรแสดงเฉพาะตอนจัดการ ให้เช็ค `mnuEditOn(list)` • เปลี่ยนหน้า / Esc / "เสร็จสิ้น" = ออกจากโหมด

## v2.35.0
- โลโก้หลัก: `icons/logo-160.png` (หัวแอป / ตราในภาพส่งออก) • `icons/logo-512.png` (หน้าเข้าสู่ระบบ) • ไอคอนแอปทั้งหมดสร้างจากตราเดียวกัน — เปลี่ยนไอคอนแล้วให้เพิ่มเลข `?v=` และ `PWA_ICON_VER`
- รายงาน ทม. → เช็คยอดกำลังพล: รายชื่อเก็บใน `db.tmRoster['YYYY-MM-DD']` (บันทึกอัตโนมัติเมื่อแก้ไข / คัดลอก / ส่ง LINE) • `rsEntriesOn(date)` นับเป็น "ติดภารกิจ" (src `tmRoster`) • ยอดประจำวันที่บันทึกแล้วปรับตามใน `tmSyncRollFromRoster()`
- ปฏิทินเลือกวัน (`renderThaiMiniCalendar`): แตะปี/เดือนเพื่อเลือก — ฟังก์ชันเลื่อนเดือนของปฏิทินต้องรับ delta ได้ทุกค่า (รวม 0 = วาดใหม่)
- หน้าแรก: ปฏิทินภารกิจ `homeCalBoxHtml()` / รายละเอียด `homeCalOpen()`
- ปัดจากซ้ายไปขวา = `goBack()` (สคริปต์ท้ายไฟล์) • ส่วนที่ไม่ต้องการให้ปัดย้อนกลับ ใส่ `data-noswipe`
- รายการยาว: ใส่คลาส `scroll-10` (สูงประมาณ 10 แถว แล้วเลื่อนดู หัวตารางค้างไว้)
