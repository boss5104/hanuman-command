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

## กฎการซิงค์ (ผู้ใช้กำหนด)
- **ทุกการกรอก / แก้ไข / ลบข้อมูล ต้องเห็นเหมือนกันทุกเครื่อง** — เก็บใน `db` แล้วเรียก `saveDB()` (ซิงค์ขึ้น Google Sheet) เสมอ ห้ามเก็บข้อมูลการดำเนินการไว้เฉพาะ localStorage
- ที่ต่างกันได้ระหว่างเครื่องมีเพียง **รูปแบบการแสดงผล** เช่น การจัดเมนู (`hanuman_menu_prefs`) / มุมมอง ตัวกรอง การเรียง / โหมดจอ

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

## v2.36.0
- เวรหนุมาน: ตัวช่วยกลาง `dhOn(date)` → `{ High: [{team, rec}], Low, Rest }` • `dhRecsOn(date)` • สี/ป้าย `DH_META` + คลาส `dh-c-h / dh-c-l / dh-c-r` (สไตล์ใน `<style id="v36Styles">`)
- หน้าตารางเวรหนุมาน: เวรวันนี้ (ถึงวันไหน / ถัดไปทีมไหน) • ปฏิทิน `dhc-*` แตะรายการ = แก้ไข • ตารางการหมุนเวียนรายเดือน
- จัดตารางเวรอัตโนมัติ: `dhaState.mode` = `'rotate'` (ลำดับทีม `rot.order` + ทีมแรกเริ่มขั้น `rot.first` + วันเปลี่ยนเวร `rot.wd`) → `dhaApplyRotation()` คำนวณขั้นเริ่มของแต่ละทีม (ทีมถัดไปขึ้นเวรขั้นแรกต่อจากทีมก่อนหน้า) • `'custom'` = ตั้งค่าแยกรายทีม (ขั้นสูง)
- เช็คยอดกำลังพล: `rsDutyReady(T, date)` / `rsDutyReadyHtml()` = ยอดคงเหลือของทีมที่อยู่เวร High + Low (หักติดภารกิจ / ลา) ทีม Rest ไม่นับ
- ปฏิทินภารกิจ (หน้าแรก / ตารางภารกิจ): หมายเหตุเวร `dhCellNoteHtml()` ซ่อน/แสดงได้ (`localStorage.hanuman_cal_dh`) • แตะภารกิจ/นัดหมาย → แก้ไขด่วน `hcalQuickEdit()` / `hcalQuickSubmit()` (modal type `hcalQuick`)

## v2.37.0
- เวรหนุมาน: เปลี่ยนเวรวันพุธ (`rot.wd` ค่าเริ่มต้น 3 • ค่าเก่าใน `hanuman_dh_auto` ที่ไม่มี `v >= 37` ปรับเป็นพุธครั้งเดียว) • รอบ High 7 → Rest 7 → Low 7 วนซ้ำ
- ข้อมูลเก็บแบบรวมวันสุดท้าย (พุธ – อังคาร) แต่แสดงเป็น "รับเวร – ส่งเวร" (พุธ – พุธ) ด้วย `dhRangeTxt(start, end)`
- ประชุมเปลี่ยนเวร = เย็นวันก่อนวันเปลี่ยนเวร: `dhIsMeetDay(iso)` (มีเวรเริ่มวันถัดไป) • `dhNextMeet(from)` • ป้าย `.dhc-meet` / `.dhc-meet-lg` (สไตล์ใน `<style id="v37Styles">`)
- รูปแบบการแสดง (`localStorage.hanuman_dh_sort`): `status` (High บนสุด) / `cycle` (High → Rest → Low) / `order` (ลำดับการขึ้นเวร) / `team` / `top:X` (ทีม X บนสุด แล้ววนตามลำดับการขึ้นเวร) • ใช้ `dhCmp()` / `dhItemsOn(date)` / `dhStatusSeq()` / `dhSortIsTeam()` • ตารางการหมุนเวียน: `dhColsFor()` + `dhColCellsHtml()` (โหมดทีม = คอลัมน์ตามทีม) • ตัวเลือก `dhSortSelectHtml()`

## v2.38.0
- หมายเหตุเวลาแก้ไขข้อมูล: `db.editLog = { s: { ส่วน: { t, by } }, r: { 'ส่วน:รหัส': t } }` — `saveDB()` เรียก `editTrack()` เทียบลายเซ็นกับครั้งก่อน (`editSnapshot()`) แล้วประทับเวลาส่วน / รายการที่เปลี่ยน (เก็บรายการล่าสุดไม่เกิน `EDIT_LOG_MAX_REC`)
- ข้อมูลจาก Sheet / เครื่องอื่นไม่นับเป็นการแก้ไขในเครื่อง: เปลี่ยน `db` โดยไม่ผ่าน `saveDB()` แล้วต้องเรียก `editSnapReset()` • รวมกับ Sheet ด้วย `mergeEditLog()` (เวลาใหม่สุด)
- แสดงท้ายทุกหน้า `#editStamp` (วาดใน `editStampSync()` หลัง `render()` / `saveDB()`) • ส่วนข้อมูลของแต่ละหน้าอยู่ใน `EDIT_PAGE_SECS` / ชื่อส่วน `EDIT_SEC_LABEL` — เพิ่มหน้า / ส่วนข้อมูลใหม่ให้เพิ่มในสองตัวนี้ • สไตล์ใน `<style id="v38Styles">`

## v2.39.0
- รายงานผู้บังคับบัญชา: ข้อ 4 / 5 / 6 / 7 ล็อกไว้ (`<fieldset class="cmd-lock" disabled>`) — กดปุ่ม "แก้ไข" (`cmdLockHeadHtml(key, title)` → `cmdLockToggle(key)`) จึงแก้ได้ • สถานะใน `cmdLockOpen` (ไม่บันทึก) • เปลี่ยนหน้า / Esc (`cmdLockAll()`) = ล็อกคืน • ปฏิทินของแต่ละข้ออยู่ใน `CMD_LOCK_PICKERS` • สไตล์ใน `<style id="v39Styles">`
- หมายเหตุเวลาแก้ไข: บันทึกชื่อเครื่องด้วย — `db.editLog.s[ส่วน].dev` และ `db.editLog.d['ส่วน:รหัส']` (คู่กับ `r`) • ชื่อเครื่อง `editDevice()` = ชื่อที่ตั้งเอง (`localStorage.hanuman_device_name`, ตั้งได้จากหน้าต่างหมายเหตุ `editDeviceRename()`) หรือชนิดเครื่อง • เบราว์เซอร์ (`editDeviceAuto()`)
- ข้อความหลักท้ายหน้าแสดงส่วน / รายการที่แก้ไขในครั้งล่าสุด (ส่วนและรายการที่ประทับเวลาเดียวกัน) + "จาก <เครื่อง> (<ผู้แก้ไข>)" — `editWhoTxt()`

## v2.40.0
- ปฏิทิน (หน้าแรก / ภารกิจ): หมายเหตุเวร `dhCellNoteHtml()` → `dhNoteRowHtml(st, teams)` ป้ายเล็ก [H|A] (สไตล์ใน `<style id="v40Styles">`) • โหมดมืดใช้สี `--c/--bg/--bd` ของป้ายแบบเข้ม (เดิมชื่อทีมสีขาวบนพื้นอ่อน มองไม่เห็น)
- เวรซ้อนกัน: ทุกหน้าอ่านเวรผ่าน `dhList()` (แต่ละทีมแต่ละวันใช้รายการที่บันทึกล่าสุด — `dhStamp()` = `updatedAt` หรือเวลา 13 หลักในรหัส) • `dhShadow()` = รายการที่ถูกทับ • `dhCleanup()` เขียนผลกลับ (เรียกหลังจัดตารางอัตโนมัติแบบแทนที่ / บันทึกฟอร์มเวร / ปุ่ม "จัดระเบียบ" `dhConflictBarHtml()`) — อย่าอ่าน `db.dutyHanuman` ตรง ๆ เพื่อแสดงผล
- วันเปลี่ยนเวร / ประชุม: `dhChangeOn(iso)` = มีทีมที่สถานะต่างจากเมื่อวาน • `dhIsMeetDay(iso)` = `dhChangeOn(วันถัดไป)` • จัดตารางแบบแทนที่: ส่วนที่ตัดเหลือคง `updatedAt` เดิม (ไม่กลายเป็นรายการล่าสุด)
- เช็คยอดประจำวัน: คอลัมน์ "เวร" `rsDutyCellHtml(team, date)` + ป้ายบนหัวการ์ดทีม
- ซิงค์ Sheet: รายการที่แก้ในเครื่องแต่ยังไม่ยืนยัน `localStorage.hanuman_pend` (`pendMark` ใน `editTrack()` • `pendConfirm` เมื่อส่งสำเร็จและ `!r.changed` • `pendApply` ใน `applyRemoteDB()` คงฉบับในเครื่องถ้า Sheet ส่งฉบับเก่ามา, ส่งซ้ำได้ `PEND_MAX_TRY` รอบแล้วแจ้งเตือนช่องที่ Sheet ไม่เก็บ) • ส่วนที่ครอบคลุม `PEND_SECS`
- กำลังพล: ช่องที่ Sheet ไม่ส่งมา (ไม่มีคอลัมน์) คงค่าในเครื่อง • `fixPhoneVal()` เติมเลข 0 หน้าเบอร์โทร • ฟอร์มกำลังพลคงช่องอื่นที่ไม่ได้แสดง (`...prevP`)

## v2.41.0 — Apps Script v3 (`apps-script/Code.gs`)
- โค้ดฝั่ง Google Sheet เก็บใน repo: `apps-script/Code.gs` (ผู้ใช้กด "คัดลอกโค้ด Apps Script ล่าสุด" ในหน้าตั้งค่า → `copyGasCode()` โหลดไฟล์นี้จากเว็บ) • แก้ Code.gs แล้วให้เพิ่ม `GS_VER` (ใน Code.gs) และ `GS_VER_NEED` (ในแอป) — ปัจจุบัน v5
- ต้นเหตุข้อมูลหาย / ตารางเวรซ้ำ (v2): ทุกการบันทึกเพิ่ม rev → เครื่องที่ไม่ได้โหลดล่าสุดเป็น stale แทบทุกครั้ง และ `unionById_` ให้ข้อมูลแอปทับทั้งก้อน + เก็บรายการที่ลบไว้
- v3 `mergeStale_()`: รวมทีละรายการตามเวลาแก้ไข (`updatedAt` / `savedAt` / `editLog.r`) • ส่วนที่ key เป็นวันที่ รวมทีละวัน • ส่วนอื่นใช้ `updatedAt` หรือ `editLog.s` • ไม่มีข้อมูลเวลาทั้งสองฝั่ง = ใช้ของแอป (เหมือน v2)
- เครื่องหมายลบ `db.editLog.x['ส่วน:รหัส'] = เวลา` (แอปบันทึกใน `editTrack()` เมื่อรายการหาย) — รายการที่ลบหลังการแก้ไขครั้งล่าสุดไม่ฟื้นกลับ • **เก็บถาวร ไม่มีวันหมดอายุ** (v2.41.1 / Apps Script v4 — ผู้ใช้ต้องการให้ข้อมูลอยู่จนกว่าผู้ดูแลจะกดลบ: ห้ามเพิ่มการล้างข้อมูล / เครื่องหมายลบตามอายุ) • เครื่องหมาย `deleted: true` ของผลตรวจรถ / การลา ก็เก็บถาวร
- `pruneLog_()` / `editLogPrune()` คุมขนาดประวัติ (`EDIT_LOG_MAX_REC` / `EDIT_LOG_MAX_TOMB`) • แผ่นงาน "ตารางเวรหนุมาน" แสดงตารางที่จัดระเบียบแล้ว (`resolveDuty_()` = `dhList()`)
- แอปตรวจเวอร์ชันจาก `gsVer` ในคำตอบ (`gsNoteVer()`) — ผู้ดูแลเห็นแจ้งเตือนวันละครั้งถ้ายังเป็นเวอร์ชันเก่า

## v2.42.0
- ปฏิทิน (หน้าแรก / ภารกิจ): เวรหนุมานแสดงเป็นแถบแนวตั้งเล็ก ๆ ชิดซ้ายของช่องวัน `dhCellNoteHtml()` → `<span class="dh-side">` ทีมละช่อง สีตามเวร (`--sq`) • ช่องวันที่มีเวรใส่คลาส `dh-on` (`dhCellHasNote(iso)`) เพื่อเว้นที่ด้านซ้าย • สไตล์ใน `<style id="v42Styles">`

## v2.42.1
- เครื่องหมายลบเก็บถาวร ไม่มีวันหมดอายุ (แอป `editLogPrune()` / `mergeVehicleChecks()` / `mergeLeaves()` • Apps Script v4 `mergeLog_()` / `pruneLog_()`) — ข้อมูลอยู่จนกว่าผู้ดูแลจะกดลบ ห้ามเพิ่มการล้างข้อมูลตามอายุ • แอปต้องการ Apps Script v4 (`GS_VER_NEED = 4`)

## v2.43.0
- เช็คยอดกำลังพล: แตะยอด "คงเหลือ" → หน้าต่างดูแบบเร็วว่าเหลือใครบ้าง `rsRemainOpen(date, scope)` (scope = `'all'` / `'hl'` เวร High + Low / รหัสทีม `A`–`D` / `HQ`) • ข้อมูล `rsRemainData()` (ใช้ `rsGroups()` + `rsEntriesOn()` เหมือนการนับยอด) • วาด `rsRemainRender()` / คัดลอก `rsRemainCopy()` (modal type `rsRemain`, ซ่อนปุ่มบันทึก)
- จุดที่กดได้: ช่องสรุป `rsTileHtml(..., act)` • ตัวเลขในตาราง `rsRmNumHtml(val, date, scope)` • การ์ดทีม • `rsDutyReadyHtml()` (ยอดรวม H+L / "เหลือ x/y" ของแต่ละทีม) • การ์ดหน้าแรก `homeRosterHtml()` • สไตล์ใน `<style id="v43Styles">`

## v2.44.0 — รายการเบิก-ยืม (เมนูหลัก หมวด 6 บนหน้าแรก)
- หน้า `borrow` (รายการเบิก-ยืมทั้งหมด + ยังไม่คืน) / `borrow_list` (`params.id` = หมวด) • โค้ดอยู่ใน `<script>` "v2.44.0: รายการเบิก-ยืม" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v44Styles">`
- ข้อมูล: `db.borrowLists` (หมวด "เบิกยืมอะไร": `name`, `icon`, `defLoc`, `note`, `order`, `rowOrder` = ลำดับอุปกรณ์ที่จัดเอง) • `db.borrows` (อุปกรณ์: `serial`, `borrowDate`, `returnDate`, `pid` / `name` / `ext` + `unit` (นอกหน่วย), `location`, `note`, `returned`, `returnedOn`, `returnedBy(Pid)`, `receivedBy(Pid)`, `returnNote`, `hist`)
- ทุกรายการมี `createdAt/By`, `updatedAt/By/Dev` (ISO) → รวมกับ Sheet ด้วย `mergeLeaves()` • ลบ = `deleted: true` (`bwTomb()`) ห้ามลบออกจากอาร์เรย์ • อ่านข้อมูลผ่าน `bwLists()` / `bwRecs(listId)` / `bwAllRecs()` (กรองรายการที่ลบแล้ว)
- ผู้แก้ไขของเครื่อง: `editEditorName()` / `editEditorSet()` (`localStorage.hanuman_editor_name`) • ตั้งชื่อ `editEditorPick(cb)` (ป๊อปอัพ `#bwPop` ซ้อนบนฟอร์มได้) • `editTrack()` เก็บ `editLog.s[ส่วน].who` และ `editLog.d = 'ชื่อ | เครื่อง'` (แสดงด้วย `editDTxt()`) • `bwNeedEditor(cb)` เรียก cb ทันที (v2.45.0 ไม่ถามชื่อก่อนบันทึกแล้ว)
- ช่องเลือกบุคคล `bwPfHtml(prefix, {pid,name,ext,unit}, {ext, add})` / อ่านค่า `bwPfVal(prefix)` — ค้นจากกำลังพล + ชื่อที่เคยใช้ + พิมพ์ชื่อใหม่ (เลือกเพิ่มเข้าข้อมูลกำลังพลได้ `bwAddPersonnel()`)
- คืน: ติ๊กช่อง → `bwOpenReturn(id)` (ผู้คืน / ผู้รับคืน / วันที่ / คืนพร้อมกันหลายรายการของผู้เบิกเดียวกัน) • ติ๊กซ้ำ = ยกเลิกสถานะคืน `bwUndoReturn()`
- แสดงผล `bwUi.view` = `detail` / `compact` / `quick` + ตัวกรอง `bwUi.filter` (`localStorage.hanuman_bw_ui`) • วาดผลใน `bwRefreshResults()` (ค้นหาไม่วาดทั้งหน้า) • โหมดจัดการ `bwManageOn` (เลื่อน `bwRecMove` / `bwListMove`, เรียง `bwRecSort`)
- นำเข้า: `bwOpenImport(listId)` — ลากวาง / เลือกไฟล์ (Excel ผ่าน SheetJS `PZ_CDN.xlsx`, CSV / TXT รองรับ UTF-8 และ windows-874) หรือวางข้อความ → `bwImpRows()` (หาหัวตาราง `BW_HEAD` / แยกจากลักษณะข้อมูล `bwFromCells()` / ข้อความอิสระ `bwFromFree()`) → ตารางตรวจทานก่อนนำเข้า • วันที่ `bwParseDate()` รองรับ พ.ศ. / ค.ศ. / ชื่อเดือนไทย
- Apps Script ไม่ต้องแก้ (เก็บทุกส่วนของ db อยู่แล้ว / v3 รวมทีละรายการตาม `updatedAt`)

## v2.45.0 — รายการเบิก-ยืม ดูง่ายขึ้น / ติ๊กหลายรายการ / ไม่บังคับใส่ข้อมูล
- หน้ารายการ: ตัวกรองเป็นชิป `bwChipHtml()` (แทนช่องตัวเลขใหญ่) • ตารางละเอียดเหลือ ติ๊ก / # / หมายเลข / ผู้เบิก / วันที่เบิก / การคืน (`bwDueHtml()`) / ที่เก็บ·หมายเหตุ (แสดงเมื่อมีข้อมูล) — v2.46.0 เปลี่ยนเป็น สถานะ `bwStatusCellHtml()` + ปุ่มการคืน • ปุ่มนำเข้า / คัดลอก / ส่งออก / จัดการ / แก้ไขชื่อ / ผู้แก้ไข รวมใน "เพิ่มเติม" `bwMoreMenu(id)` • สไตล์ใน `<style id="v45Styles">`
- ติ๊กเลือกหลายรายการ: `bwSel` (Set) → แถบล่าง `#bwSelBar` วาดใน `bwSelSync()` (เรียกจาก `render()` ด้วย — ออกจากหน้าเบิก-ยืม = ล้างที่เลือก) • ติ๊ก = `bwSelToggle(id)` / ทาสี `bwSelPaint(id)` (แถวต้องมี `data-bw-id`) • เลือกทั้งหมด `bwSelAllToggle()` จาก `bwSelPool` (ยังไม่คืนที่แสดงอยู่) • บันทึกคืนหลายรายการ `bwOpenReturn([ids])` (modal context `ids`) / ยกเลิกคืน `bwSelUndo()` • Esc = ล้างที่เลือก
- ไม่บังคับใส่ข้อมูล: หมายเลขเครื่อง / ผู้เบิก / ผู้คืน / ผู้รับคืน / ชื่อหมวด เว้นว่างได้ (ผู้คืนว่าง = ผู้เบิก • ชื่อหมวดว่าง = ตั้งอัตโนมัติ) • นำเข้าแถวที่ไม่มีหมายเลขได้ • ไม่ถามชื่อผู้แก้ไขก่อนบันทึก

