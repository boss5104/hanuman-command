/**
 * HANUMAN TACTICAL COMMAND — Google Apps Script backend (v5)
 *
 * • เก็บฐานข้อมูลหลักทั้งหมดในแผ่นงาน "Database_JSON" แบบแบ่งชิ้น (ไม่ติดเพดาน 50,000 ตัวอักษร/เซลล์)
 * • แผ่นงาน "สถานะกำลังพล" และ "สถานะยานพาหนะ" ซิงค์ 2 ทาง
 *     - เพิ่มแถวใหม่ใน Google Sheet  -> ระบบเพิ่มเข้าแอปให้อัตโนมัติ
 *     - แก้ไขข้อมูลในเซลล์           -> แอปจะอัปเดตตาม
 *     - ลบแถวใน Google Sheet        -> ลบออกจากแอป
 * • แผ่นงาน ตารางเวรหนุมาน / ตารางเวร_ว5 / ตารางภารกิจ = แสดงผล (แก้ไขผ่านแอป)
 * • ตอบกลับเป็น JSON ที่อ่านผลได้จริง (แอปรู้ว่าบันทึกสำเร็จหรือไม่)
 *
 * v3–v4 (ใช้คู่กับแอป v2.41.1 ขึ้นไป — แอปเวอร์ชันเก่ายังใช้ได้ตามเดิม):
 * • รวมข้อมูลจากหลายเครื่องทีละรายการตามเวลาแก้ไข (db.editLog) — เครื่องที่มีข้อมูลเก่าไม่ทับการแก้ไขล่าสุดของเครื่องอื่นอีกต่อไป
 *   (เดิม: เครื่องที่ยังไม่ได้โหลดข้อมูลล่าสุด ส่งข้อมูลทั้งก้อนทับ => เบอร์โทร / ข้อมูลที่เพิ่งแก้ในเครื่องอื่นหาย)
 * • รายการที่ลบแล้วไม่ฟื้นกลับ (เครื่องหมายลบ editLog.x) — เดิมรายการที่ลบ (เช่น เวรเดิมที่ถูกแทนที่) กลับมาซ้อน ทำให้ตารางเวรซ้ำ
 * • v4: เครื่องหมายลบเก็บถาวร ไม่มีวันหมดอายุ (v3 เก็บ 120 วัน) — ข้อมูลจริงไม่มีการลบอัตโนมัติ ลบเฉพาะเมื่อผู้ดูแลกดลบในแอป
 * • แผ่นงาน "ตารางเวรหนุมาน" แสดงตารางที่จัดระเบียบแล้ว (ทีมละ 1 เวรต่อวัน ใช้รายการที่บันทึกล่าสุด)
 * • ตอบกลับ gsVer เพื่อให้แอปตรวจว่าใช้ Apps Script เวอร์ชันล่าสุดหรือไม่
 *
 * v5 (ใช้คู่กับแอป v2.51.0 ขึ้นไป) — ดึง / บันทึกเร็วขึ้น ไม่อ่าน / เขียนข้อมูลที่ไม่เปลี่ยนซ้ำ:
 * • getAll&since=<rev>: ข้อมูลไม่เปลี่ยน => ตอบ { same: true } ทันที (ไม่อ่านฐานข้อมูล ไม่ส่งข้อมูลกลับ)
 *                       มีการเปลี่ยน   => ส่งเฉพาะส่วนที่เปลี่ยนหลัง rev นั้น ({ part: true }) — meta.secRev เก็บ rev ล่าสุดที่แต่ละส่วนเปลี่ยน
 * • syncPart: แอปส่งเฉพาะส่วนที่แก้ไข (ส่วนอื่นใช้ของเดิมใน Sheet) • ตอบกลับเฉพาะส่วนที่ต่างจากที่แอปมี (delta)
 * • Database_JSON เขียนใหม่เฉพาะแถวที่เปลี่ยน (ส่วนที่แก้ล่าสุดอยู่ท้าย) • แผ่นงานแสดงผล / กำลังพล / ยานพาหนะ เขียนเมื่อข้อมูลเปลี่ยนเท่านั้น
 *
 * ติดตั้ง: Extensions › Apps Script › วางทับ Code.gs เดิมทั้งหมด › บันทึก
 *         Deploy › Manage deployments › ✏️ แก้ไข › Version: New version › Deploy (URL เดิมไม่เปลี่ยน)
 */