## v2.46.0 — รายการเบิก-ยืม: เรียงลำดับ / การคืนแบบปุ่ม
- เรียงลำดับ: `bwUi.sort` (`BW_SORTS`: manual / serial / name / borrow / due / status / ret / edit) + `bwUi.dir` (`asc` / `desc`) เก็บใน `localStorage.hanuman_bw_ui` • `bwSortRecs(recs, sort, dir)` (ค่าว่างอยู่ท้ายเสมอ) • ตัวเลือก `bwSortHtml('list' | 'all')` + ชื่อทิศทาง `BW_DIR_TXT` • หัวตารางกดเรียงได้ `bwThHtml()` → `bwSortBy()` • โหมดจัดการ = ลำดับที่จัดไว้เสมอ (เลื่อนตำแหน่งได้) • หน้ารวม "ยังไม่คืน": manual = เกินกำหนด / ใกล้ครบกำหนดก่อน • คัดลอก / ส่งออกตามลำดับที่แสดง (`bwLastVis`)
- การคืน: ไม่มีช่องติ๊กแล้ว — ปุ่มต่อแถว `bwRetBtnHtml(r)` (ยังไม่คืน = "รับคืน" → `bwOpenReturn(id)` • คืนแล้ว = "ข้อมูลคืน" → `bwRetInfo(id)` ดูรายละเอียด / ยกเลิกคืน / เบิกอีกครั้ง) • ตารางคอลัมน์ "สถานะ" `bwStatusCellHtml()` (ป้าย + รายละเอียด)
- เลือกหลายรายการ: `bwSelMode` — กด "เลือกหลายรายการ" `bwSelModeToggle()` จึงแสดงช่องเลือก `bwPickHtml()` (เลือกเฉย ๆ ไม่ใช่สถานะคืน) + แถบล่าง `#bwSelBar` (เลือกยังไม่คืนทั้งหมด / บันทึกคืน / ยกเลิกคืน) • Esc / ✕ / เปลี่ยนหน้า = ออกจากโหมด
- ฟอร์มแก้ไข: สถานะการคืนเป็นปุ่มสลับ "ยังไม่คืน | คืนแล้ว" `bwfSetRet()` (ยังเก็บค่าใน `#bw_returned`) • สไตล์ใน `<style id="v46Styles">`

## v2.47.0 — รายการเบิก-ยืม: หน้าตามืออาชีพ / คอลัมน์ "สถานะ" / พิมพ์รายงาน
- ตารางละเอียด (`bw-tbl-c`): หัวตารางและข้อมูลอยู่กึ่งกลาง (ยกเว้นที่เก็บ/หมายเหตุ) • คอลัมน์ ลำดับ / หมายเลขเครื่อง / ผู้เบิก / วันที่เบิก / กำหนดคืน·วันที่คืน `bwDueCellHtml()` (sort `due`) / ที่เก็บ·หมายเหตุ / **สถานะ** (แทน "การคืน" — sort `status`, โหมดจัดการเพิ่มคอลัมน์ "จัดการ") • แถบท้ายตาราง `bwFootHtml()`
- ปุ่มสถานะ `bwStatusBtnHtml(r, today, sm)` = [ป้ายสถานะ | รับคืน] (ยังไม่คืน/เกินกำหนด → `bwOpenReturn`) • [คืนแล้ว | ⓘ] → `bwRetInfo` — ใช้ทั้งตารางและแบบย่อ (แทน `bwRetBtnHtml` / `bwStatusCellHtml` ที่ลบแล้ว)
- หน้ารายการ: แผงเครื่องมือ `.bw-tb` (แถว 1 ตัวกรอง + รูปแบบ • แถว 2 ค้นหา + เรียง + เลือกหลายรายการ) • แถบความคืบหน้าการคืนบนหัว `bwProgHtml(C)` (`bwHeroHtml(..., extra)`) • ปุ่ม "เพิ่มอุปกรณ์" (เดิม "เบิกอุปกรณ์")
- หน้ารวม "ยังไม่คืน": เรียงตามสถานะได้ (ตัด `ret` อย่างเดียว) • ลำดับเร่งด่วน `bwUrgentSort()` (ใช้กับคัดลอก / พิมพ์ด้วย)
- พิมพ์ / บันทึก PDF: `bwPrintDoc(title, sub, [{name, recs}])` (iframe, A4 แนวนอน, สรุปยอด + ช่องลงชื่อ) • `bwPrintList(id)` (ตามตัวกรอง/การเรียงที่แสดง — เมนู "เพิ่มเติม") • `bwPrintOutstanding()` (ปุ่ม "พิมพ์" หน้ารวม)
- สไตล์ใน `<style id="v47Styles">` • แก้ `<style id="v44Styles">` ที่ไม่มี `</style>` ปิด (กฎแรกของ v45 หายไป)

## v2.48.0 — รายการเบิก-ยืม: ประวัติการเบิก-ยืม / คืนแล้วไม่แสดงผู้เบิก
- ข้อมูลใหม่ `db.borrowLog` (ประวัติ — หนึ่งรายการต่อการเบิกหนึ่งครั้งที่คืนแล้ว: ฟิลด์เดียวกับ `borrows` + `recId`, `returned: true`) • รวมกับ Sheet ด้วย `mergeLeaves()` • ลบ = `deleted: true` (ห้ามลบออกจากอาร์เรย์) • Apps Script ไม่ต้องแก้
- คืน → `bwLogSync(r)` สร้าง / ปรับประวัติ (เก็บรหัสใน `r.logId`) • ยกเลิกคืน → `bwLogDrop(r)` • แก้ไขฟอร์มสถานะคืนก็เรียกสองตัวนี้ • ฟิลด์การคืน `BW_RET_KEYS`
- เบิกอีกครั้ง `bwReBorrow(id)` = ใช้แถวอุปกรณ์เดิม (`bwOpenRec(id, { _re: true })` → modal context `re`) — ครั้งก่อนเก็บใน `borrowLog` (เดิมสร้างแถวใหม่ซ้ำหมายเลข) • เพิ่มอุปกรณ์ด้วยหมายเลขที่มีแถวคืนแล้ว → ปุ่ม "เบิกจากรายการเดิม" ใน `bwSerialCheck()`
- อ่านประวัติผ่าน `bwLoans()` = ประวัติ (`_k` = `'l:' + id`) + ที่ยังยืมอยู่ + รายการคืนแล้วรุ่นเก่าที่ไม่มี `logId` (`'r:' + id`) • อุปกรณ์เดียวกัน `bwDevKey()` (หมวด + หมายเลข) • เรียง `bwLoanSort` • คืนช้า `bwLoanLate()`
- คืนแล้ว = ไม่แสดงชื่อผู้เบิก: `bwWhoHtml(r)` แสดง "—" (`{ show: true }` = แสดง ใช้ในหน้าประวัติ) • ค้นหา / เรียงตามชื่อ / คัดลอก / พิมพ์ / ค้นหาทั่วระบบ ไม่ใช้ชื่อผู้เบิกของรายการที่คืนแล้ว
- ช่องกำหนดคืน / วันที่คืน (คืนแล้ว): วันที่คืน • ช้ากว่ากำหนด • ผู้คืน • ผู้รับคืน คนละบรรทัด `bwRetLinesHtml(r)` (ใช้ทั้งตาราง / แบบย่อ / ประวัติ)
- หน้า `borrow_hist` (`renderBorrowHist`) — params `listId` (เปิดที่หมวด) / `devOf` (`_k` → เฉพาะอุปกรณ์เครื่องนั้น) • ตัวกรอง `bwH` (หมวด / สถานะ `BW_H_ST` / เดือน / คำค้น / อุปกรณ์) ตั้งใหม่ทุกครั้งที่ navigate • ผลแยกตามเดือน `bwHRefresh()` • รายละเอียด + ไทม์ไลน์เครื่อง `bwLoanInfo(k)` • พิมพ์ `bwHPrint()` (`bwPrintDoc(..., { hist: true })`) / คัดลอก `bwHCopy()` / CSV `bwHCsv()` • ลบประวัติ `bwLogDelete(id)`
- ทางเข้า: ปุ่ม "ประวัติ" บนหัวหน้ารวม / หน้ารายการ • เมนูลัดหน้ารวม `bwQuickMenuHtml()` • เมนู "เพิ่มเติม" แบ่งหมวด (`.bwp-mg`) • ข้อมูลคืน `bwRetInfo` → "ประวัติเครื่องนี้" • `MNU_ITEMS.borrow_hist` (เลือกเป็นเมนูลัดได้) • สไตล์ใน `<style id="v48Styles">`

## v2.49.0 — รายงานผู้บังคับบัญชา ข้อ 7 ตามช่วงเวลาข้อ 3
- วันที่ของหัวหน้าชุด ชุดที่ 1 = `cmdLeaderFirstIso()`: ช่วง 07.00 – 19.00 น. (ถึงวันที่ = ในวันที่) → วันเดียวกัน • ช่วง 07.00 – 07.00 น. (ถึงวันที่ > ในวันที่) → วันถัดไป • ชุดที่ 2 = วันถัดจากชุดที่ 1
- เปลี่ยนช่วงเวลา / ถึงวันที่ / ในวันที่ → `syncCmdLeaderDates()` (ดึงชื่อจากเวร ว.5 ใหม่เฉพาะเมื่อวันที่เปลี่ยน) • ข้อมูลเดิมที่ยังใช้วันเดียวกันในช่วงข้ามคืน ปรับครั้งเดียวด้วย `cmdFixLegacyLeaders()` (ธง `leaderRule: 2` เก็บใน meta ของยอดรายวัน)

## v2.50.0 — เบิก / ยืม (ส่วนเจ้าหน้าที่) • รายละเอียดการเบิกยืม (ผู้ดูแลระบบ)
- เจ้าหน้าที่: การ์ด "เบิก / ยืม" บนหน้าหลัก (`lnStaffCardHtml()`) → หน้า `loan_menu` (เมนูใหญ่ 4 ปุ่ม + รายการที่ยังไม่คืน) → ฟอร์ม `loan_form` (`params.k` = `vout` เบิกรถ / `vin` คืนรถ / `rout` เบิกวิทยุ / `rin` คืนวิทยุ — `LN_FORMS`) • เปิดฟอร์มด้วย `lnGo(k, เลือกไว้)` • อยู่ใน `STAFF_PAGES`
- รถ: ข้อมูลรถจาก `db.vehicles` • การเบิก `db.vehicleLoans` (`borrowDate/Time`, `mileOut`, `purpose`, `returnedOn/Time`, `returnedBy`, `mileIn`, `returnNote`) — รถที่เบิกอยู่ `lnVOpen(vid)` เป็นสีเทากดไม่ได้ • เลขไมล์ส่งเข้า `vehLatestMileage()`
- วิทยุ: ใช้หมวด "วิทยุสื่อสาร" ของรายการเบิก-ยืม (`lnRadioList()` / `lnRadios()`) — เบิก `lnRadioBorrow()` / คืน `lnRadioReturn()` บนแถวเดิม (ครั้งก่อนเก็บใน `borrowLog`) • เครื่องว่าง `lnRAvail(r)` = คืนแล้ว หรือไม่มีผู้เบิก/วันที่เบิก (`lnRBlank`) • ฟิลด์ใหม่ `borrowTime` / `returnedTime` / `loanNote` (อยู่ใน `BW_LOG_KEYS` / `BW_RET_KEYS`) • `bwLoans()` ข้ามแถวว่าง
- มีปัญหา = ป๊อปอัพ "รับทราบ / ยอมรับ" ก่อนเลือก (`lnProblems(kind, id)`: สถานะรถ / `vehAlerts()` / แจ้งปัญหา `db.loanIssues` → `lnIssueOf(dev)` / `lnIssueSet(dev, text)`, dev = `v:<รหัสรถ>` | `r:<รหัสแถว>`) • คืนแล้วแจ้งปัญหาได้
- ผู้เบิก / ผู้คืน จำเป็นต้องกรอก (`bwPfHtml('lnp')` — กำลังพลทั้งหมด + นายตำรวจ + เพิ่มชื่อใหม่) • วันที่ใช้ `thaiDateBtnHtml` • เวลาอัจฉริยะ `lnTimeHtml(id)` / `lnParseTime()` (1430, 14.30, บ่าย 2 โมงครึ่ง, 2 ทุ่ม, ตี 3, 2pm ฯลฯ — ค่าเริ่มต้นเดินตามเวลาปัจจุบันจนกว่าจะแก้)
- ผู้ดูแลระบบ: `MNU_ITEMS.loan_admin` (หมวด 7) → หน้า `loan_admin` — แท็บประเภท / ตัวกรองสถานะ / เดือน / ค้นหา (`lnA`, `localStorage.hanuman_ln_ui`) • มุมมอง ตาราง / การ์ด / ตามวัน / สถานะอุปกรณ์ (`LN_VIEWS`) • ข้อมูลรวม `lnItems()` (k = `v:` รถ / `r:` `l:` วิทยุ) • รายละเอียด `lnInfo(k)` • เพิ่ม / แก้ไข `lnEdit(k)` (modal `lnEdit` → `lnSubmitEdit()`) • ลบ `lnDelAsk(k)` (deleted / ล้างแถววิทยุ `lnRadioClear`) • พิมพ์ `lnPrint()` / คัดลอก `lnCopy()` • สไตล์ใน `<style id="v50Styles">`
- รวมกับ Sheet: `vehicleLoans` / `loanIssues` ด้วย `mergeLeaves()` — Apps Script ไม่ต้องแก้

## v2.51.0 — ซิงค์เร็วขึ้น: ส่ง / ดึงเฉพาะส่วนที่เปลี่ยน (Apps Script v5, `GS_VER_NEED = 5`)
- Apps Script v5: `getAll&since=<rev>` → ไม่เปลี่ยน = `{ same: true }` (ตรวจจาก Script Properties `hm_rev` / `hm_rows` / `hm_sheet` = ลายเซ็นแผ่นงานกำลังพล+ยานพาหนะ `sheetSig_()` ไม่อ่านฐานข้อมูล) • เปลี่ยน = `{ part: true, data: เฉพาะส่วนที่เปลี่ยน }` จาก `meta.secRev[ส่วน]` (`changedSince_()`, ใช้ได้เมื่อ since ≥ `meta.secBase`)
- `syncPart` = แอปส่งเฉพาะส่วนที่แก้ (ส่วนอื่นใช้ของใน Sheet) • `needFull` เมื่อระบุไม่ได้ → แอปส่งทั้งหมด • `delta: 1` = ตอบกลับเฉพาะส่วนที่ต่างจากที่แอปมี • แอปเก่า (ไม่มี delta) ได้ข้อมูลทั้งหมดเหมือนเดิม
- `writeStore_()` เรียงส่วนที่เปลี่ยนล่าสุดไว้ท้าย แล้วเขียนเฉพาะแถวตั้งแต่จุดแรกที่ต่าง • `mergeSheet_()` / `exportSheets_()` เขียนแผ่นงานเมื่อข้อมูลเปลี่ยนเท่านั้น (`sameRows_()` / `meta.exp`)
- แอป: ฐานการซิงค์ `localStorage.hanuman_sync_base = { u, rev, h: { ส่วน: ลายเซ็น }, f }` (`syncBaseGet()` ใช้ได้เมื่อ URL / rev ตรง + Apps Script ≥ 5 + เก็บ `hanuman_db` ได้ (`_dbPersistFail`)) • ลายเซ็นส่วน `secHash()` (จำค่าเดิม) • ดึงทั้งหมดอย่างน้อยวันละครั้ง (`SYNC_FULL_EVERY`) และปุ่ม "ดึงข้อมูลจาก Sheet" ในหน้าตั้งค่า (`{ full: true }`)
- `applyRemoteDB(data, { partial, quiet })` — partial: ส่วนที่ไม่ได้ส่งมาคงของในเครื่องทุกประการ และไม่นำไปตัดสิน `pendApply()` • quiet: `liveRender(keys)` วาดใหม่เฉพาะเมื่อหน้าที่เปิดใช้ส่วนนั้น (`livePageUses()` จาก `EDIT_PAGE_SECS`) และรอผู้ใช้ว่าง (`liveUiBusy()`: ป๊อปอัพ `LIVE_POPS` / กำลังพิมพ์ / แตะ-เลื่อนใน 2.5 วิ / โหมดจัดการ / ฟอร์มที่กรอกค้าง `liveDraftOnPage()` + `LIVE_FORM_PAGES`) แล้วคงตำแหน่งเลื่อน
- อัปเดตเบื้องหลัง `liveTick()` (ทุก 5 วิ ตรวจตาม `LIVE_EVERY`: ผู้ดูแล 15 วิ / เจ้าหน้าที่ 60 วิ) เฉพาะเมื่อมีฐานการซิงค์ เปิดหน้าแอปอยู่ ไม่มีข้อมูลค้างส่ง • กลับมาที่แอป ตรวจเมื่อห่างเกิน 15 วิ • `vcReconcile()` ใช้ since แทนการโหลดทั้งหมด
- แก้บัค: ส่งขึ้นแล้ว Sheet มีข้อมูลใหม่แต่ในเครื่องแก้ไขระหว่างส่ง → ไม่เลื่อน `hanuman_rev` (เดิมเลื่อน ทำให้รอบถัดไปส่งทับข้อมูลเครื่องอื่นได้)
- ทดสอบ Code.gs ด้วย mock SpreadsheetApp ใน Node ได้ (โหลดไฟล์ด้วย `vm` แล้วเรียก `handle_()`)

## v2.52.0 — การคืนรถ / วิทยุ ต้องให้ผู้ดูแลระบบรับทราบ
- เจ้าหน้าที่กดคืน (`lnSubmit`, ไม่ใช่ admin) = แจ้งคืน: เก็บคำขอ `retReq = { for, date, time, by, byPid, km?, note, issue?, at, dev }` บนรายการ (`vehicleLoans` / แถววิทยุใน `borrows`) — ยัง `returned: false` (นับเป็นเบิกอยู่ เลือกเบิก / คืนซ้ำไม่ได้) • `retReq.for = lnReqSig(x)` (วันที่/เวลาเบิก + ผู้เบิก) คำขอของการเบิกครั้งก่อนไม่นับ
- อ่านสถานะ: `lnPend(x)` (รอรับทราบ) / `lnRej(x)` (ผู้ดูแลไม่รับการคืน `retRej`) / `lnSt(x)` = `out` / `wait` / `back` • รายการรอ `lnPendList()` • `lnCounts().wait`
- ผู้ดูแลระบบ: `lnAckOpen(k)` (ตรวจสอบ) → `lnAckDo(k)` → `lnAckApply(k)` คืนสำเร็จ (`ackAt` / `ackBy` / `ackDev` / `retReqAt`, ผู้รับคืน = ผู้รับทราบ) • รับทราบทั้งหมด `lnAckAllAsk()` • ไม่รับ `lnAckRejectAsk()` / `lnAckReject()` • แก้ไขก่อนรับทราบ = `lnEdit(k, { ret: 1 })` (เติมข้อมูลจากคำขอ บันทึก = รับทราบ) • ผู้ดูแลคืนเอง (ฟอร์ม / แก้ไข) = รับทราบในตัว
- เจ้าหน้าที่ดู / ยกเลิกการแจ้งคืน `lnReqInfo(k)` / `lnReqCancel(k)` • แจ้งเตือนผู้ดูแล `lnAckSync()` (หลัง `render()` + ทุก 4 วิ): กระดิ่ง `#hdrLnBell` บนหัวแอป + ป๊อปอัพ `#lnAckToast` เมื่อมีคำขอใหม่ (เคยแจ้งแล้วเก็บใน `localStorage.hanuman_ln_seen`) → `lnAckGo()` • แผง `lnAckPanelHtml()` บนหน้า `loan_admin` • ตัวกรอง `lnA.st = 'wait'`
- ฟิลด์ใหม่อยู่ใน `BW_RET_KEYS` (ล้างเมื่อเบิกใหม่ / ยกเลิกคืน) และ `ackAt` / `ackBy` / `retReqAt` ใน `BW_LOG_KEYS` • หน้าเบิก-ยืม: แถววิทยุที่รอรับทราบ → ปุ่ม `bw-sx s-wait` • สไตล์ใน `<style id="v52Styles">` • Apps Script ไม่ต้องแก้

## v2.53.0 — ศูนย์แจ้งเตือน (ผู้ดูแลระบบ): กระดิ่ง + ตัวเลขบนหัวแอป
- โค้ดอยู่ใน `<script>` "v2.53.0: ศูนย์แจ้งเตือน" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v53Styles">`
- กระดิ่ง `#hdrBell` (แทน `#hdrLnBell` ของ v2.52.0) แสดงตลอดสำหรับผู้ดูแลระบบ — ตัวเลข = จำนวนรายการที่ต้องดำเนินการ (`ntfItems()`) + `navigator.setAppBadge` • เจ้าหน้าที่ไม่เห็น
- `ntfSync()` เรียกหลัง `render()` (ผ่าน `lnAckSync()` ที่เหลือเป็นตัวเรียกต่อ) และทุก 4 วิ • แผง `#ntfPanel` (`ntfOpen()` / `ntfClose()` / `ntfRender()`, คลิกนอกแผง / Esc = ปิด) • ป๊อปอัพรายการใหม่ `#ntfToast` (`ntfToast()`, เคยแจ้งแล้วเก็บใน `localStorage.hanuman_ntf_seen` — ครั้งแรกจำไว้เฉย ๆ ไม่แจ้ง)
- ประเภท `NTF_SRC` (เพิ่มประเภทใหม่: เพิ่มใน `NTF_SRC` + `ntfItems()` + `ntfDo()`):
  - `ret` แจ้งคืนรถ / วิทยุ รอรับทราบ (`lnPendList()`) → ตรวจสอบ `lnAckOpen` / รับทราบ `lnAckDo`
  - `iss` แจ้งปัญหาอุปกรณ์จากเจ้าหน้าที่ (`ntfIssOpen()`: `db.loanIssues` ที่ยังไม่แก้ `role !== 'admin'` ไม่มี `ack.at`) → รับทราบ `ntfIssAck()` (ปัญหายังแสดงที่อุปกรณ์จนกด "แก้ไขแล้ว") / แก้ไข `lnIssueEdit` • `lnIssueSet()` เก็บ `role` ผู้แจ้งแล้ว
  - `vc` ผลตรวจสภาพรถครั้งล่าสุดของแต่ละคันที่ไม่ใช่ `ready` (เจ้าหน้าที่ตรวจ `by !== 'admin'`, ไม่เกิน `NTF_VC_DAYS` วัน) ที่ยังไม่รับทราบ (`ack.sig === vcAckSig(r)`) → ดูผล `openVcDetail` / รับทราบ `ntfVcAck()`
- การรับทราบเก็บบนรายการ `ack = { at, by, dev }` + `updatedAt` ใหม่ → ซิงค์ผ่าน `mergeLeaves()` / `mergeVehicleChecks()` ตามปกติ • รับทราบทั้งหมดต่อประเภท `ntfAckAllAsk(t)` • Apps Script ไม่ต้องแก้

## v2.54.0 — ข้อมูลกำลังพลทั้งหมด (ฝั่งเจ้าหน้าที่)
- หน้าหลักเจ้าหน้าที่มีการ์ด "ข้อมูลกำลังพลทั้งหมด" → `personnel_list` (filter `all`) • อยู่ใน `STAFF_PAGES` • เจ้าหน้าที่เปิด filter อื่น (ทีม / นายตำรวจ) = บังคับเป็น `all` ใน `render()`
- ดูอย่างเดียว: `personnelStaffRO()` ซ่อนปุ่มเพิ่ม / ดึงข้อมูล / เลือกหลายรายการ และคอลัมน์ "จัดการ" (แก้ไข / ลบ) • breadcrumb กลับหน้าหลักเจ้าหน้าที่

## v2.55.0 — ส่วนพัสดุ (ผู้ดูแลระบบ): รวมรายการเบิก-ยืม + รายละเอียดการเบิกยืม • คลังอาวุธ • ประวัติการดำเนินการ • สำรองข้อมูล
- โค้ดอยู่ใน `<script>` "v2.55.0: ส่วนพัสดุ" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v55Styles">`
- เมนูหน้าแรก: `MNU_ITEMS.supply` (หมวด 6) แทน `borrow` / `loan_admin` → หน้า `supply` (`renderSupply`) = ยอดสรุป + เมนู `MNU_PAGES.supply` (borrow / loan_admin / armory / borrow_hist / sup_log / sup_backup — จัดเรียง / ซ่อน / ปักหมุดได้, `MNU_ROUTE_LIST.supply`) • breadcrumb ของหน้าเบิก-ยืม / รายละเอียดการเบิกยืม / ประวัติ มี "ส่วนพัสดุ" คั่น
- คลังอาวุธ (หน้า `armory`): `db.armTypes` (ประเภท) / `db.armItems` (รายการ: `total` / `out` หรือ `useSerial` + `serials: [{ sn, out, who, whoPid, at, note }]`) — อ่านผ่าน `armTypes()` / `armItemsAll()` / `armTotal()` / `armOut()` / `armLeft()` • ลบ = `deleted: true` • รวมกับ Sheet ด้วย `mergeLeaves()` (Apps Script ไม่ต้องแก้)
  - แสดงผล `armUi.view` = `group` (แยกประเภท) / `all` (รวม) / `type` (เลือกประเภท `armUi.types`) • ตัวกรอง `ARM_FILTERS` • เรียง `ARM_SORTS` (`out` = รายการเบิกขึ้นก่อน) • `localStorage.hanuman_arm_ui`
  - ฟอร์ม `armEditItem()` (modal `armItem`) — เพิ่ม/ลดจำนวน, เลือกใส่เลขประจำอุปกรณ์, อัปโหลดไฟล์ `armSnFile()` (Excel ผ่าน SheetJS / CSV / TXT → `armSnFromRows()` หาคอลัมน์ หมายเลข/Serial อัตโนมัติ) • เบิก / คืน `armMoveOpen(id, 'out'|'in')` (modal `armMove`) • ประเภท `armEditType()` (modal `armType`) • บันทึกผ่าน `armModalSubmit()` (handleModalSave ส่ง type ที่ขึ้นต้น `arm` / `sup`)
  - สรุปยอด `armSumOpen()` — เลือกประเภท `armXpSel` + ตัวเลือก `XP_OPT_DEFS.armx` → ภาพ `armXpImage()` / PDF `armXpPdf()` / ข้อความ LINE `armXpText()` / แชร์ `armXpShare()`
- ประวัติการดำเนินการ `db.supplyLog` (หน้า `sup_log`): อุปกรณ์ / วิทยุ / รถ บันทึกอัตโนมัติจาก `supTrack()` ใน `saveDB()` (เทียบสถานะ `supSig()` ของ `borrows` / `vehicleLoans` → `supDiff()`: เบิก / คืน / แจ้งคืน / ไม่รับการคืน / ยกเลิก / แก้ไข / ลบ) — ไม่ต้องเรียกเองในฟังก์ชันเบิก-คืนใหม่ • คลังอาวุธบันทึกเองด้วย `supLogAdd()` • `editSnapReset()` เรียก `supSnapReset()` (ข้อมูลจาก Sheet ไม่นับ) • ข้อมูลเดิมนำเข้าครั้งเดียวต่อเครื่อง `supSeed()` (รหัสคงที่ `sls_`) • **เก็บถาวรจนกว่าผู้ดูแลจะลบ** (`supLogTomb()`) ห้ามเพิ่มการล้างตามอายุ
- สำรองข้อมูล `supBackupOpen()`: ไฟล์ .html เปิดดูได้เอง (`supViewerDoc()` ฝัง JSON + `supViewerMain` — ฟังก์ชันนี้ต้องไม่อ้างอิงตัวแปรภายนอก) / .json / CSV • เปิดไฟล์สำรอง `supBackupFile()` (ดูใน iframe + รวมกลับ `supBackupMergeAsk()` ด้วย `mergeLeaves`)

## v2.56.0 — คลังอาวุธ: ตารางบัญชีคุมยอด / ฟอร์มกระชับ / ส่งออกรวมในหน้าต่างเดียว
- หน้า `armory`: ตารางเดียว `.arl` (แถวตาม grid — จอ ≥ 900px คอลัมน์ ลำดับ / รายการ / ยอดทั้งหมด / เบิก / คงเหลือ / สถานะ / ดำเนินการ ตรงกันทุกแถว • จอแคบ = 2 บรรทัดต่อรายการ) • หัวตาราง `armHeadRowHtml()` • แถวประเภท `armGroupRowHtml()` (ยอดรวมของประเภท, id `arm-sec-<id>`) • แถวรายการ `armRowHtml()` (id `arm-row-<id>`) • ยอดรวมทั้งสิ้น `armTotalRowHtml()` • ตัวเลข `armNumsHtml()` (`.c-nums` = `display: contents` บนจอกว้าง) • สถานะ `armStOf(it)` (full / out / empty / none) • สรุปบนหัว `.arl-kpi` • ปุ่ม "จัดลำดับ" = `armManage`
- ฟอร์มรายการ / ประเภท แบ่งหัวข้อ `.armf-sec` / `.armf-h` • ประเภท: รายการที่ใช้บ่อย `armTypeSugHtml(prefix)` / `armTypeSugPick()` • ไอคอน `armIconsHtml(prefix, ic)` / `armIconPick()` • สร้างประเภท `armTypeCreate()` • ชื่อซ้ำ `armTypeDup()` • เพิ่มประเภทด่วนจากฟอร์มรายการ `armTypeQuick()` → `armTypeQuickSave()` (ป๊อปอัพ `#bwPop` ซ้อนบนฟอร์ม เลือกให้ใน `#arm_type`) • หน่วยนับตามชื่อ `armNameHint()` (เฉพาะรายการใหม่ ที่ยังไม่แก้หน่วยเอง)
- สรุปยอด / ส่งออก `armSumOpen()`: ขอบเขต (ประเภท `armXpSel` + ตัวเลือก `XP_OPT_DEFS.armx` แบบชิป `armXpOptsHtml()` / `armXpOpt()`) • รูปแบบ `ARM_XP_FMTS` / `armXpFmt` (`armXpFmtSet()`): `img` ภาพ (`armXpImage` / `armXpShare`) • `doc` เอกสาร A4 + ช่องลงชื่อ (`armXpPrint()` iframe พิมพ์ / `armXpPdf()` jsPDF ตัดหน้าตรงแถวที่ไม่มีตัวอักษร) • `txt` ข้อความ (`armXpText`) • `csv` Excel (`armXpCsv()` / `ARM_CSV_HEAD`) • เปลี่ยนตัวเลือก → `armXpRefresh()`
- รายงานใช้ `armDocBodyHtml(sign)` + `ARM_DOC_CSS` (คลาส `.axd`) ทั้งภาพ / ตัวอย่าง / เอกสารพิมพ์ • สไตล์หน้า / ฟอร์มใน `<style id="v56Styles">`

## v2.57.0 — รายการเบิก-ยืมรวมทุกประเภท • คลังอาวุธตารางแยกประเภท • หน้าเลขประจำอุปกรณ์ • ปุ่มอัปเดตข้อมูล • ฟอร์มเบิก / คืน 2 ขั้นตอน
- โค้ดอยู่ใน `<script>` "v2.57.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v57Styles">` (ตารางมาตรฐาน `.bwx-tbl` — จอ ≤ 760px เป็นการ์ด ใช้ `data-l` เป็นหัวข้อช่อง)
- ปุ่ม "อัปเดตข้อมูล" `#hdrSaveBtn` → `gsUpdateNow()`: ส่งข้อมูลขึ้น Sheet (`syncToGoogleSheets`) แล้วตรวจกลับ `getAll&since=rev` — แจ้ง "สำเร็จ" (`gsUpToast`) เฉพาะเมื่อ Sheet ยืนยันแล้ว (Apps Script เก่า = แจ้งว่ายืนยันผลไม่ได้) • สถานะการซิงค์ล่าสุดเก็บใน `syncState` (ตั้งใน `setSyncStatus()`)
- หน้า `borrow` (ผู้ดูแลระบบ) = ศูนย์รวม `bwxRender()` — หัวข้อตามประเภท `bwxGroups()` (วิทยุ = หมวดวิทยุ `lnRadioList()` • รถยนต์ = `vehicleLoans` • อาวุธ = คลังอาวุธ • หมวดอื่นของ `borrowLists`) กดเปิด / ปิด `bwxToggle()` • แท็บ `BWX_TABS` (`bwxSetTab`) • สถานะเก็บใน `localStorage.hanuman_bwx_ui` • ตาราง `bwxTableHtml()` ใช้ปุ่มดำเนินการเดิม (`lnActHtml` / `lnAckOpen` / `bwStatusBtnHtml` / `armMoveOpen`) • แผงรอรับทราบ `bwxAckHtml()` • โหมดจัดการหมวด (`bwManageOn`) = หน้าการ์ดหมวดแบบเดิม
- `loan_admin` ยังอยู่ (รายละเอียดรถ / วิทยุแบบเต็ม เข้าจากปุ่ม "รายละเอียดเต็ม") แต่เอาออกจากเมนูส่วนพัสดุ • `lnAckGo()` / `bwxGo(id)` ไปหน้า `borrow`
- คลังอาวุธ: แต่ละประเภทเป็นการ์ด + ตาราง ย่อ / ขยายได้ (`armUi.closed`, `armToggleOpen` / `armOpenAll` / `armJump`) • เพิ่มรายการด่วนในตาราง `armQuickAdd(typeId)` • เพิ่มประเภทในหน้า `armTypeAddInline()` (สัญลักษณ์ `armGuessIcon`) • `ARM_VIEWS` = `group` / `all` (ตัด `type`)
- แตะรายการ `armOpenItem(id)`: มีเลขประจำอุปกรณ์ → หน้า `arm_item` (`renderArmItem`, ตาราง `armSnRefresh`, เบิก / คืนทีละเลข `armSnMove` → `armMoveOpen(id, dir, sn)` เลือกเลขไว้ให้) • ไม่มีเลข → `armInfo()`
- เจ้าหน้าที่ `loan_form`: ขั้นตอนที่ 1 แตะรายการ → `lnPickDo` → `lnToDetail()` = `params.step: 'detail'` (หน้ากรอกรายละเอียด) • วิทยุเลือกหลายเครื่อง `lnF.multi` (`lnMultiToggle` / `lnAddMore` / `lnSelDrop`) • กลับไปเลือก `lnBackPick()` เก็บข้อมูลที่กรอกไว้ใน `lnF.draft` • `lnGo(k, id)` ที่เลือกไว้แล้ว = ไปหน้ากรอกรายละเอียดทันที

## v2.58.0 — หัวแอป: จัดกลุ่มปุ่มให้เป็นระเบียบ
- ลำดับ: กลุ่มซิงค์ `#hdrSyncGrp` [`#hdrSaveBtn` อัปเดตข้อมูล + สถานะสั้น `#hdrSyncSub` / `#hdrSyncSubTxt` | `#hdrSyncBtn` รีเฟรช] • โหมดจอ `.theme-seg` • กระดิ่ง `#hdrBell` (แทรกก่อน `#hdrGearBtn` ใน `ntfSync()`) • ตั้งค่า `#hdrGearBtn` • เส้นคั่น `.hdr-sep` • ผู้ใช้ `#authChip` • หน้าหลัก `#hdrHomeBtn`
- ป้ายสถานะเต็ม `#syncStatus` ซ่อนไว้ (ยังเขียนใน `setSyncStatus()` ใช้เป็น title) — สถานะสั้นใต้ปุ่มอัปเดตข้อมูลตั้งใน `setSyncStatus()` (จุดสี `st-<state>`)
- ป้ายข้อความ `.hdr-lbl` แสดงเมื่อจอ ≥ 1180px • จอ < 1024px โหมดจอเหลือปุ่มเดียว (`themeTap()` สลับวน) • จอ < 1180px จุดสถานะบนปุ่มรีเฟรช • อย่าใส่ป้ายข้อความในปุ่มที่มีคลาส `hdr-btn p-2` (ถูกบังคับกว้าง 40px → ข้อความล้นทับปุ่มอื่น) • สไตล์ใน `<style id="v58Styles">`

## v2.59.0 — คลังอาวุธ: นำเข้าไฟล์ / ข้อความแบบอัจฉริยะ • ช่องเพิ่มเติม • ส่วนพัสดุ: ลบ / ล้าง / เลือกลบการดำเนินการล่าสุด
- โค้ดอยู่ใน `<script>` "v2.59.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v59Styles">`
- ตัวแยกข้อมูล (ไม่แตะ DOM / db — ทดสอบใน Node ด้วย `vm` + SheetJS ได้): `armImpParseBook([{ name, rows }])` → `{ sheets, items, grand }` • ข้อความ `armImpFromText(text)` (แท็บ / CSV / ข้อความอิสระ "ปืน M4 82 กระบอก เบิก 16", บรรทัดหัวข้อ = ประเภท หรือชื่อรายการของเลขที่ตามมา)
  - หัวตาราง `ARM_H` (บทบาทช่อง) • แผ่นงานรายละเอียด (มีช่องหมายเลข / สถานะ / ผู้เบิก) = 1 รายการต่อแผ่นงาน (แยกตามชื่อเมื่อมีหลายรุ่นชัดเจนและไม่ตรงกับชื่อแผ่นงาน) — เลขหลัก `armImpSnPri()` • ช่องอื่น → `s.x[ชื่อช่อง]` + `it.cols` • ช่องที่ค่าเหมือนกันทุกแถว → `it.info`
  - ตัดยอด (`it.gone`): สถานะ คืน ฝอ. / จำหน่าย หรือหมายเหตุ "…ขาด" / "กก.x" — เลือกกฎที่ทำให้ยอดตรงกับ "ยอดเต็ม / เบิกใช้ / อยู่ในคลัง" ท้ายแผ่นงาน (`ARM_BLOCK_RE`)
  - แผ่นงานสรุปยอด (จำนวน / เบิก / คงเหลือ) ใช้ตรวจยอด (`it.checks`, `armImpCheckOk()`) + ข้อมูลเพิ่มเติม ของรายการที่ตรงกัน (`armImpPair()` / `armImpScore()`) — แถวที่ไม่ตรงกับรายละเอียด = `loose` (ข้ามไว้ก่อน)
  - วันที่ `armImpDate()`: เลขวันที่ Excel ปี 19xx = พ.ศ. 2 หลัก (1966 → 2566) • ปี > 2400 = พ.ศ.
  - ประเภท `ARM_CATS` (`re` = จำแนกจากชื่อ, `tre` = จับคู่กับชื่อประเภทที่มีอยู่) → `armImpTypeFor()` = `id:` / `cat:` / `name:`
- หน้า `arm_import` (`renderArmImport`, อยู่ใน `LIVE_FORM_PAGES`): อัปโหลด / ลากวาง / วางข้อความ → ตารางตรวจทานแยกประเภท (แก้ชื่อ / ประเภท / การนำเข้า new · merge · skip) → `armImpCommit()` (รายการเดิมที่เลขประจำอุปกรณ์ซ้ำ ≥ ครึ่ง หรือชื่อเดียวกัน `armImpFindExisting()` = อัปเดตสถานะตามไฟล์ ไม่ลบเลขเดิม) • บันทึกประวัติครั้งเดียว `ref: 'armImport'` • ทางเข้า: ปุ่ม "นำเข้าไฟล์ / ข้อความ" บนหัวคลังอาวุธ / เมนูเพิ่มเติม / หน้าว่าง → `armImpOpen()`
- ข้อมูลใหม่บนรายการคลังอาวุธ: `serials[].x` (ช่องเพิ่มเติม — ฟอร์มแก้ไข / เบิก-คืน ต้องคงไว้) • `cols` (ลำดับช่อง) • `info` • `gone` • `src = { file, at }` — อ่านผ่าน `armColsOf()` / `armInfoOf()` / `armGone()` • หน้า `arm_item` แสดงช่องเพิ่มเติมเป็นคอลัมน์ (ซ่อน / แสดง `armColToggle()`, เก็บใน `localStorage.hanuman_arm_cols`) + `armItemInfoHtml()` + รายการตัดยอด • อัปโหลดไฟล์ในฟอร์มรายการใช้ตัวแยกเดียวกัน (เลือกแผ่นงานที่ชื่อตรงที่สุด)
- ส่วนพัสดุ "การดำเนินการล่าสุด": `supRecentHtml()` / `supRecentActsHtml()` / `supRecentRefresh()` (`#supRecent`, `#supRecentActs`) — ลบทีละรายการ (`supLogRowHtml(x, { del: true })`) • เลือกหลายรายการ `supSel` (`supSelMode` / `supSelToggle` / `supSelAll` / `supSelDelAsk`, ใช้ในหน้า `sup_log` ด้วย `#supLogSelBar`) • ล้างทั้งหมด `supClearAllAsk()` (ยืนยัน 2 ครั้ง) • เปลี่ยนหน้า = ออกจากโหมดเลือก (ใน `render()`)