var GS_VER = 5;
var DB_SHEET = 'Database_JSON';
var CHUNK = 45000;
var DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/* ---------- mapping หัวตาราง (รองรับชื่อหัวตารางหลายแบบ) ---------- */
var PERSONNEL_SPEC = {
  sheet: 'สถานะกำลังพล', key: 'personnel', match: ['firstName', 'lastName'],
  cols: [
    { k: 'rank', h: ['ยศ'] },
    { k: 'firstName', h: ['ชื่อ'] },
    { k: 'lastName', h: ['นามสกุล', 'สกุล'] },
    { k: 'nickname', h: ['ชื่อเล่น'] },
    { k: 'position', h: ['ตำแหน่ง'] },
    { k: 'team', h: ['ทีม', 'สังกัด', 'ชุด'], out: function (v) { return v || '-'; }, inp: function (v) { return v === '-' ? '' : v; } },
    { k: 'phone', h: ['เบอร์โทร', 'โทรศัพท์', 'เบอร์โทรศัพท์', 'เบอร์', 'เบอร์มือถือ', 'โทร'], text: true },
    { k: 'note', h: ['หมายเหตุ'] },
    { k: 'category', h: ['ประเภท', 'ชั้นยศ'], out: function (v) { return v === 'officer' ? 'นายตำรวจ' : v === 'trooper' ? 'ชั้นประทวน' : (v || ''); }, inp: function (v) { return /นาย|สัญญาบัตร|officer/i.test(v) ? 'officer' : /ประทวน|trooper/i.test(v) ? 'trooper' : ''; } }
  ]
};
var VEHICLE_SPEC = {
  sheet: 'สถานะยานพาหนะ', key: 'vehicles', match: ['plate'],
  cols: [
    { k: 'type', h: ['ประเภท', 'ประเภทรถ'] },
    { k: 'brand', h: ['ยี่ห้อ/รุ่น', 'ยี่ห้อ', 'รุ่น', 'ยี่ห้อรุ่น'] },
    { k: 'plate', h: ['ทะเบียน', 'ป้ายทะเบียน'] },
    { k: 'status', h: ['สถานะ'] },
    { k: 'note', h: ['หมายเหตุ'] }
  ]
};
var EXPORT_SPECS = [
  { sheet: 'ตารางเวรหนุมาน', key: 'dutyHanuman', prep: function (list) { return resolveDuty_(list); }, cols: [{ k: 'team', h: ['ทีม'] }, { k: 'status', h: ['สถานะ'] }, { k: 'startDate', h: ['วันเริ่มต้น', 'วันที่เริ่ม'] }, { k: 'endDate', h: ['วันสิ้นสุด', 'ถึงวันที่'] }, { k: 'note', h: ['หมายเหตุ'] }] },
  { sheet: 'ตารางเวร_ว5', key: 'dutyW5', cols: [{ k: 'date', h: ['วันที่'] }, { k: 'officer', h: ['ผู้อำนวยการเวร', 'นายตำรวจเวร'] }, { k: 'teamMembers', h: ['ชุดเวร', 'กำลังพล'] }, { k: 'note', h: ['หมายเหตุ'] }] },
  { sheet: 'ตารางภารกิจ', key: 'missions', cols: [{ k: 'date', h: ['วันที่'] }, { k: 'name', h: ['ชื่อภารกิจ', 'ภารกิจ'] }, { k: 'supportUnit', h: ['หน่วยที่สนับสนุน', 'หน่วยสนับสนุน'] }, { k: 'teamUsed', h: ['ทีมที่ใช้'] }, { k: 'commander', h: ['ผู้บังคับบัญชา', 'ผู้ควบคุม'] }, { k: 'personnelCount', h: ['จำนวนกำลังพล'] }, { k: 'appointmentSchedule', h: ['นัดหมาย', 'เวลานัดหมาย'] }, { k: 'note', h: ['หมายเหตุ'] }] }
];
var ID_H = ['รหัส', 'รหัส (ห้ามแก้)', 'id', 'ID'];
var SIG_H = '_sig';

function doGet(e) {
  var p = (e && e.parameter) || {};
  return out_(handle_(p));
}
function doPost(e) {
  var b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { }
  return out_(handle_(b));
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function handle_(req) {
  try {
    var a = req.action || 'getAll';
    if (a === 'ping') return { ok: true, now: Date.now(), name: SpreadsheetApp.getActive().getName(), gsVer: GS_VER };
    if (a === 'getAll') return getAll_(req);
    if (a === 'syncAll') return syncAll_(req, false);
    if (a === 'syncPart') return syncAll_(req, true); // v5: ส่งเฉพาะส่วนที่แก้ไข
    return { ok: false, error: 'unknown action: ' + a, gsVer: GS_VER };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err), gsVer: GS_VER };
  }
}