## v2.60.0 — คลังอาวุธ: แก้ไขผู้เบิก / ผู้คืน • เลือกลบหลายรายการ / ล้างทั้งหมด • ปุ่มสถานะการบันทึกขึ้น Google Sheet
- โค้ดอยู่ใน `<script>` "v2.60.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v60Styles">`
- แก้ไขผู้เบิกของเลขที่เบิกอยู่: `armWhoEdit(id, idx)` (idx = ตำแหน่งใน `armSer(it)`, modal `armWho` → `armWhoSubmit()`) — ปุ่มดินสอในช่องผู้เบิก (หน้า `arm_item`) / รายละเอียด `armInfo()` • เปลี่ยนชื่อเลขอื่นที่ผู้เบิกเดียวกันได้ • ประวัติการเบิกที่ตรงกันเปลี่ยนชื่อตาม `armLogRename()`
- แก้ไขประวัติการเบิก / คืน (`supplyLog` kind `arm`, act `borrow` / `return`): `armLogEditable(x)` / `armLogEdit(id)` (modal `armLog` → `armLogSubmit()`) — ปุ่มดินสอใน `supLogRowHtml()` (`o.edit` สำหรับแบบย่อ) • ชื่อเดิมเก็บใน `x.edited = { from, at, by }` (`armLogMark()`) แสดงเป็น "แก้ไขชื่อจาก …"
- เลือกลบหลายรายการ: `armSel = { on, ids }` — ปุ่ม "เลือกลบ" / "ล้างทั้งหมด" `armSelToolsHtml()` บนแถบเครื่องมือ • แตะแถว = `armSelToggle(id)` • เลือกทั้งประเภท `armSelType(tid)` / ทั้งหมดตามตัวกรอง `armSelAll()` • แถบล่าง `#armSelBar` (`armSelBarSync()`) • ลบ `armSelDelAsk()` (`deleted: true` + ประวัติ ref `armBulk`) • Esc / เปลี่ยนหน้า = ออกจากโหมด
- ล้างทั้งหมด `armClearAllAsk()` → `armClearAllGo()` (ยืนยัน 2 ครั้ง, เลือกลบประเภท / ประวัติคลังอาวุธด้วยได้, ประวัติ ref `armClear`) — เมนู "เพิ่มเติม" มีหมวด "ลบข้อมูล" ด้วย
- ปุ่มสถานะการบันทึก `#gsAuto` (มุมซ้ายล่าง): `setSyncStatus()` เรียก `gsAutoPaint(state)` — pending / saving = "รอบันทึก / กำลังบันทึกข้อมูล…" • saved = "บันทึกข้อมูลเสร็จแล้ว" (ซ่อนเองใน 3.5 วิ) • error / offline = ค้างไว้ แตะเพื่อลองใหม่ (`gsUpdateNow()`) • ไม่แจ้งตอนโหลดข้อมูล และซ่อนระหว่างกดปุ่ม "อัปเดตข้อมูล" (`gsUpBusy` มีป๊อปอัพของตัวเอง)

## v2.61.0 — ชื่อรายการครุภัณฑ์ • ย้อนกลับตำแหน่งเดิม • ค้นหาผู้เบิก / เลข • เจ้าหน้าที่เข้าสู่ระบบไม่ใช้รหัส • ลื่นขึ้น
- ชื่อที่แสดงของรายการคลังอาวุธ `armName(it)` = ค่า "รายการครุภัณฑ์" ใน `it.info` (`armInfoName()` / `ARM_NM_KEY`) แทนชื่อหัวเอกสาร เช่น "รายการพัสดุครุภัณฑ์" — คำนวณตอนวาด (ใช้กับข้อมูลเดิม / ที่บันทึกหรือซิงค์มาใหม่) • ตั้งชื่อเองในฟอร์มให้ต่างจากค่าใน info = `it.nameManual` (ใช้ชื่อที่ตั้ง) • แสดงชื่อรายการคลังอาวุธให้ใช้ `armName(it)` เสมอ • นำเข้าใหม่ (`armImpDetail` → `mk`) ตั้งชื่อจากช่องนี้ให้เลย
- ย้อนกลับ: `navigate()` เก็บตำแหน่งเลื่อนจอ (`y` + กล่องที่เลื่อนได้ `boxes`, `navScrollSnap()`) ไว้ในประวัติ → `goBack()` คืนตำแหน่ง (`navScrollRestore()`) + ไฮไลต์แถวรายการที่เพิ่งเปิด (จาก `arm_item`) • ปุ่ม "ย้อนกลับ" บนหน้า `arm_item` = `armBack()`
- ค้นหาผู้เบิก / เลข (`<script>` "v2.61.0" ก่อนสคริปต์จัดการเมนู): ดัชนีรวม `whoIndex()` (คลังอาวุธ — เลขประจำอุปกรณ์ / นับจำนวนใช้ประวัติเบิก−คืนต่อบุคคล • วิทยุ + รายการเบิก-ยืม `bwAllRecs()` • รถ `lnVehicles()` + `lnVOpen()`) → `whoSearch(q)` = `{ people, sns, none }` • หน้าต่าง `whoOpen(q)` / ปุ่ม `whoBtnHtml()` (คลังอาวุธ / รายการเบิก-ยืม) • สรุปในหน้า `whoInlineSync(boxId, q)` (`#armWho`, `#bwxWho`, `#supWho` + ช่องค้นหาบนหน้าส่วนพัสดุ `supWhoQ`) • คัดลอก `whoCopyAll()` / `whoCopyPerson(key)` • รายการที่คืนแล้วไม่แสดงชื่อผู้เบิก (ตามกฎ v2.48.0) • สไตล์ `.who-*` ใน `<style id="v61Styles">`
- เข้าสู่ระบบ: เจ้าหน้าที่ไม่ต้องใส่รหัส — `#authGate.auth-nopin` ซ่อนแป้นตัวเลข แสดงปุ่ม `#authStaffGo` → `authStaffLogin()` (Enter ก็ได้) • ผู้ดูแลระบบยังใช้รหัส 4 หลักเหมือนเดิม
- ลื่นขึ้น: `editStampSync()` หาชื่อเฉพาะ 2 รายการที่แสดง (เดิมทุกรายการที่ประทับเวลาเดียวกัน ~120 มิลลิวินาทีต่อการวาด) + `editItemsMemo()` • `saveDB()` เขียน localStorage แบบหน่วง `dbPersistSoon()` (เขียนทันทีเมื่อส่งขึ้น Sheet / ปิด / สลับแอป `dbPersistFlush()`) • ลายเซ็นรายการจำไว้ `editHashOf()` • `armSer()` จำผล (อาร์เรย์ + จำนวน + `dbEditSeq`) — ห้ามแก้อาร์เรย์ที่ได้จาก `armSer()` ตรง ๆ • `armNum()` ใช้ `Intl.NumberFormat` ตัวเดียว • ประวัติการดำเนินการแสดงทีละ 150 (`supLogLim`, ปุ่ม "แสดงเพิ่ม") • ตัวรับ touchmove แบบ `passive: false` ติดตั้งเฉพาะหน้าที่มีแถวลากจัดลำดับ (`tmHoldBindSync()` หลัง `render()`) — อย่าเพิ่มตัวรับ touchmove / wheel แบบ non-passive ที่ document ถาวร
- มือถือ: ช่องค้นหาในแถวแรกของแผงเครื่องมือ `.bw-tb` ไม่ยืดสูงแล้ว

## v2.62.0 — คลังอาวุธ: การ์ดประเภทแถวเดียว
- หัวการ์ดประเภท (`.armc-list .armc-h`) = แถวเดียว: ไอคอน | ชื่อ (ไม่เกิน 2 บรรทัด) + จำนวนรายการ · เบิก % | ปุ่มแก้ไข | ตัวเลข `.armc-k` (กริดคอลัมน์คงที่ ไม่มีป้ายในแถว) | ลูกศร • หัวคอลัมน์ครั้งเดียวด้านบน `.armc-lh` • แถบสัดส่วนการเบิกบางที่ขอบล่าง `.armc-pb` • ยอดรวมทั้งสิ้น `.armc-total.armc-tr` ใช้คอลัมน์เดียวกัน — ตัวเลขตรงกันได้เพราะลูกศร / `.armc-cvs` กว้างคงที่ 14px และ padding ซ้ายขวาเท่ากัน • สไตล์ใน `<style id="v62Styles">`

## v2.63.0 — เมนูหลักเรียงใหม่ / จำการจัดเมนูของแต่ละเครื่อง • เมนูมือถือกระชับ • สถานะรถ • Fleet card
- เมนูหลักเริ่มต้น `MNU_PAGES.home` = ส่วนพัสดุ → สถานะรถ (เดิม "ตารางสถานะรถ") → ข้อมูลกำลังพล (เดิม "ตารางสถานะกำลังพล") → ตารางภารกิจ → ตารางเวร → รปจ. • ลำดับหน้าแรกที่จัดไว้ก่อน v63 ล้างครั้งเดียว (`mnuNorm()`, `v < 63`) • breadcrumb ไม่มีเลขนำหน้าแล้ว
- เลข "หมวด N" / "หัวข้อ N.M" คำนวณจากลำดับที่แสดงจริง `mnuNoOf(id, list)` (หน้าย่อยใช้ตำแหน่งของเมนูแม่ `MNU_PARENT`)
- การจัดเมนูเป็นของแต่ละเครื่อง (ผู้ใช้ต้องการ — **ห้ามซิงค์ขึ้น Sheet**): `mnuSave()` เขียน localStorage (เต็ม = ลบแล้วเขียนใหม่) + สำรอง IndexedDB `hanuman_prefs` / `kv` (`mnuIdb()`) • เปิดแอปแล้วฉบับใน IndexedDB ใหม่กว่า (`at`) → ใช้ฉบับนั้นแล้ววาดใหม่ (เดิมเขียนไม่สำเร็จแบบเงียบ → เปิดใหม่กลับเป็นลำดับเดิม)
- มือถือ (< 640px): `.mnu-grid` ทุกหน้าเป็นรายการแถวเดียวในกล่องเดียว (ไอคอน | หมวด + ชื่อ | ป้าย + ลูกศร) • สไตล์ใน `<style id="v63Styles">`
- ส่วนพัสดุ: หัวหน้า `.sup-top` (ชื่อ + จัดการ + ค้นหา + ปุ่ม `.sup-qbtn` ผู้ที่เบิกอยู่) • คลังอาวุธ: ห่อหัวด้วย `.arm-top` — มือถือปุ่มหัวเป็นตาราง 3 คอลัมน์ (ป้ายสั้น `.lb-s` / ป้ายเต็ม `.lb-l`), ยอดสรุป 4 ช่องแถวเดียว, แถบเครื่องมือ: ค้นหา / เรียง + ปุ่มไอคอน (`.tb-l` ซ่อนบนมือถือ) / มุมมอง + ตัวกรอง, "ไปที่ประเภท" แถวเดียวเลื่อนได้, ตารางรายการ 2 บรรทัด
- สถานะรถ: `vehShowStatus(v)` = "ปฏิบัติภารกิจ" เมื่อมีการเบิกรถที่ยังไม่คืน (`vehLoanOf(v)` = `lnVOpen`) — ใช้แสดงผล/นับ/กรองในหน้าสถานะรถ • `vehStatusOf()` ยังเป็นสถานะที่ตั้งไว้ (ใช้กับผลตรวจ / การซ่อม — ไม่เขียนทับ) • แถบภารกิจ `vehLoanLineHtml(v)` → `vehLoanInfo(vid)` (ภารกิจ / ผู้เบิก / เวลา / ไมล์ / Fleet card) • ระหว่างเบิกเปลี่ยนสถานะด้วยตัวเลือกไม่ได้
- แก้ไขข้อมูลรถ `openVehicleModal()` มีเลขไมล์ปัจจุบัน + รายละเอียดทั้งหมด (`vehEditExtraHtml()` / `vpFieldHtml()`) → `vpSaveFromForm(v)` (คงช่องอื่นของโปรไฟล์) • เลขไมล์ที่แก้เอง `vehicleProfiles[].mileage / mileageDate / mileageAt` — `vehLatestMileage()` ไม่นำค่าที่เก่ากว่าวันที่แก้มาเทียบ (แก้ให้ลดลงได้) • ฟอร์มรถคงช่องเดิมของรถ (`...oldV`)
- เบิกรถ: Fleet card `vehicleLoans[].fleetCard` (true / false) — ฟอร์มเจ้าหน้าที่บังคับเลือก `lnFleetHtml('ln_fleet')` / `lnFleetSet()` • ผู้ดูแลแก้ไขได้ (`lne_fleet`, ไม่บังคับ) • แสดง `lnFleetTxt(x)` • หน้าคืนรถเตือนให้คืนบัตร `lnFleetRetHint()` • Apps Script ไม่ต้องแก้

## v2.64.0 — ปุ่มคืนทุกจุดที่มีการเบิก • รายละเอียดการคืนคลังอาวุธ • สถานะ "เบิกอยู่" ทุกที่
- โค้ดอยู่ใน `<script>` "v2.64.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v64Styles">`
- ปุ่มคืนกลาง: `rtnOf(kind, rec)` (`veh` / `radio` / `bw` → `{ lbl, icon, cls, fn }` — ผู้ดูแล: `lnEdit(k, { ret: 1 })` / รอรับทราบ `lnAckOpen` / `bwOpenReturn` • เจ้าหน้าที่: `lnGo('vin' | 'rin', id)` / `lnReqInfo`) • คลังอาวุธ `rtnArm(it, sns, { who, pid, qty })` → `armMoveOpen(id, 'in', sns, o)` • วาดปุ่ม `rtnBtnHtml(R, call, cls)` (`.rtn-b`)
- จุดที่มีปุ่มคืน: ผลค้นหาผู้เบิก / เลข (`whoIndex()` ใส่ `ret` → `whoRet(i)`, แถว `.who-it` เป็น div) • ค้นหาทั่วระบบ (รายการมี `ret` → `gsRet(idx)`; เลขประจำอุปกรณ์แต่ละเลขเป็นรายการค้นหาของตัวเอง) • ประวัติการดำเนินการ / การดำเนินการล่าสุด (แถว "เบิก" ที่ยังไม่คืน `supLogRetOf(x)` → `supLogRet(id)`) • รายละเอียดรายการ `armInfo()` • หน้าเบิก / ยืม เจ้าหน้าที่ (ป้าย "คืน" ในรายการที่กำลังเบิก)
- หน้า `arm_item` เปิดจากผลค้นหาด้วย `params.sn` → การ์ดเลขนั้น `armSnFocusHtml()` (`#armSnFocus`, `armSnUi.focus`) + ไฮไลต์แถว (`data-sn`, `.armsn-hit`)
- ผู้เบิกของเลข `armSnWho(s)` = `s.who` หรือชื่อจากช่องเพิ่มเติม (`ARM_WHO_COL_RE` เช่น "ชื่อ นามสกุล") — ใช้แสดง / ค้นหา / ค่าเริ่มต้นผู้คืน • ตัวนำเข้ารู้จักหัวตาราง "ชื่อ นามสกุล" เป็นผู้เบิกแล้ว
- คืนคลังอาวุธ: กรอกผู้คืน (`armp`, เว้นว่าง = ผู้เบิก) / ผู้รับคืน (`armr`) / วันที่ เวลา / สภาพ `ARM_RET_COND` (`#armm_cond`, `armRCond()`) / หมายเหตุ • สรุปเลขที่เลือก `armRSumSync()` (`#armRSum`) • บันทึกการคืนล่าสุดที่เลข `s.ret = { at, date, time, by, byPid, recv, recvPid, cond, note, from, fromPid, fromAt, fromNote }` + `it.lastRet` + ประวัติ (`recv`, `cond`, `from`) — ข้อมูลอยู่ใน db → ซิงค์ทุกเครื่อง • แสดง `armSnRetHtml()` ในช่องหมายเหตุของเลขที่อยู่ในคลัง
- สถานะ "เบิกอยู่" (ผู้ใช้ต้องการคำว่า "เบิกอยู่" ไม่ใช่ "ไม่ว่าง"): หน้าต่างเบิกคลังอาวุธแสดงเลขที่เบิกอยู่ (`.arm-sn.busy`, เลือกไม่ได้) • เลือกรถ/วิทยุ (เจ้าหน้าที่) "เบิกอยู่ — ชื่อ" • เลือกรถในภารกิจ `opsVehiclesHtml()` • ผลค้นหารถ / เลขประจำอุปกรณ์