/* ---------- Database_JSON (แบ่งชิ้น) ---------- */
function dbSheet_() {
  var ss = SpreadsheetApp.getActive(); var sh = ss.getSheetByName(DB_SHEET);
  if (!sh) sh = ss.insertSheet(DB_SHEET);
  return sh;
}
function readStore_() {
  var sh = dbSheet_(); var n = sh.getLastRow(); var store = { meta: { rev: 0, sheetIds: {} }, db: null, txt: {}, vals: null };
  if (n < 1) return store;
  var vals = sh.getRange(1, 1, n, Math.max(3, sh.getLastColumn())).getValues();
  if (String(vals[0][0]) === 'key' && String(vals[0][1]) === 'part') {
    store.vals = vals; // v5: ใช้เทียบตอนเขียน (เขียนเฉพาะแถวที่เปลี่ยน)
    var parts = {};
    for (var i = 1; i < vals.length; i++) {
      var k = String(vals[i][0] || ''); if (!k) continue;
      (parts[k] = parts[k] || []).push([Number(vals[i][1]) || 0, String(vals[i][2] == null ? '' : vals[i][2])]);
    }
    var db = {};
    Object.keys(parts).forEach(function (k) {
      var txt = parts[k].sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).join('');
      try { var v = JSON.parse(txt); if (k === '__meta') store.meta = v; else { db[k] = v; store.txt[k] = txt; } } catch (e) { }
    });
    store.db = Object.keys(db).length ? db : null;
    if (!store.meta.sheetIds) store.meta.sheetIds = {};
    return store;
  }
  // รูปแบบเก่า: หา JSON ที่มี personnel/missions ในเซลล์ใด ๆ
  var joined = '';
  for (var r = 0; r < vals.length; r++) for (var c = 0; c < vals[r].length; c++) {
    var s = String(vals[r][c] == null ? '' : vals[r][c]); if (!s) continue;
    try { var o = JSON.parse(s); if (o && (o.personnel || o.missions)) { store.db = o; return store; } } catch (e) { joined += s; }
  }
  try { var o2 = JSON.parse(joined); if (o2 && (o2.personnel || o2.missions)) store.db = o2; } catch (e) { }
  return store;
}
// v5: meta.secRev[ส่วน] = rev ล่าสุดที่ส่วนนั้นเปลี่ยน (ใช้ส่งเฉพาะส่วนที่เปลี่ยน) • เรียงส่วนที่ไม่ค่อยเปลี่ยนไว้ก่อน
//     แล้วเขียนเฉพาะแถวตั้งแต่จุดแรกที่ต่างจากของเดิม (เดิมล้างแล้วเขียนใหม่ทั้งแผ่นงานทุกครั้ง)
function writeStore_(db, meta, st) {
  var txt = {}, old = (st && st.txt) || {};
  Object.keys(db).forEach(function (k) { txt[k] = JSON.stringify(db[k] == null ? null : db[k]); });
  if (!meta.secRev || typeof meta.secRev !== 'object') { meta.secRev = {}; meta.secBase = meta.rev || 0; }
  Object.keys(txt).forEach(function (k) { if (old[k] !== txt[k]) meta.secRev[k] = meta.rev || 0; });
  Object.keys(meta.secRev).forEach(function (k) { if (!(k in txt)) delete meta.secRev[k]; });
  var keys = Object.keys(txt).map(function (k, i) { return [k, i]; })
    .sort(function (a, b) { return ((meta.secRev[a[0]] || 0) - (meta.secRev[b[0]] || 0)) || (a[1] - b[1]); })
    .map(function (x) { return x[0]; });
  var rows = [['key', 'part', 'data']];
  var put = function (k, t) {
    for (var p = 0, i = 0; p < t.length || i === 0; p += CHUNK, i++) rows.push([k, i, "'" + t.substr(p, CHUNK)]);
  };
  keys.forEach(function (k) { put(k, txt[k]); });
  put('__meta', JSON.stringify(meta));
  var sh = dbSheet_();
  var vals = st && st.vals, from = 0;
  if (vals && vals.length) {
    var lim = Math.min(vals.length, rows.length);
    while (from < lim && String(vals[from][0]) === String(rows[from][0]) && String(vals[from][1]) === String(rows[from][1])
      && String(vals[from][2] == null ? '' : vals[from][2]) === (from ? rows[from][2].slice(1) : rows[from][2])) from++;
    if (from < rows.length) sh.getRange(from + 1, 1, rows.length - from, 3).setValues(rows.slice(from));
    if (vals.length > rows.length) sh.getRange(rows.length + 1, 1, vals.length - rows.length, Math.max(3, vals[0].length)).clearContent();
  } else {
    sh.clearContents();
    sh.getRange(1, 1, rows.length, 3).setValues(rows);
    sh.getRange(1, 1, 1, 3).setFontWeight('bold');
  }
  saveProps_(meta, rows.length);
  return txt;
}
// v5: สถานะล่าสุดสำหรับตรวจแบบเร็ว (getAll&since=) โดยไม่ต้องอ่านฐานข้อมูลทั้งหมด
function saveProps_(meta, nRows) {
  try {
    PropertiesService.getScriptProperties().setProperties({ hm_rev: String(meta.rev || 0), hm_rows: String(nRows), hm_sheet: sheetSig_() });
  } catch (e) { }
}
// ลายเซ็นของแผ่นงานที่แก้ไขได้ 2 ทาง (กำลังพล / ยานพาหนะ) — แก้ในชีตแล้วการตรวจแบบเร็วจะรู้
function sheetSig_() {
  var ss = SpreadsheetApp.getActive(), out = [];
  [PERSONNEL_SPEC, VEHICLE_SPEC].forEach(function (spec) {
    var sh = ss.getSheetByName(spec.sheet);
    if (!sh) { out.push('-'); return; }
    var lr = sh.getLastRow(), lc = sh.getLastColumn();
    out.push(lr && lc ? JSON.stringify(sh.getRange(1, 1, lr, lc).getDisplayValues()) : '0');
  });
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, out.join('\u0001'), Utilities.Charset.UTF_8));
}
// ส่วนที่เปลี่ยนหลัง rev ที่แอปมี (null = บอกไม่ได้ ต้องส่งทั้งหมด)
function changedSince_(meta, since) {
  if (isNaN(since) || !meta.secRev || since < (meta.secBase || 0) || since > (meta.rev || 0)) return null;
  return function (k) { return (meta.secRev[k] || 0) > since; };
}