## v2.65.0 — คลังอาวุธ: ช่อง "ชื่อ นามสกุล" = ผู้เบิก • แก้ไขทุกหัวข้อของเลข • ตารางเลขกระชับ • รายละเอียดรถกระชับ
- โค้ดอยู่ใน `<script>` "v2.65.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v65Styles">`
- ช่องเพิ่มเติมที่ชื่อตรง `ARM_WHO_COL_RE` (ชื่อ นามสกุล / ผู้เบิก / ผู้ครอบครอง ฯลฯ) = ผู้เบิก ไม่ใช่ช่องข้อมูล: `armWhoColMigrate()` (เรียกใน `renderArmory` / `renderArmItem`, ผู้ดูแลระบบ) ย้ายค่าไป `s.who` + `s.out = true` (ค่าที่ตรง `ARM_STOCK_RE` เช่น "คงคลัง" = อยู่ในคลัง) แล้วลบช่องออกจาก `s.x` / `it.cols` → `saveDB()` ซิงค์ทุกเครื่อง • ตัวนำเข้า (`armImpDetail`) ไม่นับ "คงคลัง" เป็นผู้เบิก
- ตารางเลข `armSnRefresh()` (`.armsn2`): ลำดับ / เลข / ช่องเพิ่มเติม / สถานะ·ผู้เบิก (รวมเบิกเมื่อ / หมายเหตุ / ข้อมูลการคืน) / ดำเนินการ — แตะแถว = แก้ไข • จอ ≤ 760px เป็นการ์ด (ช่องว่างซ่อน)
- แก้ไขทุกหัวข้อ `armSnEdit(id, idx)` (modal `armSn` → `armSnSubmit()`): เลข (ห้ามซ้ำ) / สถานะ `armSeSt()` / ผู้เบิก `bwPfHtml('armse')` / วันที่ เวลา / หมายเหตุ / ช่องเพิ่มเติม `armSnColsAll()` + เพิ่มช่องใหม่ / ล้างข้อมูลการคืน • ลบเลข `armSnDelAsk(id, sn)` • บันทึกประวัติ act `edit` / `delete`
- รายละเอียดรถ `vehDetailOverviewHtml()`: ข้อมูลหลัก `.vd-base` (auto-fit) • แสดงเฉพาะหัวข้อที่กรอกแล้ว — ที่ยังไม่ระบุเป็นป้าย `.vd-empty` แตะเพื่อกรอก • กล่องรูป `.vd-photo-box` ไม่ยืดตามความสูง

## v2.66.0 — รายงานผู้บังคับบัญชา: ยอดสะสมแม่นยำ • คลังอาวุธ: ช่องสังกัด / ประวัติแยกส่วน / นำเข้าคัดกรองซ้ำ • อัปเดตโค้ดไม่ทำให้ข้อมูลที่กรอกหาย
- ยอดสะสม (ข้อ 4–6) = ยอดของวันที่บันทึกก่อนหน้า + ยอดข้อ 3 ของวันนั้น เสมอ • ต้นเหตุที่ผิด: `refreshCmdWorkingDayFromLedger()` ข้ามเมื่อมีการแก้ไขค้าง (`dayDirty`) → ยอดวันก่อนที่แก้ / ซิงค์จากเครื่องอื่นไม่ถูกนับ แล้ว `saveCmdDayRecord()` บันทึกยอดค้างเก่าเป็น `corr` ถาวร
- แก้: `st.dayLoadBase` = ยอดสะสมตอนโหลดวัน • `cmdWorkBaseSync()` = ยอดของ ledger + (ยอดในจอ − dayLoadBase) คือเก็บเฉพาะที่ผู้ใช้แก้เอง • เรียกก่อนบันทึกทุกครั้ง / ตอนวาดหน้า / หลังรับข้อมูลจาก Sheet (`cmdLiveBaseSync()` ปรับตัวเลขในจอโดยไม่วาดใหม่) • `applyRemoteDB()` เรียก `cmdRechain()` ทุกครั้ง
- ข้อมูลเดิม: `cmdRepairLegacy()` (ครั้งเดียว — `corrV: 66`) ล้าง corr ที่เป็น "รูปแบบทบยอด" `cmdCorrChainShaped()` (ข้อ 4 รายพื้นที่ + 5 + 6 ต่างพร้อมกัน = ยอดค้างเก่า ไม่ใช่การแก้เอง) ยกเว้นวันที่กู้คืนจาก LINE • ค่าเดิมเก็บใน `corrPrev` (คืนค่าได้)
- แถบตรวจยอดใต้ข้อ 4 `cmdCheckHtml()` (`#cmdCheckBox`, สูตร + ✓/⚠, ปุ่ม `cmdUseChain()`) • หน้าต่าง "ตรวจสอบยอดสะสมทุกวัน" `cmdAuditOpen()` (`cmdAuditFix` / `cmdAuditUndo` / `cmdAuditFixAll`) • สไตล์ใน `<style id="v66Styles">`
- คลังอาวุธ (`<script>` "v2.66.0" ก่อนสคริปต์จัดการเมนู): ช่องเพิ่มเติม "สังกัด" `armUnitCol(it)` — คืน = `ARM_UNIT_STOCK` ("คงคลัง/หนุมาน") อัตโนมัติ (ช่อง `#armm_unit` ในหน้าต่างคืน แก้ได้ • `s.ret.u = 1`) • ฟอร์มแก้ไขเลข: อยู่ในคลัง → สังกัดเป็นคงคลัง/หนุมาน (แก้ได้) • บุคคลนอกหน่วย: หน่วยที่กรอกในข้อ 2 ↔ ช่องสังกัดข้อ 3 `armUnitLink(px, id)` • ข้อมูลเดิมที่คืนแล้ว `armUnitStockFix()` • ชื่อ + หน่วย `armWhoTxt()` / ตัดหน่วยซ้ำ `armWhoDedup()`
- ประวัติการเบิก / ยืม / คืน ของรายการ = ส่วนแยกในหน้า `arm_item` `armHistHtml(it)` (`#armHist`, ตัวกรอง `armHistUi`, จาก `db.supplyLog` ref `armItems:<id>` — เก็บถาวรจนกว่าผู้ดูแลจะลบ) • ตารางเลขแสดงเพียงปุ่ม "คืนแล้ว • ดูประวัติ" `armHistFor(sn)`
- นำเข้าไฟล์คัดกรองซ้ำ `armImpDedup()` (หลัง `armImpLoad`): เลขซ้ำในไฟล์ `it.dupF` (ใช้แถวแรก) • เลขที่มีในคลังรายการอื่น `it.dupE` ข้าม (เลือกนำเข้าด้วย `armImpDupKeep`) • ทุกเลขซ้ำ = ข้ามทั้งรายการ `it.dupAll` • รายการนับจำนวนชื่อซ้ำ `it.dupName` • `armImpApplyDup()` คำนวณใหม่เมื่อเปลี่ยนการนำเข้า / ก่อนบันทึก • ป้าย `armImpDupTagsHtml` / รายละเอียด `armImpDupDetHtml` / สรุป `armImpDupBannerHtml`
- อัปเดตโค้ดใหม่: `showAppUpdateNotice()` ไม่บังคับรีเฟรชขณะกรอกข้อมูล (`appUpdateBusy()`: ป๊อปอัพ / กำลังพิมพ์ / ฟอร์มกรอกค้าง / หน้านำเข้า) → แถบรอ `showAppUpdateWait()` แล้วนับถอยหลังเมื่อว่าง

## v2.66.1 — นำเข้าคลังอาวุธ: ปุ่มเลือกวิธีนำเข้า • อัปโหลดได้ทุกไฟล์ / ทุกแผ่นงาน
- ปุ่มบนตารางตรวจทาน `armImpAll(mode)`: `'nodup'` "นำเข้าข้ามข้อมูลซ้ำ" (ค่าเริ่มต้นหลัง `armImpDedup()` — ข้ามเลขที่มีในคลัง / รายการชื่อซ้ำ / แถวสรุปที่ไม่ตรง `loose`) • `'all'` "นำเข้าทั้งหมด" (`dupKeep = true` ทุกรายการ + รายการชื่อซ้ำ + `loose`) • เลขที่ซ้ำกันเองในไฟล์ (`dupF`) ไม่นำเข้าซ้ำทั้งสองแบบ • รายการที่ไม่เหลือเลขให้นำเข้า = ข้าม • ปุ่มที่ใช้อยู่ `armImp.mode` (แก้รายแถว `armImpSetAct` / `armImpDupKeep` = `''`) • "ข้ามทั้งหมด" เอาออกแล้ว • "ดูรายละเอียดทุกแถว" `armImpExpand()` = เปิด / ปิดรายละเอียดทุกแถว (ดูอย่างเดียว)
- อัปโหลด: `#armImpFile` ไม่มี `accept` + `multiple` → `armImpReadFiles(files)` (ลากวางหลายไฟล์ได้ • หลายไฟล์ = ชื่อแผ่นงานขึ้นต้นด้วยชื่อไฟล์) • `armImpFileSheets(file)`: ตาราง `ARM_IMP_BOOK_RE` ผ่าน SheetJS `armImpBookSheets()` (**ทุกแผ่นงาน รวมแผ่นที่ซ่อน** — ป้าย "(ซ่อน)") • PDF / Word / รูปภาพ → `extractFileText()` → `armImpFromText()` • JSON `armImpJsonSheets()` • ไฟล์ไบนารีไม่รู้นามสกุล = ลอง SheetJS • ข้อความที่มี `<table>` = SheetJS
- แผ่นงานที่ตัวแยกตารางข้าม (ไม่พบหัวตาราง) → อ่านแบบข้อความ `armImpSheetAsText()` (kind `text`, note "ไม่พบหัวตาราง — อ่านแบบข้อความ") — แผ่นงานที่ไม่มีข้อมูลเลยเท่านั้นที่ข้าม

## v2.66.2 — นำเข้าคลังอาวุธ: บัญชีแถว (แถวไม่หายเงียบ)
- `armImpDetail`: แถวที่ไม่มีเลขหลัก → ใช้ช่องเลขอื่นแทน (`altSn` = ช่อง role `sn` หรือหัว รหัส / หมายเลข / เลขที่ ที่ค่าไม่ซ้ำ ≥ 90% เช่น รหัสครุภัณฑ์) • ไม่มีเลขเลย (แต่มีชื่อ / ลำดับ) = `noSn` • ทุกรายการมี `it.acct = { rows, dupS, noSn, alt }`
- บัญชี `armImpAcct(it)`: แถวในแผ่นงาน = นำเข้า + ตัดยอด (`gone`) + ซ้ำในแผ่นงาน (`dupS`) + ซ้ำกับแผ่นงานก่อนหน้า (`dupF`) + มีในคลังแล้ว (`dupE`, ถ้าไม่ `dupKeep`) + ไม่มีเลข (`noSn`) • ป้ายในแถว `armImpAcctTagHtml()` ("ครบ N แถว" / "ในแผ่นงาน N แถว → นำเข้า M") • รายละเอียด `armImpAcctHtml()`
- `armImpDedup()` เรียกซ้ำได้ (เลขต้นฉบับ `serOrig`, `armImp.dedupDone`) • ใช้เลขที่ซ้ำกับแผ่นงานก่อนหน้าในรายการนี้ `armImpDupTake(i)` (`dupFTake` ได้เลขก่อน) • รายการที่ผู้ใช้ตั้ง "ข้าม" ไม่จองเลข
- บันทึก: `it.src = { file, at, sheet, rows, n, skip: [{ sn, why }] (≤ 400), skipN }` (`armImpAcctSave()`) → หน้า `arm_item` แสดงผลการนำเข้าครั้งล่าสุดใน `armItemInfoHtml()` (`.arm-srcacct`)

## v2.66.3 — นำเข้าคลังอาวุธ: ตรวจกับไฟล์จริง "อุปกรณ์คลัง.xlsx" (40 แผ่นงาน)
- ต้นเหตุ Sig Sauer M18E เหลือ 18/28: 10 แถวเลขประจำอุปกรณ์เป็น "-" → v2.66.2 ใช้รหัสครุภัณฑ์แทน (`altSn`)
- เลขซ้ำข้ามรายการ (ในไฟล์ `dupF` / ในคลัง `dupE` / จับคู่รายการเดิม `armImpFindExisting`) นับเฉพาะ **เลขจริง** `armImpSnStrong()` (≥ 5 ตัว มีตัวเลข ไม่ใช่ `001/006` / `0`) และ **รายการชนิดเดียวกัน** `armImpItemKind(it)` / `armImpKind(name)` (= `armCatOf` • ชื่อที่ตรง `ARM_ACC_RE` เช่น กล้อง / ไฟฉาย / อุปกรณ์ = `acc:<คำแรก>`) — กล้องเล็งจุดแดงที่ใช้เลขปืนเป็นเลขอ้างอิง ไม่ถูกตัด / ไม่ถูกรวมเข้ากับรายการปืน • แผนที่เลข `seen` / `armImpExistingSnMap()` = เลข → `[{ name, kind }]` (`armImpSnHit()`)
- `armImpDetail`: ไม่มีช่องชื่อ → จัดกลุ่มด้วยช่อง "รายการครุภัณฑ์" (`grpCols`, ARM_NM_KEY) • แยกรายการเมื่อ ≥ 2 กลุ่ม ทุกแถวมีชื่อ และแถวในกลุ่มที่มี ≥ 2 แถว ≥ 60% (นับแถวไม่มีเลขด้วย) • กลุ่มที่ไม่มีเลขเลย = รายการนับจำนวน (`useSerial: false`, `noSnRows`)
- ทดสอบทั้งไฟล์ใน Node (vm + SheetJS): ทุกแผ่นงานนำเข้าครบ ยกเว้นเลขซ้ำในแผ่นงาน ZEV 40 (1) และเข็มขัด "สูญหาย" 9 (ตัดยอด)

## v2.66.4 — นำเข้าคลังอาวุธ: เลขซ้ำตัดออก • ของที่หายนำเข้าพร้อมหมายเหตุ (ผู้ใช้กำหนด)
- **เลขซ้ำ = ตัดออก ไม่นำเข้า** (ซ้ำในแผ่นงาน `dupS` เสมอ • ซ้ำกับแผ่นงานอื่น `dupF` / มีในคลัง `dupE` เมื่อ "นำเข้าข้ามข้อมูลซ้ำ" = ค่าเริ่มต้น) • "นำเข้าทั้งหมด" = นำเข้า `dupF` / `dupE` ด้วย พร้อมหมายเหตุว่าซ้ำกับรายการไหน (`armImpApplyDup()` ทำสำเนา ไม่แก้ข้อมูลจากไฟล์)
- **สูญหาย / ตัดยอด / ไม่มีเลข = นำเข้า** (ไม่ตัดทิ้งแล้ว — ผู้ใช้อยากรู้ว่าเคยมีอะไร): ใส่ช่องเพิ่มเติม `ARM_IMP_NOTE` = "หมายเหตุการนำเข้า" (เพิ่มใน `it.cols`, แก้ / ลบได้ในฟอร์มแก้ไขเลข `armSnEdit`) • ไม่มีเลข = เลขชั่วคราว `ไม่มีเลข-<ลำดับ>` (ไม่นับเป็นเลขซ้ำ) • `it.gone` ของการนำเข้าใหม่ว่างเสมอ (`goneNoted` ใช้ตรวจยอดเท่านั้น — `armImpCheckOne` ยอมรับยอดเต็ม = ทั้งหมด − ตัดยอด) • รวมกับรายการเดิม: เลขที่กลับมาเป็นเลขแล้วเอาออกจาก `it.gone`
- ป้ายบัญชีแถว: "ครบ N แถว • มีหมายเหตุ M" / "นำเข้า M / N แถว • ตัดเลขซ้ำ K" (`.aim-acct.dup`) / แดง = ขาดด้วยเหตุอื่น

## v2.67.0 — รายละเอียดรถ: การใช้งานภารกิจ = ประวัติการเบิกรถ • รายงานผู้บังคับบัญชา: แจ้งเตือนยอดที่น่าสงสัย
- โค้ดอยู่ใน `<script>` "v2.67.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v67Styles">`
- แท็บ "การใช้งานภารกิจ" (`vehDetailMissionsHtml()` ถูกแทนที่): ประวัติการเบิกรถทุกครั้ง `vehTripsOf(v)` (อ่านจาก `db.vehicleLoans` ตรง ๆ = ย้อนหลังทั้งหมดรวมที่คืนแล้ว • จับคู่ด้วย `vehicleId` หรือทะเบียนเมื่อรถเดิมถูกลบ) แถวละบรรทัดเดียว `.vtr-r` แยกตามเดือน → แตะ = `vehTripInfo(id)` (ผู้เบิก / ออก-คืน / ระยะเวลา / ไมล์ / Fleet card / ผู้คืน / ผู้รับคืน / แก้ไข / รับคืน) • ค้นหา + ตัวกรองสถานะ `vtrUi` กรองในหน้าจอ `vtrApply()` (ไม่วาดใหม่) • ภารกิจในแผน (`db.missions`) อยู่ส่วนล่าง • ตัวเลขบนแท็บ = เบิกรถ + ภารกิจในแผน • คัดลอกข้อความรถมี `vehTripsCopyLines()`
- ตรวจยอดรายงานผู้บังคับบัญชา `cmdIssuesFor(rec, { noChain })` เทียบกับวันที่บันทึกก่อนหน้า → `[{ lv, c, t, d }]` (lv 2 = ผิดพลาด / 1 = ควรตรวจ): `neg` ค่าติดลบ • `adj` ปรับยอดรวมจนติดลบ • `end3` / `end` เวลาสิ้นสุดข้อ 4 / 5 ไม่ตรงข้อ 3 • `chain` ไม่ต่อเนื่อง • `drop` ยอดสะสมลดลง (รวมรายพื้นที่) • `gap` วันที่ขาด / `cont` ช่วงเวลาไม่ต่อกัน • `same` ข้อ 3 เหมือนวันก่อน • `spike` ข้อ 3 สูงกว่าค่ากลาง `CMD_CK_HIST` วัน
- แสดง: กล่องใต้ข้อ 4 (`cmdCheckHtml` ห่อเพิ่ม `cmdIssuesBoxHtml()` ใช้ยอดในหน้าจอ `cmdLiveRec()`) • หน้าต่างตรวจสอบยอดสะสม `cmdAuditIssHtml(rec)` • แถบบนหน้ารายงาน `cmdAlertBarHtml()` / `cmdAlertBarSync()` (`cmdNtfList()` ยอดภายใน `CMD_CK_DAYS` วัน → `cmdIssueOpen(date)` / `cmdOpenDay(date)` / `cmdAlertAckAllAsk()`) • ก่อนส่ง LINE / คัดลอก (`shareCmdReport` ห่อ — ส่งต่อ = รับทราบ)
- **v2.67.1 (ผู้ใช้กำหนด): ยอดรายงานผู้บังคับบัญชาไม่แจ้งที่กระดิ่ง (ศูนย์แจ้งเตือน) — แจ้งเฉพาะบนหน้ารายงานผู้บังคับบัญชา**
- รับทราบ `cmdIssueAck(date)` เก็บใน `db.cmdDaily[date].ckAck = { sig, at, by, dev }` + `savedAt` ใหม่ (ซิงค์ทุกเครื่อง) — ลายเซ็น `cmdIssueSig()` เปลี่ยนเมื่อยอด / ข้อสงสัยเปลี่ยน = แจ้งใหม่ • Apps Script ไม่ต้องแก้

## v2.68.0 — หมายเหตุแก้ไขล่าสุดท้ายหน้า: ย่อ / รายการล่าสุด / แตะไปที่ส่วนนั้น
- ปุ่มย่อ `#editStamp` = "แก้ไขล่าสุด <เวลา> โดย <ผู้แก้ไข>" เท่านั้น (`editWhoShort()` / `editDShort()` — ไม่มีชื่อผู้แก้ไข = "จาก <เครื่อง>") • ไม่แสดงชื่อส่วน / รายการบนปุ่มแล้ว
- แตะ = รายการที่แก้ไขล่าสุด (ไม่เกิน `EDIT_STAMP_REC_MAX`) แสดง `EDIT_STAMP_ROWS` (10) แถว ที่เหลือเลื่อนดู (`editStampFit()` วัดความสูงจากแถวที่ 11 • วาดใหม่คงตำแหน่งเลื่อน) แล้วตามด้วยเวลาแก้ไขแต่ละส่วน
- แตะรายการ / ส่วน → `editStampGo(key)` → `editTarget(key)` (`'ส่วน'` หรือ `'ส่วน:รหัส'` → `{ page, params, hl, pre, after, fn }`, หน้าเริ่มต้นของส่วน `EDIT_SEC_PAGE` • เจ้าหน้าที่ไปได้เฉพาะ `STAFF_PAGES`) → `editFlash(selector, เวลา)` รอหน้าวาด แล้วเลื่อนไป + กรอบทองกะพริบ + ป้ายลอย `.es-hl-tag` "✏️ แก้ไขล่าสุด ✨" (ไม่พบรายการ = ไฮไลต์กล่องแรกของหน้า) • เพิ่มส่วนข้อมูลใหม่ให้เพิ่มใน `EDIT_SEC_PAGE` (+ กรณีรายการใน `editTarget()` ถ้ามี id แถว) • สไตล์ใน `<style id="v68Styles">`