/* ---------- utilities ---------- */
function str_(v) { return v == null ? '' : String(v).trim(); }
function newId_(prefix) { return prefix + '_' + new Date().getTime().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function sig_(spec, item) {
  var s = spec.cols.map(function (c) { return str_(c.out ? c.out(item[c.k]) : item[c.k]); }).join('␟');
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s, Utilities.Charset.UTF_8)).slice(0, 12);
}
function normPhone_(v) {
  var s = str_(v).replace(/^'/, '');
  if (/^[1-9]\d{7,8}$/.test(s)) s = '0' + s;
  return s;
}
var RANKS_ORDER = ['พล.ต.อ.', 'พล.ต.ท.', 'พล.ต.ต.', 'พ.ต.อ.', 'พ.ต.ท.', 'พ.ต.ต.', 'ร.ต.อ.', 'ร.ต.ท.', 'ร.ต.ต.', 'ด.ต.', 'จ.ส.ต.', 'ส.ต.อ.', 'ส.ต.ท.', 'ส.ต.ต.'];
function rankOrder_(r) {
  var n = str_(r).replace(/\s+/g, ''); var i = RANKS_ORDER.indexOf(n); if (i >= 0) return i;
  for (var j = 0; j < RANKS_ORDER.length; j++) if (n.indexOf(RANKS_ORDER[j]) === 0) return j + 0.5;
  return 999;
}
function isOfficerRank_(r) { var o = rankOrder_(r); return o <= 8.5; }

/* ---------- อ่าน/เขียนแผ่นงานแบบอ่านง่าย ---------- */
function findHeader_(sh, spec) {
  var lastCol = Math.max(1, sh.getLastColumn()); var lastRow = sh.getLastRow();
  var top = lastRow ? sh.getRange(1, 1, Math.min(6, lastRow), lastCol).getValues() : [];
  for (var r = 0; r < top.length; r++) {
    var row = top[r].map(str_); var hits = 0;
    spec.cols.forEach(function (c) { if (c.h.some(function (h) { return row.indexOf(h) >= 0; })) hits++; });
    if (hits >= Math.min(2, spec.cols.length)) return { row: r + 1, headers: row };
  }
  return null;
}
function ensureSheet_(spec, twoWay) {
  var ss = SpreadsheetApp.getActive(); var sh = ss.getSheetByName(spec.sheet);
  if (!sh) sh = ss.insertSheet(spec.sheet);
  var hd = findHeader_(sh, spec);
  if (!hd) {
    var heads = spec.cols.map(function (c) { return c.h[0]; }).concat(twoWay ? [ID_H[0], SIG_H] : [ID_H[0]]);
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold').setBackground('#0a1128').setFontColor('#e6c25b');
    sh.setFrozenRows(1);
    hd = { row: 1, headers: heads };
  }
  // เพิ่มคอลัมน์ที่ขาด (ต่อท้ายหัวตาราง)
  var headers = hd.headers.slice(); while (headers.length && !headers[headers.length - 1]) headers.pop();
  var map = {};
  spec.cols.forEach(function (c) { var i = -1; c.h.some(function (h) { i = headers.indexOf(h); return i >= 0; }); map[c.k] = i; });
  var need = [];
  spec.cols.forEach(function (c) { if (map[c.k] < 0) need.push([c.k, c.h[0]]); });
  var idIdx = -1; ID_H.some(function (h) { idIdx = headers.indexOf(h); return idIdx >= 0; });
  if (idIdx < 0) need.push(['__id', ID_H[0]]);
  var sigIdx = headers.indexOf(SIG_H);
  if (twoWay && sigIdx < 0) need.push(['__sig', SIG_H]);
  need.forEach(function (n) {
    var col = headers.length; headers.push(n[1]);
    sh.getRange(hd.row, col + 1).setValue(n[1]).setFontWeight('bold');
    if (n[0] === '__id') idIdx = col; else if (n[0] === '__sig') sigIdx = col; else map[n[0]] = col;
  });
  if (need.length) {
    try { if (idIdx >= 0) sh.hideColumns(idIdx + 1); if (sigIdx >= 0) sh.hideColumns(sigIdx + 1); } catch (e) { }
  }
  return { sh: sh, headerRow: hd.row, width: headers.length, map: map, idIdx: idIdx, sigIdx: sigIdx };
}
function readRows_(spec, info) {
  var sh = info.sh; var first = info.headerRow + 1; var n = sh.getLastRow() - info.headerRow;
  if (n <= 0) return [];
  var vals = sh.getRange(first, 1, n, info.width).getValues(); var rows = [];
  rows.vals = vals; // v5: ค่าดิบในแผ่นงาน — เทียบก่อนเขียน (ไม่เปลี่ยน = ไม่เขียน)
  vals.forEach(function (r) {
    var o = {}; var any = false;
    spec.cols.forEach(function (c) { var i = info.map[c.k]; var v = i >= 0 ? r[i] : ''; if (v instanceof Date) v = Utilities.formatDate(v, 'Asia/Bangkok', 'yyyy-MM-dd'); v = c.text ? normPhone_(v) : str_(v); if (c.inp) v = c.inp(v); o[c.k] = v; if (v) any = true; });
    if (!any) return;
    rows.push({ id: info.idIdx >= 0 ? str_(r[info.idIdx]) : '', sig: info.sigIdx >= 0 ? str_(r[info.sigIdx]) : '', vals: o });
  });
  return rows;
}
function rowsData_(spec, info, items) {
  return items.map(function (it) {
    var row = []; for (var i = 0; i < info.width; i++) row.push('');
    spec.cols.forEach(function (c) { var i = info.map[c.k]; if (i < 0) return; var v = c.out ? c.out(it[c.k]) : it[c.k]; row[i] = v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : "'" + String(v)); });
    if (info.idIdx >= 0) row[info.idIdx] = "'" + (it.id || '');
    if (info.sigIdx >= 0) row[info.sigIdx] = "'" + sig_(spec, it);
    return row;
  });
}
// v5: ข้อมูลในแผ่นงานตรงกับที่จะเขียนอยู่แล้วหรือไม่ (vals = ค่าดิบทุกแถวใต้หัวตาราง)
function sameRows_(vals, data) {
  if (!vals || vals.length !== data.length) return false;
  for (var r = 0; r < data.length; r++) for (var c = 0; c < data[r].length; c++) {
    var want = String(data[r][c]); if (want.charAt(0) === "'") want = want.slice(1);
    var have = vals[r][c]; if (have instanceof Date) return false;
    if (String(have == null ? '' : have) !== want) return false;
  }
  return true;
}
function writeRows_(spec, info, items, data) {
  var sh = info.sh; var first = info.headerRow + 1; var old = Math.max(0, sh.getLastRow() - info.headerRow);
  data = data || rowsData_(spec, info, items);
  var total = Math.max(old, data.length);
  if (!total) return;
  var blank = []; for (var i = 0; i < info.width; i++) blank.push('');
  while (data.length < total) data.push(blank.slice());
  var rng = sh.getRange(first, 1, total, info.width);
  try { rng.setValues(data); }
  catch (e) { // กรณีคอลัมน์มีกฎตรวจสอบข้อมูล (dropdown) ที่ไม่รองรับค่าใหม่
    try { rng.clearDataValidations(); rng.setValues(data); } catch (e2) { }
  }
}