## v2.69.0 — คลังอาวุธ: สรุปผู้เบิก (ใครเบิกอะไร) • เช็คลิสต์ตรวจอาวุธประจำตัว • ระบบส่งออกกลาง
- โค้ดอยู่ใน `<script>` "v2.69.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v69Styles">` (ปุ่มกระชับ `.ax-seg` / `.ax-opt` / `.ax-mini` / `.ax-b` • จอ ≤ 760px แถวเช็คลิสต์เป็นการ์ด ใช้ `data-l` เป็นป้าย)
- ผู้เบิก: `axHolders({ other, anon, allPeople, sort })` รวมจาก `whoIndex()` (คลังอาวุธ — รายการมี `itemId` / `typeId` / `x`) → บุคคล `{ key: 'p:<id>' | 'n:<ชื่อ>@<หน่วย>', name, pos, team (A–D / HQ / EXT), items: [{ itemId, typeId, type, dev, sn, qty, unit, iso, time, days, note, xx }] }` • จับคู่ชื่อกับกำลังพล `axPersonOf()` (นอกหน่วย = "ชื่อ (หน่วย)")
- ระบบส่งออกกลาง `axCur = { key, fmts, ui, save, units(m), autoOrient, name, text, table, empty }` → `axPane()` (แถบรูปแบบ `AX_FMTS` img / pdf / print / doc / xlsx / csv / txt + แนวกระดาษ `AX_OR` auto / p / l) • ตัวอย่าง `axPreview()` (ภาพย่อด้วย `mountScaledPreview` / ตาราง / ข้อความ) • `units(m)` = ส่วนของเอกสาร `{ title, sub, body, page, fname }` (`page: true` = ขึ้นหน้าใหม่ / ภาพแยก) • ตาราง `table()` = `{ title, sub, sheet, head, hmerges, rows, merges, foot, cols }` • ภาพ `axImgSave` / LINE `axImgLine` • PDF `axPdf()` (ตัดหน้าตรงแถวที่ไม่มีตัวอักษร) • พิมพ์ `axPrint()` • Word `axWord()` (.doc HTML, `AX_WORD_CSS`) • Excel `axXlsx()` (merge หัวตาราง) • CSV `axCsv()` • สไตล์เอกสาร `AX_CSS` (คลาส `.axs`) — รายงานใหม่ใช้ระบบนี้ได้โดยตั้ง `axCur` แล้วเรียก `axPane()`
- สรุปผู้เบิก `apsOpen(keys)` / `apsOpenFor(pid, name)` (ปุ่มในผลค้นหาผู้เบิก): 1 เลือกบุคคล (ค้นหา / เลือกทั้งหมด / ตามทีม `apsSel`) • 2 รูปแบบ `APS_LAYS` = `detail` ละเอียด (ตารางแยกคน) / `sheet` ใบเดียว (rowspan) / `card` ใบละคน (ใบรายการประจำตัว + คำรับรอง + ลงชื่อ — 1 หน้า / 1 ภาพต่อคน) / `brief` ย่อ • 3 ข้อมูลที่แสดง `XP_OPT_DEFS.apsx` + การเรียง `APS_SORTS` • การตั้งค่าเก็บใน `localStorage.hanuman_aps_ui`
- เช็คลิสต์ตรวจอาวุธประจำตัว หน้า `arm_check` (`renderArmCheck`): รอบตรวจ = วันที่ `akcDate` • ผลตรวจ `AKC_ST` ok ครบ / miss ไม่ครบ / bad ชำรุด + หมายเหตุ — **เก็บใน `db.armChecks`** (ซิงค์ทุกเครื่อง, `mergeLeaves()`): `{ id: 'akc_<YYYYMMDD>_<hash>', date, rk, st, note, itemId, sn, who, pid, qty, by, updatedAt… }` • `rk` = (itemId) + `|s:<เลข>` หรือ `|p:<บุคคล>` • ตั้งผล `akcSet(rows, st, note)` (กดซ้ำ = ยกเลิก) / ทั้งคน `akcPersonSet` / ทั้งรอบ `akcAllOkAsk` / ล้างรอบ `akcClearAsk`
  - มุมมอง `akcUi.lay` = `list` รายบุคคล (grid `--akc-cols`) / `matrix` ตารางไขว้ (คนละแถว × รายการ, "ไม่ครบ" → `akcPersonPick()`) • ขอบเขต `scope` = `out` ผู้เบิก / `all` กำลังพลทั้งหมด • ทีม / ประเภท / ค้นหา / เรียง `AKC_SORTS` • คอลัมน์ `AKC_COLS` (`akcColsMenu`) • `localStorage.hanuman_akc_ui` (เฉพาะรูปแบบการแสดง)
  - ส่งออก `akcExportOpen()`: หัวเอกสาร (ชื่อ / หน่วย) • `fill` = ใส่ผลตรวจ หรือแบบฟอร์มเปล่า • ตารางรายบุคคล `akcListDocHtml()` (ช่องติ๊ก ครบ / ไม่ครบ / ชำรุด + หมายเหตุ + ลงชื่อ) / ตารางไขว้ `akcMxDocHtml()` • Excel / CSV `akcTable()`
- ทางเข้า: คลังอาวุธ — ปุ่ม "รายงาน / ส่งออก" `axReportMenu()` (สรุปยอด / สรุปผู้เบิก / เช็คลิสต์) + แถบ `axStripHtml()` + เมนู "เพิ่มเติม" • `MNU_ITEMS.arm_who` / `arm_check` (เมนูส่วนพัสดุ) • ค้นหาทั่วระบบ • `EDIT_PAGE_SECS.arm_check` / `EDIT_SEC_PAGE.armChecks`
- คลาสในหน้าจอของเช็คลิสต์อย่าใช้ชื่อสั้นที่ซ้ำกับคลาสกลางของคลังอาวุธ (เช่น `.c-n` ของ v56 มีกฎ `::before` บนจอแคบ) — ใช้ `.c-qn` แทน
- Apps Script ไม่ต้องแก้ (เก็บทุกส่วนของ db อยู่แล้ว)

## v2.70.0 — คลังอาวุธ: เมนูใต้การ์ด • "รายการเบิกประจำบุคคล" • ระบบส่งออกจัดหน้า A4 จริง • ประวัติการตรวจ + รายงาน Excel
- โค้ดอยู่ใน `<script>` "v2.70.0" (ก่อนสคริปต์จัดการเมนู) + ระบบส่งออกใน `<script>` v2.69.0 (แทนที่ของเดิม) • สไตล์ใน `<style id="v70Styles">`
- "สรุปผู้เบิก" เปลี่ยนชื่อเป็น **"รายการเบิกประจำบุคคล"** ทุกจุด (เมนู / หัวเอกสาร / ค้นหา / `MNU_ITEMS.arm_who`)
- หน้าคลังอาวุธ: ใต้การ์ดหัว (`.arm-top2`) = `armDockHtml()` — การ์ดคุณสมบัติ 2 ใบ (รายการเบิกประจำบุคคล `apsOpen()` / เช็คลิสต์ `arm_check` พร้อมสถานะการตรวจวันนี้) + แถวปุ่มเมนู `.arm-acts` (เพิ่มรายการ / นำเข้า / เพิ่มประเภท / ค้นหาผู้เบิก / รายงาน / เพิ่มเติม) • ปุ่ม "ล้างทั้งหมด" อยู่ในเมนู "เพิ่มเติม" เท่านั้น • แถบเครื่องมือไม่ตัดบรรทัด (≥ 640px) • "ไปที่ประเภท" แถวเดียวเลื่อนได้
- ระบบส่งออก (`axCur` / `axPane()` เหมือนเดิม) — เอกสารใช้ Sarabun ชุดเดียว (`AX_CSS`, ขนาดเป็น em จาก `AX_FS`):
  - ไม่ตกบรรทัด: วัดความกว้างจริง `axMeasure()` (จำผลตามลายเซ็นข้อมูล) → `axFitOf(nat, cw)` ย่อตัวอักษรให้พอดีหน้า (ไม่ต่ำกว่า `AX_KMIN`) โหมด `.axs.nw` • กว้างเกิน = ตัดบรรทัดตามคำ (`axGlue()` ใส่ NBSP ไม่ให้แยกคำ / ยศ-ชื่อ / ตัวเลข-หน่วย) • แนวกระดาษอัตโนมัติ `axOrient()` (แนวตั้งเมื่อย่อไม่เกิน 10%)
  - แบ่งหน้า A4 จริง `axLayout(u, o, fit)` → หน้า `.axp` (`AXP_CSS`, หัวเอกสารหน้าแรก / "(ต่อ)" หน้าถัดไป / เลขหน้า) • หัวตารางซ้ำทุกหน้า • **ตาราง `.axs-t` หนึ่งกลุ่ม (บุคคล) = หนึ่ง `<tbody>`** (แบ่งหน้าระหว่างกลุ่ม — กลุ่มยาวตัดระหว่างแถว แบ่ง rowspan ต่อ) • แถวหัวกลุ่ม `tr.ph` (`axPhHtml()`) ซ้ำ "(ต่อ)" • ยอดรวม `tbody.tot` • บล็อก `.kwp` (คำรับรอง / ลงชื่อ) ไม่อยู่หน้าเดี่ยว — ยกแถวท้ายตารางมาด้วย • `.kwn` ติดกับตารางถัดไป
  - ภาพ / PDF / พิมพ์ ใช้หน้าเดียวกัน (`axPagesHtml()` / `axEachPage()` / `axShots()`) — PDF หนึ่งภาพต่อหน้า A4 • ตัวอย่าง `axPreview()` แสดงทุกหน้า + จำนวนหน้า
  - Excel จัดรูปแบบ `axxSheet(X, T)` (หัวเรื่อง / หัวตารางสีกรมท่า / แถวสลับสี `T.alt` / สีรายช่อง `T.cell(ri, ci, v)` / เส้นขอบ / merge / ความกว้าง `T.cols` — ไม่ระบุ = ประมาณจากข้อความ) ด้วย xlsx-js-style (`axXLib()` — โหลดผ่าน `fetch` + `new Function` ไม่ทับ `window.XLSX` ของ SheetJS) • สีต้องเป็น ARGB 8 หลัก (`AXX`)
  - ตัวเลือกจัดกลุ่ม `axOptGroupsHtml(groups, o, fn)` (`.ax-og`) • หน้าต่างส่งออก 2 คอลัมน์ `.axm.axm2` (`.axm-l` ตัวเลือก | `.axm-r` ผลลัพธ์ — จอ ≥ 1024px)
- เช็คลิสต์ตรวจอาวุธประจำตัว: แท็บ `akcUi.tab` = `check` / `hist` (`akcTabsHtml()` / `akcTab()`) • ปุ่มส่งออก / พิมพ์ / แบบฟอร์มเปล่า / ตั้งครบที่เหลือ อยู่ท้ายรายการ `#akcFoot` (`akcFootSync(D)` เรียกใน `akcRefresh()`)
  - ประวัติการตรวจ `akcHistRefresh()` (`#akcHist`): รอบตรวจจาก `db.armChecks` → `akcRounds(hp)` (ต่อวันที่: n / ok / miss / bad / บุคคล / ผู้ตรวจ) • ช่วงเวลา `akcUi.hp` (`AKC_HP`: ทั้งหมด / 3 / 6 / 12 เดือน) • แตะรอบ = เปิดรอบนั้น `akcOpenRound(date, exp)` • รายการที่พบปัญหา
  - รายงาน Excel `akcHistXlsx()` 4 แผ่นงาน: สรุปรายรอบ / สรุปรายบุคคล / รายละเอียดผลตรวจ / รายการที่พบปัญหา • ไม่ต้องแก้ Apps Script (ใช้ `db.armChecks` เดิม)

## v2.71.0 — ส่งออก: จัดหน้าในเอกสารแยก / ความกว้างคอลัมน์อัตโนมัติ / แก้ไขในตัวอย่าง • เช็คลิสต์ "ใบรายบุคคล" • คลังอาวุธ / ส่วนพัสดุ กระชับ
- โค้ดอยู่ใน `<script>` "v2.71.0" (ต่อจากสคริปต์ v2.70.0) + แก้ระบบส่งออกใน `<script>` v2.69.0 • สไตล์ใน `<style id="v71Styles">`
- จัดหน้า (`axLayout` / `axMeasure` / `axColFit`) ทำใน iframe ซ่อน `axDoc()` (มี `AX_CSS` + `AXP_CSS` + ฟอนต์ของตัวเอง) — **ห้ามวัด / จัดหน้าในเอกสารหลัก** (DOM ของแอปใหญ่ ทุกการวัดต้องคำนวณทั้งหน้า = รายการเบิกประจำบุคคลเปิดช้าหลายวินาที) • หน้าที่เต็มแล้วถอดออกระหว่างจัด • วางกลุ่มแบบเดาจำนวนจากหน้าก่อน (วัด 2–3 ครั้งต่อหน้า) • ภาพ / PDF ใช้ html2canvas กับหน้าใน iframe
- ความกว้างคอลัมน์ `axColFit()`: วัดจริงแบบไม่ตัดบรรทัด (และตัดบรรทัดได้น้อยสุดเมื่อไม่พอ) → `<colgroup>` + `table-layout: fixed` (คลาส `cf`) — ตารางที่หัวเหมือนกันใช้ความกว้างชุดเดียว (คอลัมน์ตรงกันทุกหน้า / ทุกคน) • แบ่งที่เหลือ: `th.g` (รายการ) มากสุด / `th.w` (ช่องข้อความ เช่น หมายเหตุ ลงชื่อ) / `th.k` (ช่องติ๊ก กว้างเท่ากัน) — หัวตารางใหม่ให้ใส่คลาสเหล่านี้ (`axThRow` อ่าน `{ g, w }`) • แถวที่ผสานทั้งแถว (หัวชื่อ / รวม / ลงชื่อ) ไม่นำมากำหนดความกว้าง • `axGrid(rows)` = ตำแหน่งเซลล์ (rowspan / colspan)
- จัดรูปแบบ `axTuneHtml()` (เฉพาะภาพ / PDF / พิมพ์ / Word): ขนาดตัวอักษร `ui.fz` (`axFz()`, 70–140%, ไม่เกินความกว้างหน้า) • ระยะห่างแถว `ui.dz` (`axDz()`: `c` / `n` / `l` → คลาส `dz-*`) — เก็บในการตั้งค่ารายงาน (`apsUi` / `akcUi`, รูปแบบการแสดง)
- แก้ไขในตัวอย่าง: `axEdOpen()` → `#axEdBox` (`axEdRender()`: เอกสารต่อเนื่อง แตะข้อความ = แก้ • ปุ่ม `axEdAct()` ย้าย `axEdMove` / แทรก `axEdIns` / ลบแถว `axEdDelRow` (รองรับ rowspan) / ลบคอลัมน์ `axEdDelCol` / จัดตำแหน่ง / ตัวหนา • เลขลำดับเรียงใหม่ `axEdRenum` • แตะช่องติ๊ก = สลับ) → `axEdCommit()` เก็บ `axCur.ov = { sig, units }` • `axUnits(m)` คืนฉบับแก้ไขเมื่อ `sig` (= `axUnitsSig()` ของฉบับที่สร้างจากข้อมูล) ตรง — ข้อมูล / ตัวเลือกเปลี่ยน = ล้าง + แจ้ง `axOvLostNote()` • Word ใช้ `axToWord()` • สร้างฉบับจากข้อมูลตรง ๆ ใช้ `axUnitsGen(k)`
- Excel / CSV: ตารางตัวอย่างแก้ไขได้ (`axTEdit` → `axCur.tov`) • ส่งออกอ่านผ่าน `axTableGet()` (ห้ามเรียก `axCur.table()` ตรง ๆ ในการส่งออก)
- เช็คลิสต์ตรวจอาวุธ: รูปแบบส่งออก `AKC_LAYS.card` "ใบรายบุคคล" (ค่าเริ่มต้น — ผู้ใช้กำหนด, ปรับค่าเดิมครั้งเดียวด้วย `akcUi.lv`) `akcCardHtml()` = กล่องข้อมูลผู้รับการตรวจ (`axs-info ck kwn`) เหนือตาราง + ผลตรวจ + ลงชื่อ • ตัวเลือก `ppage` ขึ้นหน้าใหม่ทุกคน • หน้าจอ: ปุ่ม "รายบุคคล | ตารางไขว้" • ตัวกรองทีมแถวเดียว `.akc-tseg` (`AKC_TEAM_S`) + ประเภทเป็นปุ่มเดียว `akcTypeMenu()` (เลือกได้หลายประเภท)
- คลังอาวุธ: แถวรายการ `armTrHtml()` แสดงเฉพาะชื่อ (ผู้ใช้กำหนด — เลขประจำอุปกรณ์ / ช่องเพิ่มเติม / ผู้เบิก ดูเมื่อแตะเปิด)
- ส่วนพัสดุ ประวัติการดำเนินการ (การดำเนินการล่าสุด / หน้า `sup_log`): ปกติซ่อนบรรทัดรายละเอียด (`.sup-brief`) • ปุ่ม "รายละเอียด" `supDetToggle()` (`localStorage.hanuman_sup_detail`, รูปแบบการแสดง) • แตะแถว = แสดงเฉพาะแถวนั้น `supRowOpen()`

## v2.72.0 — คลังอาวุธ: ย้ายเลขไปรายการอื่น • ย้ายรายการไปประเภทอื่น
- โค้ดอยู่ใน `<script>` "v2.72.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v72Styles">`
- หน้า `arm_item`: ปุ่ม "ย้าย" บนหัว `armMvMenu(id)` (ย้ายเลข / รวมทั้งรายการ `armMvVisAll()` / ย้ายประเภท) + แถบ "ย้ายข้อมูล" ใต้ข้อมูลเพิ่มเติมของรายการ `armMvBarHtml(it)` (`#armMvTop`)
- ย้ายเลข: โหมดเลือก `armMv = { id, on, sns: Set(เลข) }` (`armMvMode()`) — `armSnRefresh()` เพิ่มช่องเลือก `.armmv-pk` + แตะแถว = `armMvToggle(ix)` (ซ่อนคอลัมน์ดำเนินการ) • เลือกทั้งกลุ่มตามช่องเพิ่มเติม `armMvGroups(it)` (ช่องชื่อรายการ เช่น "รายการครุภัณฑ์" ก่อน, 2–20 กลุ่ม) → `armMvGroupToggle(i)` • แถวที่แสดงอยู่ `armSnUi.vis` → `armMvVisToggle()` • แถบล่าง `#armMvBar` (`armMvBarSync()`) • Esc / เปลี่ยนหน้า = ออกจากโหมด
- ปลายทาง `armMvDestOpen()` (modal `armXfer` → `armXferSubmit()`): รายการที่มีอยู่ทุกประเภท (`armMvListHtml` / `armMvPick`, รายการนับจำนวนที่มียอดรับเลขไม่ได้ `armMvCanTake`) หรือสร้างรายการใหม่ (ชื่อแนะนำ = ค่าเดียวกันของช่องชื่อรายการ • ประเภทเดาจากชื่อ `armMvGuessType()` • ช่อง `#arm_type` ใช้ร่วมกับ `armTypeQuick()`) • คัดลอก `info` (ไม่รวมหัวข้อชื่อ `ARM_NM_KEY`) • ย้ายหมดทั้งรายการ = เลือกลบรายการเดิม
- ย้ายแล้ว: เลขย้ายทั้งออบเจกต์ (ช่องเพิ่มเติม / ผู้เบิก / `ret`) + `cols` ตามลำดับเดิม • เลขที่ซ้ำกับปลายทางไม่ย้าย • ประวัติ `supplyLog` ที่ `sns` เป็นเลขที่ย้ายทั้งหมด เปลี่ยน `ref` ไปที่รายการปลายทาง (`movedFrom`, `updatedAt` ใหม่) • บันทึกประวัติทั้งต้นทาง / ปลายทาง
- ย้ายประเภท `armMvTypeOpen(id | [ids])` → `armMvTypeDo(tid)` / สร้างประเภทใหม่แล้วย้าย `armMvTypeNew()` — ทางเข้า: หน้า `arm_item` / รายละเอียด `armInfo()` / แถบเลือกหลายรายการในหน้าคลังอาวุธ (ปุ่ม "เลือกย้าย / ลบ" → "ย้ายประเภท")
- Apps Script ไม่ต้องแก้