/* ---------- รวมข้อมูลจาก Google Sheet เข้ากับข้อมูลแอป (2 ทาง) ---------- */
function mergeSheet_(spec, items, lastIds) {
  var info = ensureSheet_(spec, true);
  var rows = readRows_(spec, info);
  var byId = {}; items.forEach(function (it) { if (it && it.id) byId[it.id] = it; });
  var keyOf = function (o) { return spec.match.map(function (k) { return str_(o[k]).replace(/\s+/g, ''); }).join('|'); };
  var byKey = {}; items.forEach(function (it) { var k = keyOf(it); if (k.replace(/\|/g, '')) byKey[k] = it; });
  var last = {}; (lastIds || []).forEach(function (id) { last[id] = 1; });
  var seen = {}, inSheet = {}, changed = false, out = [];
  rows.forEach(function (r) {
    var it = r.id && byId[r.id] && !seen[r.id] ? byId[r.id] : null;
    if (r.id) inSheet[r.id] = 1;
    if (!it && r.id && last[r.id]) { changed = true; return; } // ลบในแอป -> ไม่เอาแถวนี้
    if (!it) { var m = byKey[keyOf(r.vals)]; if (m && !seen[m.id]) it = m; }
    if (it) {
      seen[it.id] = 1;
      var edited = !r.sig || r.sig !== sig_(spec, r.vals);
      if (edited) spec.cols.forEach(function (c) { var v = r.vals[c.k]; if (v !== '' && str_(it[c.k]) !== v) { it[c.k] = v; changed = true; } else if (v === '' && r.sig && str_(it[c.k]) !== '') { it[c.k] = ''; changed = true; } });
      out.push(it);
    } else { // แถวใหม่ที่เพิ่มใน Google Sheet
      var n = {}; spec.cols.forEach(function (c) { n[c.k] = r.vals[c.k]; });
      n.id = (r.id && !seen[r.id]) ? r.id : newId_(spec.key === 'personnel' ? 'p' : 'v');
      if (spec.key === 'personnel') {
        if (!n.category) n.category = isOfficerRank_(n.rank) ? 'officer' : 'trooper';
        n.photo = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(n.firstName || 'P') + '&background=0a1128&color=c5a059&size=150';
      } else { n.photo = ''; if (!n.status) n.status = 'พร้อมใช้งาน'; }
      seen[n.id] = 1; out.push(n); changed = true;
    }
  });
  items.forEach(function (it) {
    if (!it || seen[it.id]) return;
    if (last[it.id] && rows.length) { changed = true; return; } // ถูกลบแถวใน Google Sheet
    out.push(it); // รายการใหม่จากแอป
  });
  if (spec.key === 'personnel') out.sort(function (a, b) { var d = rankOrder_(a.rank) - rankOrder_(b.rank); return d || (str_(a.firstName) + str_(a.lastName)).localeCompare(str_(b.firstName) + str_(b.lastName)); });
  var data = rowsData_(spec, info, out);
  if (!sameRows_(rows.vals || [], data)) writeRows_(spec, info, out, data); // v5: เขียนเฉพาะเมื่อแผ่นงานต่างจากข้อมูล
  return { items: out, ids: out.map(function (x) { return x.id; }), changed: changed };
}
// v5: เขียนแผ่นงานแสดงผลเฉพาะเมื่อข้อมูลเปลี่ยน (ลายเซ็นเก็บใน meta.exp)
function exportSheets_(db, meta) {
  if (!meta.exp || typeof meta.exp !== 'object') meta.exp = {};
  var ss = SpreadsheetApp.getActive();
  EXPORT_SPECS.forEach(function (spec) {
    try {
      var list = Array.isArray(db[spec.key]) ? db[spec.key] : [];
      if (spec.prep) list = spec.prep(list);
      var sig = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(list), Utilities.Charset.UTF_8));
      if (meta.exp[spec.key] === sig && ss.getSheetByName(spec.sheet)) return;
      var info = ensureSheet_(spec, false); writeRows_(spec, info, list);
      meta.exp[spec.key] = sig;
    } catch (e) { }
  });
}