## v2.73.0 — หมายเหตุ "แก้ไขล่าสุด" แสดงเฉพาะผู้ดูแลระบบ • บังคับใส่ชื่อผู้แก้ไข (ผู้ใช้กำหนด)
- **การแก้ไขจากบัญชีเจ้าหน้าที่ไม่แสดงใน `#editStamp`** (ปุ่มย่อ / รายการที่แก้ไขล่าสุด / เวลาแต่ละส่วน / ไปที่รายการ) — แสดงการแก้ไขล่าสุดของผู้ดูแลระบบแทน
- `editLog.r` ยังเป็นเวลาแก้ไขจริงทุกบัญชี (Apps Script ใช้รวมข้อมูล — ห้ามข้าม) • เจ้าหน้าที่แก้ไข: `editLog.s[ส่วน] = { t, by: 'staff', dev, adm: การแก้ไขล่าสุดของผู้ดูแล }` • `editLog.d['ส่วน:รหัส'] = '~s~<เวลาผู้ดูแล>~<ผู้แก้ไข | เครื่อง>'` (`EDIT_STAFF_D`, `editDStaff()`) — Apps Script ไม่ต้องแก้ (เก็บ s ทั้งออบเจ็กต์ / d เป็นข้อความ)
- แสดงผลอ่านผ่าน `editSecAdm(e)` / `editRecAdm(L, key, editStaffDevs(L))` เท่านั้น • ข้อมูลเดิมไม่มีเครื่องหมาย: รายการที่ไม่มีชื่อผู้แก้ไขจากเครื่องที่พบเฉพาะบัญชีเจ้าหน้าที่ (`editStaffDevs`) = ไม่แสดง • `mergeEditLog()` เก็บการแก้ไขของผู้ดูแลที่ใหม่สุดจากทั้งสองฝั่ง
- ผู้ดูแลระบบต้องมีชื่อผู้แก้ไข: `editEditorEnforce()` (เรียกจาก `editStampSync()`) → `editEditorPick(null, { force: true })` ป๊อปอัพ `#bwPop` ปิดไม่ได้ (`_edForce`: Esc / แตะพื้นหลังไม่ปิด) จนกว่าจะบันทึกชื่อ หรือ "ออกจากระบบ" `editEditorForceOut()` • ผู้ดูแลล้างชื่อ / บันทึกชื่อว่างไม่ได้ (`#edp_err`) • เจ้าหน้าที่ไม่บังคับ • สไตล์ใน `<style id="v73Styles">`

## v2.74.0 — ผู้ดูแลหลัก (ณัฐดนัย วันจันทึก) • ผู้ใช้งาน / รหัสผ่าน (ผู้ใช้กำหนด)
- **ผู้ดูแลหลัก = ผู้ดูแลระบบที่ชื่อผู้แก้ไขของเครื่องมี "ณัฐดนัย วันจันทึก"** (ทุกเครื่อง, มียศนำหน้าได้ — `OWNER_NAME` / `authIsOwnerName()` / `authIsOwner()`) • แก้ไขข้อมูลได้ทุกอย่าง และเป็น **คนเดียว** ที่ลบผู้ใช้งาน / เปลี่ยนรหัสผ่าน / แก้ไขชื่อผู้ใช้งานได้ (ทุกฟังก์ชันจัดการตรวจ `authIsOwner()` / `auOwnerOnly()`) • ป้ายบนหัวแอป "ผู้ดูแลหลัก" (`auChipSync()`, `body.role-owner`)
- ข้อมูล `db.authUsers` (ซิงค์ทุกเครื่อง, `mergeLeaves()`, Apps Script ไม่ต้องแก้): ผู้ใช้งาน `{ id, kind: 'user', name, key = authNameKey(name), pinH, devs, deleted, prevNames, ...เวลา }` • รหัสกลางผู้ดูแลระบบ `{ id: 'au_role_admin', kind: 'role', pinH }` (ไม่มี = `AUTH_PINS.admin`) — เก็บลายเซ็น `authPinHash()` ไม่เก็บตัวเลข • ลบ = `deleted: true` (คืนค่าได้)
- ตัวช่วยหลักอยู่ในสคริปต์ v2.4 (ต้องประกาศก่อน `authInit`): `auUsers()` / `auFind(name)` / `auMe()` (`localStorage.hanuman_user_id`) / `authCheckPin(role, pin)` (รหัสส่วนตัวก่อน แล้วรหัสกลาง) / `authLoginApply()` • การเข้าสู่ระบบของเครื่อง `localStorage.hanuman_auth_cred = { via: 'role' | 'user', uid, h }` (`auCredOk()` / `auCredFor(U)`)
- `<script>` "v2.74.0" (ก่อนสคริปต์จัดการเมนู): `authGuard()` (หลัง `applyRemoteDB` / ทุก 4 วิ / หลังเข้าสู่ระบบ) ลงทะเบียนชื่อผู้แก้ไขเป็นผู้ใช้งาน • ถูกลบ = ออกจากระบบ + ล้างชื่อ • ถูกเปลี่ยนชื่อ = ใช้ชื่อใหม่ • รหัสที่ใช้เข้าถูกเปลี่ยน = ออกจากระบบ (`authKick()`) • `editEditorSave` ห่อไว้: ชื่อที่มีรหัสส่วนตัวต้องกรอกรหัส (`authPinAsk()`) / ชื่อที่ถูกลบใช้ไม่ได้ • หน้าต่าง `auOpen()` (ตั้งค่า › ผู้ใช้งาน / รหัสผ่าน `#auSettingsBox`) — `auRenameAsk` / `auPinAsk(id | 'role')` / `auPinClearAsk` / `auDelAsk` / `auRestore` / `auAddAsk` • รหัสห้ามซ้ำกัน (`auPinRead()`) • เปลี่ยนรหัสของตัวเองต้องอัปเดต cred ของเครื่องนี้ทันที (ไม่ให้ตัวเองหลุด) • สไตล์ใน `<style id="v74Styles">`
- ข้อความ "มีอะไรใหม่": `app-update-note` แสดงทุกคน • `app-update-note-owner` แสดงเฉพาะผู้ดูแลหลัก (`appUpdateNoteOf()`, ยังไม่เข้าสู่ระบบ = เก็บไว้แสดงหลังเข้าสู่ระบบ `hanuman_owner_note`) — แอปรุ่นเก่าอ่านเฉพาะ `app-update-note` จึงต้องเว้นว่างเมื่อไม่ต้องการให้คนอื่นเห็น

## v2.75.0 — รหัสส่วนตัวผู้ดูแลหลัก • เพิ่มผู้ดูแลหลักได้ • เข้าสู่ระบบอยู่แล้วไม่ต้องเข้าใหม่ (ผู้ใช้กำหนด)
- รหัสส่วนตัวเริ่มต้นของเจ้าของ (ณัฐดนัย วันจันทึก) = ลายเซ็น `OWNER_PIN_H` (ไม่เก็บตัวเลขในโค้ด) — ใช้เมื่อบัญชีเจ้าของไม่มี `pinH` (`auPinOf(U)` = รหัสที่ใช้จริง — อ่านรหัสส่วนตัวผ่านตัวนี้เสมอ) • ยังไม่มีบัญชีเจ้าของในข้อมูล → สร้างเมื่อเข้าสู่ระบบ `auEnsureOwner()` • ผู้ดูแลคนอื่นใช้รหัสกลางเดิม (9999)
- **ผู้ที่เข้าสู่ระบบอยู่แล้วไม่ต้องเข้าใหม่**: `authGuard()` ไม่บังคับรหัสกับเครื่องที่ใช้ชื่ออยู่แล้ว (รวมเครื่องที่ยังไม่ผูกบัญชี) — หลุดเฉพาะเมื่อรหัสที่ใช้ถูกเปลี่ยน: รหัสกลาง (cred) / รหัสส่วนตัวของชื่อนั้นเปลี่ยนหลังเครื่องเริ่มใช้ชื่อ (`localStorage.hanuman_user_ph = { uid, ph }`, `auPhSet()`) • เลือกชื่อใหม่ / เข้าสู่ระบบใหม่ด้วยรหัสกลาง จึงต้องกรอกรหัสส่วนตัว
- ผู้ดูแลหลักเพิ่มได้: ผู้ใช้งาน `primary: true` (`primaryAt` / `primaryBy`) — ตั้ง / ยกเลิกโดยเจ้าของคนเดียว `auPrimaryToggle(id)` / ติ๊กตอนเพิ่มผู้ใช้งาน (`#au_prim`) • ตรวจจากชื่อผู้แก้ไขของเครื่อง (`authIsOwner()` = เจ้าของ `authIsSuper()` หรือผู้ใช้ primary ที่เครื่องนี้ใช้ชื่อจริง `auIsMine(U)`)
- สิทธิ์ `auCanManage(U)`: เจ้าของ = ทุกบัญชี • ผู้ดูแลหลักที่เพิ่ม = ผู้ดูแลระบบทั่วไป + บัญชีตัวเอง (บัญชีเจ้าของ / ผู้ดูแลหลักคนอื่น จัดการไม่ได้) • ผู้ดูแลระบบทุกคนแก้ไข / เพิ่มข้อมูลส่วนอื่นได้เหมือนเดิม

## v2.76.0 — ผู้ใช้งาน: แยกผู้ดูแลระบบ / เจ้าหน้าที่ • ลบ = เอาออกจากรายชื่อ (ไม่ตัดสิทธิ์) • ผู้ร่วมดูแลหลัก (ผู้ใช้กำหนด)
- ผู้ใช้งานมี `role` = `'admin'` / `'staff'` — อ่านผ่าน `auRoleOf(U)` (ไม่มี role = ผู้ดูแลระบบ • ผู้ดูแลหลัก / ผู้ร่วมดูแลหลัก = ผู้ดูแลระบบเสมอ) • เครื่องเจ้าหน้าที่ที่ระบุชื่อผู้แก้ไขลงทะเบียนเป็นกลุ่มเจ้าหน้าที่ (`auStaffGuard()` ใน `authGuard()` / `auStaffPicked()` หลังบันทึกชื่อ) — ผูกบัญชีได้เฉพาะบัญชีที่ไม่มีรหัสส่วนตัว / ไม่ใช่ผู้ดูแลหลัก (`auStaffOk()`) • ใช้ชื่อในส่วนผู้ดูแลระบบ = ย้ายเป็นผู้ดูแลระบบ (`auLink(U, 'admin')` / `authAfterLogin`)
- **ลบ = เอาออกจากรายชื่อเท่านั้น ไม่ตัดสิทธิ์การใช้งาน** (ห้ามเพิ่มการบังคับออกจากระบบเมื่อถูกลบ): `auCredOk()` ผ่านเสมอสำหรับบัญชีที่ลบ • เครื่องที่ใช้ชื่อนั้นเลิกผูกบัญชีแต่ใช้ชื่อต่อได้ • `authGuard()` ไม่ลงทะเบียนชื่อที่ลบกลับเอง — เลือกชื่อ (`editEditorSave`) / เข้าสู่ระบบด้วยรหัสส่วนตัว (`authCheckPin` ค้นบัญชีที่ลบด้วย) = กลับเข้ารายชื่อ `auRevive()` • ลบแล้วสิทธิ์ผู้ร่วมดูแลหลักหาย (`primaryPrev` — เจ้าของคืนได้ใน `auRestore`) • ล้างรหัสส่วนตัวด้วยเลือกได้ (`#au_delpin`) • รหัสห้ามซ้ำรวมบัญชีที่ลบ
- หน้าต่าง `auOpen()`: ค้นหา `auFilter()` (`#au_q`) • ยอด `.au-cnt` • รายการผู้ดูแลระบบ / เจ้าหน้าที่ (`.au-list[data-g]`) • ที่ลบแล้ว "กลับเข้ารายชื่อ" • ปุ่มต่อแถว: แก้ไข `auEditAsk(id)` (ชื่อ / กลุ่ม `auRoleSegHtml()` / ผู้ร่วมดูแลหลัก — `auRenameAsk` = ตัวเดียวกัน) • รหัส (เฉพาะผู้ดูแลระบบ) • ตั้ง / ยกเลิกผู้ร่วมดูแลหลัก `auPrimaryToggle(id)` (เจ้าของคนเดียว, ตั้งรหัสส่วนตัวในหน้าต่างเดียวกันได้) • ลบ • เพิ่มผู้ใช้งานเลือกกลุ่มได้ (เจ้าหน้าที่ไม่มีรหัส) • ย้ายเป็นเจ้าหน้าที่ = ล้างรหัสส่วนตัว • สไตล์ใน `<style id="v76Styles">`

## v2.76.1 — รายชื่อผู้ใช้งานดึงชื่อเก่าจากประวัติ
- `auSeedHist()` (เรียกใน `auOpen()` / `auSettingsSync()`, ผู้ดูแลระบบ) เพิ่มชื่อผู้แก้ไขที่พบในประวัติแต่ยังไม่มีบัญชี — ต้นทาง `auHistScan()`: `editLog.s` (`who` / `adm.who`, กลุ่มจาก `by`) • `editLog.d` (`'ชื่อ | เครื่อง'` — กลุ่มจากเครื่อง `editStaffDevs()`, รูปแบบ `~s~` = ผู้ดูแล) • `supplyLog.by` (กลุ่มจาก `role`) — จำผลตามลายเซ็น (`_auSeen`)
- บัญชีที่ดึงมา `src: 'hist'` (ป้าย "จากประวัติการแก้ไข") • `createdAt` = ครั้งแรกที่พบ • เครื่องจากประวัติ • รหัสบัญชีคงที่ตามชื่อ (`auIdFor`) หลายเครื่องดึงพร้อมกันได้บัญชีเดียวกัน • ชื่อที่ลบออกจากรายชื่อแล้ว / ผู้ดูแลหลัก ไม่ดึง • แถวแสดง "แก้ไขล่าสุด" `auLastSeen(u)`

## v2.77.0 — ชื่อผู้ใช้เครื่อง (ผู้ดูแลระบบบังคับ) • ทะเบียนเครื่องถาวร (ผู้ใช้กำหนด)
- **ชื่อผู้แก้ไข = ตัวตนของผู้ใช้เครื่อง** — ผู้ดูแลระบบต้องระบุ: `authGuard()` เรียก `editEditorEnforce()` ทุกรอบ (ทุก 4 วิ / หลังรับข้อมูล / เข้าสู่ระบบ) นอกเหนือจาก `editStampSync()` • ป๊อปอัพ "กรุณาระบุชื่อผู้ใช้เครื่องนี้" • เจ้าหน้าที่ไม่บังคับ
- ทะเบียนเครื่อง `db.authUsers` kind `'dev'` = `{ id: auDevId(dev), dev, name, role, uid, firstAt, at, hist: [{ name, role, uid, at }] }` — **เก็บถาวร ห้ามล้าง / ตัดประวัติตามอายุ** • `auDevNote(name, role)` (ใน `authGuard()` ทั้งผู้ดูแล / เจ้าหน้าที่) เขียนเฉพาะเมื่อชื่อ / กลุ่ม / บัญชีเปลี่ยน • แต่ละเครื่องเขียนเฉพาะรายการของตัวเอง • สำเนาในเครื่อง `localStorage.hanuman_dev_hist` รวมกลับด้วย `auDevHistMerge()` • สร้างรายการใหม่หลังรับข้อมูลจาก Sheet (`_auRemoteOk`) หรือ 45 วิหลังเปิดแอป (กันเขียนทับประวัติใน Sheet) • `auUsers()` ไม่รวม kind `dev`
- การแก้ไขที่ไม่มีชื่อ (เครื่องยังไม่ระบุชื่อ) → `auDevWho(dev)` = ชื่อแรกในส่วนผู้ดูแลระบบของเครื่องนั้น (หรือบัญชีที่มีเครื่องนั้นใน `devs`) — ห่อ `editDTxt` / `editDShort` / `editWhoTxt` / `editWhoShort` แสดง "โดย <ชื่อ> (ระบุจากเครื่อง)"
- หน้าต่าง `auOpen()`: ส่วน "เครื่องที่ใช้งาน (ใครใช้เครื่องไหน)" `auDevSecHtml()` (`auShowDev`) — เครื่อง → ชื่อปัจจุบัน / กลุ่ม / ตั้งแต่ / เคยใช้ชื่อ + เครื่องที่เคยแก้ไขโดยยังไม่ระบุชื่อ (`_auAnon` จาก `auHistScan()`) • `AU_DEV_MAX` = 100