/* ---------- v3: เวลาแก้ไขของแต่ละรายการ (db.editLog จากแอป) ---------- */
// editLog = { s: { ส่วน: { t } }, r: { 'ส่วน:รหัส': t }, d: { 'ส่วน:รหัส': เครื่อง }, x: { 'ส่วน:รหัส': เวลาที่ลบ } }
function parseLog_(v) {
  if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
  var o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  var ok = function (x) { return x && typeof x === 'object' && !Array.isArray(x); };
  return { s: ok(o.s) ? o.s : {}, r: ok(o.r) ? o.r : {}, d: ok(o.d) ? o.d : {}, x: ok(o.x) ? o.x : {} };
}
function mergeLog_(A, B) { // ใช้เวลาใหม่สุดของแต่ละส่วน / รายการ
  var out = { s: {}, r: {}, d: {}, x: {} };
  [B, A].forEach(function (L) {
    Object.keys(L.s).forEach(function (k) { var a = L.s[k]; if (a && (!out.s[k] || (+a.t || 0) > (+out.s[k].t || 0))) out.s[k] = a; });
    Object.keys(L.r).forEach(function (k) { if ((+L.r[k] || 0) > (+out.r[k] || 0)) { out.r[k] = +L.r[k]; if (L.d[k]) out.d[k] = L.d[k]; } });
    Object.keys(L.x).forEach(function (k) { if ((+L.x[k] || 0) > (+out.x[k] || 0)) out.x[k] = +L.x[k]; });
  });
  return out; // v4: เครื่องหมายลบเก็บถาวร (ไม่ตัดตามอายุ)
}
function tsOf_(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number') return v;
  var n = Number(v); if (!isNaN(n)) return n;
  return Date.parse(v) || 0;
}
// เวลาแก้ไขล่าสุดของรายการ: เวลาในตัวรายการ (updatedAt / savedAt) หรือเวลาใน editLog ของฝั่งนั้น
function recTs_(rec, sec, key, L) {
  var t = 0;
  if (rec && typeof rec === 'object') t = Math.max(tsOf_(rec.updatedAt), tsOf_(rec.savedAt));
  return Math.max(t, +L.r[sec + ':' + key] || 0);
}
function isIdArr_(v) { return Array.isArray(v) && v.length > 0 && v.every(function (x) { return x && typeof x === 'object' && x.id != null; }); }
function isDateMap_(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  var ks = Object.keys(v); return ks.length > 0 && ks.every(function (k) { return DATE_KEY.test(k); });
}
// รวมรายการทีละรหัส: มีทั้งสองฝั่ง => ฉบับที่แก้ไขล่าสุด • มีฝั่งเดียว => เก็บไว้ เว้นแต่ถูกลบหลังจากแก้ไขครั้งล่าสุด
// (ไม่มีข้อมูลเวลาทั้งสองฝั่ง = ใช้ฉบับจากแอปเหมือนเดิม)
function pick_(sec, key, sv, cv, SL, CL, X) {
  var hasS = sv !== undefined, hasC = cv !== undefined;
  var st = hasS ? recTs_(sv, sec, key, SL) : 0, ct = hasC ? recTs_(cv, sec, key, CL) : 0;
  var v, t;
  if (hasS && hasC) { if (st > ct) { v = sv; t = st; } else { v = cv; t = ct; } }
  else if (hasC) { v = cv; t = ct; } else { v = sv; t = st; }
  var x = +X[sec + ':' + key] || 0;
  if (x && x >= t) return undefined; // ลบหลังการแก้ไขครั้งล่าสุด
  return v;
}
function mergeArr_(sec, S, C, SL, CL, X) {
  var smap = {}, cmap = {}, order = [];
  C.forEach(function (x) { if (x && x.id != null) { var k = String(x.id); if (!(k in cmap)) { cmap[k] = x; order.push(k); } } });
  S.forEach(function (x) { if (x && x.id != null) { var k = String(x.id); if (!(k in smap)) { smap[k] = x; if (!(k in cmap)) order.push(k); } } });
  var out = [];
  order.forEach(function (k) { var v = pick_(sec, k, smap[k], cmap[k], SL, CL, X); if (v !== undefined) out.push(v); });
  return out;
}
function mergeMap_(sec, S, C, SL, CL, X) {
  var out = {}, keys = {};
  Object.keys(S).forEach(function (k) { keys[k] = 1; }); Object.keys(C).forEach(function (k) { keys[k] = 1; });
  Object.keys(keys).forEach(function (k) { var v = pick_(sec, k, S[k], C[k], SL, CL, X); if (v !== undefined) out[k] = v; });
  return out;
}
// เครื่องที่ยังไม่ได้โหลดข้อมูลล่าสุด (stale) => รวมทีละรายการตามเวลาแก้ไข แทนการส่งทั้งก้อนทับ
function mergeStale_(server, client) {
  var SL = parseLog_(server.editLog), CL = parseLog_(client.editLog), ML = mergeLog_(CL, SL);
  var db = {}, keys = {};
  Object.keys(server).forEach(function (k) { keys[k] = 1; }); Object.keys(client).forEach(function (k) { keys[k] = 1; });
  Object.keys(keys).forEach(function (k) {
    if (k === 'editLog') return;
    var S = server[k], C = client[k];
    if (!(k in client)) { db[k] = S; return; }
    if (!(k in server)) { db[k] = C; return; }
    if (typeof S === 'string') { try { S = JSON.parse(S); } catch (e) { } }
    if (typeof C === 'string') { try { C = JSON.parse(C); } catch (e) { } }
    if (Array.isArray(S) && Array.isArray(C) && (isIdArr_(S) || isIdArr_(C)) && (!S.length || isIdArr_(S)) && (!C.length || isIdArr_(C))) { db[k] = mergeArr_(k, S, C, SL, CL, ML.x); return; }
    if ((isDateMap_(S) || isDateMap_(C)) && (isDateMap_(S) || !Object.keys(S || {}).length) && (isDateMap_(C) || !Object.keys(C || {}).length)) { db[k] = mergeMap_(k, S || {}, C || {}, SL, CL, ML.x); return; }
    // ส่วนอื่น (ตั้งค่า / แผนภาพ ฯลฯ): ฉบับที่แก้ไขล่าสุดทั้งส่วน
    var su = S && typeof S === 'object' && !Array.isArray(S) ? tsOf_(S.updatedAt) : 0;
    var cu = C && typeof C === 'object' && !Array.isArray(C) ? tsOf_(C.updatedAt) : 0;
    if (su || cu) { db[k] = su > cu ? S : C; return; }
    var sst = SL.s[k] ? +SL.s[k].t || 0 : 0, cst = CL.s[k] ? +CL.s[k].t || 0 : 0;
    db[k] = (sst && sst >= cst) ? S : C;
  });
  db.editLog = ML;
  return db;
}
// เก็บเวลาแก้ไขเฉพาะรายการที่ยังอยู่ (ล่าสุดไม่เกิน LOG_MAX_REC) • เครื่องหมายลบเก็บถาวร (เพดาน TOMB_MAX รายการล่าสุด กันข้อมูลโตผิดปกติ)
var LOG_MAX_REC = 1500, TOMB_MAX = 5000;
function pruneLog_(db) {
  if (!db.editLog) return;
  var L = parseLog_(db.editLog), cache = {};
  var has = function (sec, key) {
    if (!(sec in cache)) {
      var v = db[sec], m = null;
      if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
      if (Array.isArray(v)) { m = {}; v.forEach(function (x) { if (x && x.id != null) m[String(x.id)] = 1; }); }
      else if (isDateMap_(v)) m = v;
      cache[sec] = m;
    }
    return !!cache[sec] && Object.prototype.hasOwnProperty.call(cache[sec], key);
  };
  var r = Object.keys(L.r).filter(function (k) { var i = k.indexOf(':'); return i > 0 && has(k.slice(0, i), k.slice(i + 1)); })
    .sort(function (a, b) { return L.r[b] - L.r[a]; }).slice(0, LOG_MAX_REC);
  var nr = {}, nd = {}; r.forEach(function (k) { nr[k] = L.r[k]; if (L.d[k]) nd[k] = L.d[k]; });
  var x = Object.keys(L.x).filter(function (k) { return L.x[k] > 0 && !((+nr[k] || 0) > L.x[k]); })
    .sort(function (a, b) { return L.x[b] - L.x[a]; }).slice(0, TOMB_MAX);
  var nx = {}; x.forEach(function (k) { nx[k] = L.x[k]; });
  db.editLog = { s: L.s, r: nr, d: nd, x: nx };
}
// ไม่ใช่ stale: ใช้ข้อมูลจากแอป แต่รวมเวลาแก้ไข / เครื่องหมายลบ กับที่เก็บไว้ (กันประวัติหาย)
function keepLog_(server, client) {
  if (!server || !client.editLog) return;
  client.editLog = mergeLog_(parseLog_(client.editLog), parseLog_(server.editLog));
}