## v2.78.0 — เจ้าหน้าที่: ค้นหาการเบิก • ภารกิจทั้งหมด (ดูอย่างเดียว — ผู้ใช้กำหนด)
- โค้ดอยู่ใน `<script>` "v2.78.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v78Styles">` • หน้าใหม่อยู่ใน `STAFF_PAGES` + `EDIT_PAGE_SECS` • การ์ดบนหน้าหลักเจ้าหน้าที่ `swStaffCardsHtml()`
- **ดูอย่างเดียว ห้ามเพิ่มปุ่มคืน / แก้ไข / ลบ / บันทึก ในหน้าเหล่านี้** (คัดลอกข้อความได้)
- ค้นหาการเบิก หน้า `staff_who` (`renderStaffWho` / `swRefresh`): ข้อมูลจาก `whoIndex()` เฉพาะที่เบิกอยู่ / รอรับทราบการคืน (`swItems()` ตัด `go` / `ret` ออก — คืนแล้วไม่แสดงชื่อผู้เบิก ตามกฎ v2.48.0) • ค้นชื่อ / ชื่อเล่น (`swMatch`) → การ์ดบุคคล `swPersonHtml()` แยก เบิกรถ / เบิกวิทยุสื่อสาร / เบิกส่วนคลังอาวุธ (`SW_KINDS`) + รายการเบิกอื่นแยกตามหมวด • ตัวกรองประเภท `swKind` (แสดงเมื่อพิมพ์แล้ว) • **ยังไม่พิมพ์ = ช่องค้นหาอย่างเดียว ไม่แสดงรายชื่อผู้ที่เบิกอยู่ (v2.78.1 ผู้ใช้กำหนด)** • เลข / ทะเบียนที่ตรงกัน • คัดลอก `swCopy(key)`
- ภารกิจทั้งหมด หน้า `staff_missions` (`renderStaffMissions` / `smRefresh`, แท็บ `smUi.tab` = up / all / past เก็บใน `localStorage.hanuman_sm_ui`, ค้นหาชื่อภารกิจ / พื้นที่ / หน่วย / ชื่อกำลังพล `smText()`) → `staff_mission` (`renderStaffMission`: `opsViewHtml()` + `missionGeneralInfoHtml()` ไม่มีปุ่มแก้ไข)

## v2.79.0 — เจ้าหน้าที่บังคับใส่ชื่อผู้ใช้เครื่อง (ผู้ใช้กำหนด)
- **เข้าสู่ระบบส่วนเจ้าหน้าที่ต้องระบุชื่อเหมือนผู้ดูแลระบบ**: `editEditorEnforce()` บังคับทั้ง `admin` / `staff` • `authGuard()` สาขาเจ้าหน้าที่เรียก `editEditorEnforce()` เมื่อยังไม่มีชื่อ (ทุก 4 วิ / หลังรับข้อมูล / เข้าสู่ระบบ) • ป๊อปอัพบังคับเดิม (`_edForce`, ปิดไม่ได้จนกว่าจะบันทึกชื่อ / ออกจากระบบ) — ข้อความตามกลุ่มผู้ใช้
- ทุกบัญชีล้างชื่อ / บันทึกชื่อว่างไม่ได้ (`editEditorSave`, ปุ่ม "ล้างชื่อ" ไม่แสดง) • เจ้าหน้าที่เปลี่ยนชื่อได้ในหน้าต่างหมายเหตุ "แก้ไขล่าสุด" (`.es-dev` แสดงทุกกลุ่ม)
- ข้อความ v2.73.0 / v2.77.0 ที่ว่า "เจ้าหน้าที่ไม่บังคับ" ใช้ไม่ได้แล้ว

## v2.80.0 — คลังอาวุธ: แก้ไขตาราง (หัวข้อ / ข้อมูลหลายแถว) • ส่วนควบ (ผูกกับเลขของอุปกรณ์หลัก — ผู้ใช้กำหนด)
- โค้ดอยู่ใน `<script>` "v2.80.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v80Styles">`
- แก้ไขตาราง (หน้า `arm_item`): ปุ่ม "แก้ไขตาราง" ที่หัวตาราง (th ดำเนินการ `.armte-hb` / จอ ≤ 760px `.armte-mb`) → `armTEStart()` → ฉบับร่าง `armTE` (`rows` / `cols` / `lbl`) วาดใน `armSnRefresh()` → `armTEHtml()` / `armTEPaint()` → `armTESave()` (ยกเลิก / Esc `armTECancel()`, เปลี่ยนหน้า = ออกจากโหมด, `liveUiBusy` ไม่วาดใหม่ระหว่างแก้)
  - ชื่อหัวข้อคงที่ `it.colLbl = { no, sn, st }` อ่านผ่าน `armSnLbl(it, k)` (`ARM_LBL_DEF`) • หัวข้อเพิ่มเติม = คีย์ของ `s.x` (เปลี่ยนชื่อ = เปลี่ยนคีย์ทุกเลข / ลบ = ลบค่าทุกเลข) • `it.colsPin` = หัวข้อที่แสดงแม้ยังไม่มีข้อมูล (`armColsOf()` รวมให้)
  - เพิ่มข้อมูลหลายแถวพร้อมกัน `armTEFillGo()` (ต่อท้าย / ขึ้นต้น / แทนที่ / เฉพาะช่องว่าง + เลขท้ายเพิ่มทีละ 1 `armTEInc()`; แถวที่เลือก / ทุกแถว / ตามลำดับที่) • วางจาก Excel `armTEPaste()` (เพิ่มแถว / หัวข้อให้เมื่อไม่พอ) • เพิ่มแถวท้ายตาราง `armTERowAdd()` • ลบแถว = ทำเครื่องหมาย ลบจริงเมื่อบันทึก (ยืนยัน)
- ส่วนควบ: ฟอร์มรายการ (`armEditItem` ห่อ → `armAccFormInject()` หัวข้อ 3) ติ๊ก "เป็นส่วนควบของอุปกรณ์อื่น" + เลือกรายการหลัก (`armAccCands()` = รายการที่ใช้เลขประจำอุปกรณ์ ไม่ใช่ส่วนควบเอง) → `it.accOf` • จับคู่อัตโนมัติ `armAccAuto()` / `armAccMatch()` (เลข / ช่องเพิ่มเติมของส่วนควบ = เลขหลัก หรือช่องเพิ่มเติมของเลขหลักมีเลขส่วนควบ, เทียบด้วย `armAccK()`) → `s.par` • เลือกเอง `armAccPick()` → `armAccSet()` (`s.parM = 1`)
  - **เบิกเลขหลัก = ส่วนควบเบิกไปด้วยเสมอ**: `armAccSync()` เรียกใน `saveDB()` — ตั้ง `s.out / who / whoPid / at / note` ตามเลขหลัก + `s.accOut = เลขหลัก` (แสดง "เบิกแล้ว") • คืนเลขหลัก = คืนส่วนควบ (`s.ret` จากการคืนของเลขหลัก) • บันทึกประวัติ `supplyLog` เอง • ส่วนควบที่เบิกแยกไว้ก่อน (ไม่มี `accOut`) ไม่ทับ • ยกเลิกผูก / ยกเลิกส่วนควบ = ยังเบิกอยู่ (ไม่คืนเอง)
  - เลขที่มี `accOut` คืนแยกไม่ได้ (หน้าต่างคืน / `rtnArm` / `supLogRetOf` ข้าม) → ปุ่ม "คืนพร้อมหลัก" `armAccGoParent()` • เปลี่ยนเลขของรายการหลัก (`armSnSubmit` / แก้ไขตาราง) → `armAccRenameRefs()`
  - แสดง: กล่อง `armAccBoxHtml()` ใต้ข้อมูลเพิ่มเติมของรายการ • คอลัมน์ `armAccColInfo()` ("ติดกับ" ในรายการส่วนควบ / "ส่วนควบ" ในรายการหลัก) • หมายเหตุในหน้าต่างเบิก-คืน / แก้ไขเลข
- `armSubmitItem()` คงฟิลด์อื่นของเลข (`ret`, `par` ฯลฯ) แล้ว (เดิมเหลือเฉพาะ sn / out / who / at / note / x) • Apps Script ไม่ต้องแก้

## v2.81.0 — แก้ไขตาราง: ซ่อน / แสดงหัวข้อ • หัวข้อส่วนควบแก้ชื่อ / ซ่อนได้ • ช่องส่วนควบแสดงเฉพาะเลข
- โหมดแก้ไขตาราง (`armTE`): ปุ่มตา `.hd` ที่หัวข้อ → `armTEColHide(id | '@acc' | '*', show?)` • แถบ `#armTEHid` (`armTEHidHtml()`) แสดง / ซ่อนทีละหัวข้อ + แสดงทั้งหมด / ซ่อนทั้งหมด • ตารางวาดเฉพาะหัวข้อที่แสดง `armTEVis()` (วางจาก Excel ลงเฉพาะหัวข้อที่แสดง • เลื่อนหัวข้อข้ามหัวข้อที่ซ่อน) • ข้อมูลในหัวข้อที่ซ่อนไม่หาย
- การซ่อนเป็นรูปแบบการแสดงของเครื่อง: ใช้ `localStorage.hanuman_arm_cols` เดียวกับชิป "ช่องเพิ่มเติม" (`armTEHidPersist()` เขียนทันที • บันทึกตารางเขียนชื่อหัวข้อใหม่) • หัวข้อส่วนควบใช้คีย์ `ARM_ACC_COLK` (`'@acc'`)
- หัวข้อส่วนควบ: ชื่อ `it.colLbl.acc` (ซิงค์ทุกเครื่อง) — `armAccColInfo(it)` คืน `{ def, lbl }` • แก้ชื่อ / ซ่อนได้ในโหมดแก้ไขตาราง (ช่องข้อมูลส่วนควบในโหมดนี้ดูอย่างเดียว `.armte-ro`) • ชิปในช่อง "ส่วนควบ" แสดงเฉพาะเลข (ชื่อรายการอยู่ใน title) • สไตล์ใน `<style id="v81Styles">`

## v2.82.0 — คลังอาวุธ: ซ่อนได้ทุกหัวข้อ รวมถึง ลำดับ / เลขประจำอุปกรณ์ / สถานะ (ผู้ใช้กำหนด)
- หัวข้อหลักใช้คีย์ `ARM_FIX_COLK = { no: '@no', sn: '@sn', st: '@st' }` ในรายการหัวข้อที่ซ่อน `localStorage.hanuman_arm_cols` (รูปแบบการแสดงของเครื่อง) • อ่านด้วย `armFixHid(it)`
- ตารางปกติ (`armSnRefresh`): ไม่วาดคอลัมน์ที่ซ่อน • ซ่อนทุกหัวข้อ = ยังแสดงเลขประจำอุปกรณ์ • แถบ "หัวข้อ" เหนือตาราง `armColChipsHtml()` แสดงเสมอ (ลำดับ / เลข / ส่วนควบ / ช่องเพิ่มเติม / สถานะ)
- โหมดแก้ไขตาราง: `armTE.fix` — ปุ่มตาที่หัวข้อหลัก (`.armte-hc.fx`) + ชิปในแถบ `#armTEHid` • "ซ่อนทั้งหมด" คงเลขประจำอุปกรณ์ไว้ (ซ่อนเลขได้ทีละหัวข้อ) • วางจาก Excel ข้ามคอลัมน์เลขเมื่อซ่อน • `armTEFixKeys()` / `armTEHidN()` / `armTEFixLbl()`

## v2.82.1 — แก้ "แก้ไขล่าสุด — ผู้ใช้งาน / รหัสผ่าน" เปลี่ยนเองทุกนาที
- ต้นเหตุ: ทะเบียนเครื่อง (v2.77.0) ใช้รหัสรายการตามชื่อเครื่อง `auDevId(dev)` — เครื่องคนละเครื่องที่ชื่ออัตโนมัติเหมือนกัน (เช่น "Mac • แอป") ใช้รายการเดียวกัน แล้ว `auDevNote()` ของแต่ละเครื่องเขียนชื่อของตัวเองทับสลับกันทุกรอบซิงค์ (+ ประวัติ `hist` ยาวขึ้นเรื่อย ๆ) • การเขียนของเครื่องเจ้าหน้าที่ไม่แสดงในหมายเหตุ จึงเห็นเฉพาะฝั่งผู้ดูแลที่เขียนกลับ
- แก้: รหัสประจำเครื่องจริง `auDevKey()` (สุ่มครั้งเดียว `localStorage.hanuman_dev_key`; เก็บไม่ได้ = ไม่ลงทะเบียน) → รายการ `adk_<hash>` (`auDevIdK(dk)`, ฟิลด์ `dk`) • สำเนาประวัติในเครื่อง `hanuman_dev_hist` ผูกกับ `dk`
- รายการเดิม `ad_<hash ชื่อเครื่อง>` ไม่เขียนแล้ว แต่เก็บถาวร (ห้ามลบ) — `auDevRecs()` ซ่อนเมื่อมีรายการแบบ `dk` ชื่อเครื่องเดียวกัน • `auDevWho(dev)` อ่านจากทุกรายการชื่อเครื่องนั้น (`auDevRecsOf()` เรียงตาม `firstAt`)
- **ข้อมูลที่ซิงค์ทุกเครื่องที่แต่ละเครื่องเขียนเป็นประจำ ห้ามใช้ชื่อเครื่อง (`editDevice()`) เป็นรหัสรายการ** — ชื่อเครื่องซ้ำกันได้

## v2.83.0 — คลังอาวุธ: เลื่อนได้ทุกหัวข้อ / หัวข้อหลัก / เลื่อนแถว • หน้าหลักเจ้าหน้าที่กระชับ (ผู้ใช้กำหนด)
- ลำดับหัวข้อทั้งหมดของตารางเลข `it.colOrd` (ซิงค์ทุกเครื่อง) — โทเค็น `'@no'` / `'@sn'` / `'@acc'` / `'@st'` หรือชื่อช่องเพิ่มเติม • อ่านผ่าน `armColOrd(it)` (`armOrdMerge()` แทรกหัวข้อที่ไม่อยู่ใน colOrd ต่อจากหัวข้อก่อนหน้าในลำดับเริ่มต้น `armOrdDef()`) • ตารางปกติ (`armSnRefresh`) / ปุ่มหัวข้อ (`armColChipsHtml`) / แถบซ่อนในโหมดแก้ไข เรียงตามนี้ • ไม่มี colOrd = ลำดับเดิม (ลำดับ / เลข / ส่วนควบ / ช่องเพิ่มเติม / สถานะ)
- **หัวข้อแรก (ไม่นับ “ลำดับ”) = หัวข้อหลักของรายการ** `armMainCol(it)` / `armMainVal(it, s)` — ตารางแสดง ★ + ตัวหนา (`.armsn-main`, จอแคบขึ้นเป็นบรรทัดแรกของการ์ด) • “ซ่อนทั้งหมด” คงหัวข้อหลักไว้ (เดิมคงเลขประจำอุปกรณ์)
- โหมดแก้ไขตาราง (`<script>` "v2.83.0" ก่อนสคริปต์จัดการเมนู): `armTE.ord` (รหัสหัวข้อ c0… + โทเค็นคงที่ `ARM_TE_FIXT`) • ทุกหัวข้อมีปุ่ม ◀ ▶ `armTEColMove(tok, d)` (ข้ามหัวข้อที่ซ่อน) + ☆ ตั้งเป็นหัวข้อหลัก `armTEColMain(tok)` • `armTEOrdSync()` เรียง `T.cols` ตาม ord • หัวข้อใหม่ `armTEOrdAdd()` • `armTEVO()` = หัวข้อที่แสดงตามลำดับ (วางจาก Excel ลงตามลำดับนี้) • `armTEMainTok()`
- เลื่อนแถว: ▲▼ ต่อแถว `armTERowMove(id, d)` (แถวที่เลือกหลายแถวเลื่อนพร้อมกัน) / ที่เลือกไปบนสุด–ล่างสุด `armTESelMove()` → บันทึกเรียง `it.serials` ตามตาราง (บันทึกประวัติ “เรียงแถวใหม่” / “เรียงหัวข้อใหม่ (หัวข้อหลัก: …)”)
- หน้าหลักเจ้าหน้าที่ (`renderStaffHome`): หัวสั้น + สรุปผลตรวจรถวันนี้ในหัว (`.stf-vc`) + เมนูเป็นไทล์ `.stf-grid` / `.stf-t` (มือถือ 2 คอลัมน์ / ≥ 900px 3 คอลัมน์) — `lnStaffCardHtml()` / `swStaffCardsHtml()` ไม่ได้ใช้บนหน้านี้แล้ว • หน้าเบิก / ยืม: ปุ่มใหญ่ 4 ปุ่มกระชับบนจอ ≤ 520px • สไตล์ใน `<style id="v83Styles">`

## v2.83.1 — ค้นหาการเบิก (เจ้าหน้าที่): ค้นชื่อเล่นได้ครบ
- ต้นเหตุ: `swPersonOf(x)` ผูกกำลังพลด้วย `pid` อย่างเดียว — รายการคลังอาวุธที่ผู้เบิกเป็นชื่อ (จากไฟล์นำเข้า เช่น "ร.ต.อ.ชื่อ นามสกุล" / "… / หนุมาน") ไม่ผูกกับกำลังพล → ค้นชื่อเล่นไม่เจอ และแยกเป็นการ์ด "ไม่อยู่ในข้อมูลกำลังพล"
- แก้: `swPersonByName(who)` (ตัดหน่วยท้ายชื่อ `swNameCore()` → ชื่อเต็มตรงกัน หรือ ชื่อ+นามสกุลตรงกันโดยไม่สนยศ — เฉพาะเมื่อพบคนเดียว, จำผลตาม `dbEditSeq` / อาร์เรย์กำลังพล) • จัดกลุ่ม / คัดลอกใช้ `swKeyOf(x)` (= รหัสกำลังพลเมื่อจับคู่ได้) แทน `whoPersonKey(x)`

## v2.84.0 — หัวแอปบนมือถือเป็นระเบียบ • หน้าแรกทันสมัย / เป็นทางการ
- โค้ดอยู่ใน `<script>` "v2.84.0" (ก่อนสคริปต์จัดการเมนู) • สไตล์ใน `<style id="v84Styles">` (ท้าย `<head>`)
- มือถือ (< 640px) หัวแอป = ตรา + HANUMAN (`.app-brand`) | กลุ่มซิงค์ • กระดิ่ง • ปุ่มเมนู `#hdrMoreBtn` • หน้าหลัก — ปุ่ม 38px สีเดียวกันทุกปุ่ม • โหมดจอ / ตั้งค่า / `#authChip` / `.hdr-sep` ซ่อนบนมือถือ → อยู่ในเมนู `#hdrMorePanel` (`hdrMoreToggle()` / `hdrMoreShow()` / `hdrMoreRender()` / `hdrMoreClose()`: ผู้ใช้ + บทบาท, โหมดหน้าจอ `HDR_THEMES` → `setAppTheme()`, หน้าหลัก, ตั้งค่าระบบ (ผู้ดูแลระบบ), ออกจากระบบ) • จอ ≥ 640px ไม่แสดงปุ่มเมนู (หัวแอปแบบเดิม) — ปุ่มใหม่บนหัวแอปที่ไม่ต้องการบนมือถือ ให้ซ่อนใน v84Styles แล้วเพิ่มในเมนูนี้แทน
- หน้าแรก: แถบวันที่วันนี้ + ปุ่มจัดการ `.home-bar` (`homeDateChipHtml()`) • ไอคอนหัวส่วน `.mnu-sec-ic` เป็นกรมท่า-ทอง • เช็คยอดกำลังพล: ช่องตัวเลขเป็นกริดตรงแนว (`.hr-stats` / `.hr-st`, ป้ายยาว|สั้น `'ยาว|สั้น'` → `.hr-l-l` / `.hr-l-s`) • มือถือ: เมนูย่อยเช็คยอด (`.hr-subs`) และเมนูลัด (`.mnu-sc-grid`) เป็นรายการในกล่องเดียวเหมือนเมนูหลัก (ลูกศร › ชุดเดียวกัน)

## v2.85.0 — แผงด้านข้างบนจอกว้าง (ซ่อน / แสดงได้ — ผู้ใช้กำหนด)
- จอ ≥ 1560px (`RAIL_MIN_W`) และเข้าสู่ระบบแล้ว: `#appMain` เป็นกริด [`#railL` | `#appCenter` (= `#appContent` + `#editStamp`, กว้างสุดเท่าเดิม 1216px) | `#railR`] — `body.rail-on` ตั้งใน `railSync()` (เรียกหลัง `render()` / ทุก 15 วิ / เปลี่ยนขนาดจอ) • จอเล็กกว่านี้ไม่มีแผง เนื้อหาเหมือนเดิม
- ซ้าย "วันนี้" `railLeftHtml()`: นาฬิกา `#railClock` (ทุก 1 วิ) + วันที่ • เวรหนุมานวันนี้ `railDutyHtml()` (`dhOn` + ประชุมเปลี่ยนเวร `dhNextMeet`) • ภารกิจวันนี้ / ถัดไป `railMissionsHtml()` (ไม่เกิน 4, ไม่รวมที่ยกเลิก)
- ขวา "ภาพรวม" `railRightHtml()`: ต้องดำเนินการ (ผู้ดูแลระบบ — `ntfItems()` / รอรับทราบการคืน) • เบิกอยู่ (`lnCounts()` / `armSum()`) • ไปยังหน้า (ผู้ดูแล = `mnuVisible('home')` ไฮไลต์ตาม `RAIL_SEC` • เจ้าหน้าที่ = `RAIL_STAFF_NAV` เฉพาะ `STAFF_PAGES`)
- **ดูอย่างเดียว** — ไม่มีปุ่มแก้ไข / บันทึกในแผง • ย่อ / แสดง `railToggle('l' | 'r')` → แถบแคบ 46px (`.rl-mini`, `body.rail-l-min` / `rail-r-min`) — รูปแบบการแสดงของเครื่อง `localStorage.hanuman_rails` (ไม่ซิงค์) • วาดใหม่เฉพาะเมื่อ HTML เปลี่ยน (`_railSig`) • สไตล์ใน `<style id="v85Styles">`