/* ---------- v3: ตารางเวรหนุมานที่จัดระเบียบแล้ว (ทีมละ 1 เวรต่อวัน ใช้รายการที่บันทึกล่าสุด) — ตรงกับ dhList() ในแอป ---------- */
function dhStamp_(d) {
  var u = +d.updatedAt; if (u) return u;
  var m = String(d.id || '').match(/\d{13}/g);
  return m ? Math.max.apply(null, m.map(Number)) : 0;
}
function addDay_(iso, n) {
  var p = String(iso).split('-').map(Number); var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
  var z = function (x) { return (x < 10 ? '0' : '') + x; };
  return d.getUTCFullYear() + '-' + z(d.getUTCMonth() + 1) + '-' + z(d.getUTCDate());
}
function resolveDuty_(list) {
  var ST = { High: 0, Low: 1, Rest: 2 };
  var byTeam = {};
  (list || []).forEach(function (d) {
    if (!d || !d.team || !(d.status in ST) || !DATE_KEY.test(String(d.startDate || ''))) return;
    (byTeam[d.team] = byTeam[d.team] || []).push(d);
  });
  var out = [];
  Object.keys(byTeam).forEach(function (team) {
    var recs = byTeam[team].slice().sort(function (a, b) { return dhStamp_(b) - dhStamp_(a) || String(b.id).localeCompare(String(a.id)); });
    var owner = {};
    recs.forEach(function (d) {
      var end = DATE_KEY.test(String(d.endDate || '')) && d.endDate >= d.startDate ? d.endDate : d.startDate;
      for (var iso = d.startDate, n = 0; iso <= end && n < 1100; iso = addDay_(iso, 1), n++) if (!owner[iso]) owner[iso] = d;
    });
    var seg = null;
    Object.keys(owner).sort().forEach(function (iso) {
      var d = owner[iso];
      if (seg && seg.src === d && addDay_(seg.endDate, 1) === iso) { seg.endDate = iso; return; }
      seg = { src: d, id: d.id, team: d.team, status: d.status, startDate: iso, endDate: iso, note: d.note || '' };
      out.push(seg);
    });
  });
  out.sort(function (a, b) { return String(a.startDate).localeCompare(String(b.startDate)) || ST[a.status] - ST[b.status] || String(a.team).localeCompare(String(b.team)); });
  return out.map(function (s) { return { id: s.id, team: s.team, status: s.status, startDate: s.startDate, endDate: s.endDate, note: s.note }; });
}

function getAll_(req) {
  req = req || {};
  var since = req.since != null && req.since !== '' ? Number(req.since) : NaN;
  // v5: ตรวจแบบเร็ว — rev ตรงกับที่แอปมี + แผ่นงานไม่ถูกแก้ => ไม่ต้องอ่าน / ส่งข้อมูลทั้งหมด
  if (!isNaN(since)) {
    try {
      var pv = PropertiesService.getScriptProperties().getProperties();
      if (pv.hm_rev != null && Number(pv.hm_rev) === since && pv.hm_rows === String(dbSheet_().getLastRow()) && pv.hm_sheet === sheetSig_())
        return { ok: true, same: true, rev: since, gsVer: GS_VER };
    } catch (e) { }
  }
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var st = readStore_(); var db = st.db;
    if (!db) {
      // ยังไม่มีฐานข้อมูลหลัก: ถ้ามีข้อมูลกำลังพลในชีต ให้ส่งกลับไปให้แอปรวม
      return { ok: true, empty: true, rev: 0, data: null, gsVer: GS_VER };
    }
    var meta = st.meta; var changed = false;
    [PERSONNEL_SPEC, VEHICLE_SPEC].forEach(function (spec) {
      var r = mergeSheet_(spec, Array.isArray(db[spec.key]) ? db[spec.key] : [], meta.sheetIds[spec.key]);
      db[spec.key] = r.items; meta.sheetIds[spec.key] = r.ids; if (r.changed) changed = true;
    });
    if (changed) { meta.rev = (meta.rev || 0) + 1; meta.updatedAt = Date.now(); writeStore_(db, meta, st); }
    else saveProps_(meta, dbSheet_().getLastRow());
    var res = { ok: true, rev: meta.rev || 0, sheetChanged: changed, gsVer: GS_VER };
    var has = changedSince_(meta, since);
    if (has) { // v5: ส่งเฉพาะส่วนที่เปลี่ยนหลัง rev ที่แอปมี
      var part = {}; Object.keys(db).forEach(function (k) { if (has(k)) part[k] = db[k]; });
      res.part = true; res.data = part;
    } else res.data = db;
    return res;
  } finally { lock.releaseLock(); }
}

// part = true (syncPart, v5): แอปส่งมาเฉพาะส่วนที่แก้ไข — ส่วนที่ไม่ได้ส่งใช้ของใน Sheet (แอปมีฉบับเดียวกับ rev ที่ระบุ)
function syncAll_(req, part) {
  var client = req.data; if (!client || typeof client !== 'object') return { ok: false, error: 'no data', gsVer: GS_VER };
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var st = readStore_(); var meta = st.meta; var server = st.db;
    var baseRev = Number(req.baseRev || 0); var stale = !!server && baseRev < (meta.rev || 0);
    if (part && (!server || baseRev > (meta.rev || 0) || (stale && !changedSince_(meta, baseRev))))
      return { ok: false, needFull: true, rev: meta.rev || 0, gsVer: GS_VER }; // ระบุส่วนที่ขาดไม่ได้ => ให้แอปส่งทั้งหมด
    var sent = {}; Object.keys(client).forEach(function (k) { sent[k] = JSON.stringify(client[k] == null ? null : client[k]); });
    var prevHas = stale ? changedSince_(meta, baseRev) : null;
    var db = client;
    if (stale) db = mergeStale_(server, client); // v3: รวมทีละรายการตามเวลาแก้ไข (เดิม: แอปทับทั้งก้อน + รายการที่ลบฟื้นกลับ)
    else {
      if (part) { db = {}; Object.keys(server).forEach(function (k) { db[k] = server[k]; }); Object.keys(client).forEach(function (k) { db[k] = client[k]; }); }
      keepLog_(server, db);
    }
    var changed = stale;
    [PERSONNEL_SPEC, VEHICLE_SPEC].forEach(function (spec) {
      var r = mergeSheet_(spec, Array.isArray(db[spec.key]) ? db[spec.key] : [], meta.sheetIds[spec.key]);
      db[spec.key] = r.items; meta.sheetIds[spec.key] = r.ids; if (r.changed) changed = true;
    });
    try { pruneLog_(db); } catch (e) { }
    exportSheets_(db, meta);
    meta.rev = (meta.rev || 0) + 1; meta.updatedAt = Date.now();
    var txt = writeStore_(db, meta, st);
    if (!changed) return { ok: true, rev: meta.rev, changed: false, gsVer: GS_VER };
    if (!req.delta) return { ok: true, rev: meta.rev, changed: true, data: db, gsVer: GS_VER };
    // v5: ตอบกลับเฉพาะส่วนที่ต่างจากที่แอปมี — ส่วนที่ส่งมา: เทียบกับที่ส่ง • ส่วนที่ไม่ได้ส่ง: เปลี่ยนหลัง baseRev
    var out = {};
    Object.keys(db).forEach(function (k) {
      if (k in sent) { if (txt[k] !== sent[k]) out[k] = db[k]; }
      else if (!part || (prevHas && prevHas(k)) || (meta.secRev[k] || 0) === meta.rev) out[k] = db[k]; // ส่งทั้งหมด: ส่วนที่แอปไม่มีเลย
    });
    return { ok: true, rev: meta.rev, changed: true, part: true, data: out, gsVer: GS_VER };
  } finally { lock.releaseLock(); }
}
