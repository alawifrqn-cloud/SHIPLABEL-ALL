/**
 * SHIPLABEL -> REPORT KOL 2026
 * Pasang di spreadsheet REPORT KOL: Extensions > Apps Script, tempel seluruh isi file ini,
 * lalu Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Alamat Web App yang muncul ditempel di SHIPLABEL > Track > Pengaturan Google Sheet.
 *
 * Yang dilakukan: tiap baris IO / TS / SI dicari berdasarkan NO NOTA di tab bulannya.
 * - Sudah ada: kolom NO RESI dan EKSPEDISI diisi kalau masih kosong. Isi lain tidak diubah.
 * - Belum ada: ditambahkan di bawah baris terakhir tabelnya.
 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var last = PropertiesService.getScriptProperties().getProperty('last');
  var out = { ok: true, info: 'SHIPLABEL siap. Kirim data dari menu Track.', last: last ? JSON.parse(last) : null };
  if (p.cb && /^[A-Za-z0-9_]+$/.test(p.cb)) {
    return ContentService.createTextOutput(p.cb + '(' + JSON.stringify(out) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_(out);
}

function remember_(id, o) {
  o.id = id || ''; o.at = new Date().toISOString();
  PropertiesService.getScriptProperties().setProperty('last', JSON.stringify(o));
  return o;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var data = {};
  try {
    data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = findSheet_(ss, data.sheet);
    if (!sh) return json_(remember_(data.id, { ok: false, error: 'Tab ' + data.sheet + ' tidak ditemukan' }));
    var blocks = findBlocks_(sh);
    var added = 0, updated = 0;
    ['IO', 'TS', 'SI'].forEach(function (type) {
      var rows = data[type] || [];
      if (!rows.length) return;
      var b = blocks[type];
      if (!b) throw new Error('Tabel ' + type + ' tidak ditemukan di tab ' + sh.getName());
      var res = writeBlock_(sh, b, type, rows);
      added += res.added; updated += res.updated;
    });
    return json_(remember_(data.id, { ok: true, sheet: sh.getName(), added: added, updated: updated }));
  } catch (err) {
    return json_(remember_(data.id, { ok: false, error: String(err && err.message || err) }));
  } finally {
    lock.releaseLock();
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function findSheet_(ss, name) {
  var want = String(name || '').toUpperCase();
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) if (sheets[i].getName().trim().toUpperCase() === want) return sheets[i];
  for (var j = 0; j < sheets.length; j++) if (sheets[j].getName().trim().toUpperCase().slice(0, 3) === want.slice(0, 3)) return sheets[j];
  return null;
}

/** Cari baris judul (ada TANGGAL dan NO NOTA) di 30 baris pertama; tiap tabel mulai dari kolom TANGGAL. */
function findBlocks_(sh) {
  var lastCol = sh.getLastColumn(), lastRow = Math.max(sh.getLastRow(), 2);
  var all = sh.getRange(1, 1, lastRow, lastCol).getValues();
  var hr = -1;
  for (var x = 0; x < Math.min(30, all.length); x++) {
    var u = all[x].map(function (v) { return String(v).trim().toUpperCase(); });
    if (u.indexOf('TANGGAL') >= 0 && u.indexOf('NO NOTA') >= 0) { hr = x; break; }
  }
  if (hr < 0) return {};
  var head = all[hr].map(function (v) { return String(v).trim().toUpperCase(); });
  var starts = [];
  head.forEach(function (v, i) { if (v === 'TANGGAL') starts.push(i); });
  var blocks = [];
  starts.forEach(function (s, k) {
    var cols = {}, c = s;
    while (c < head.length && head[c] !== '' && (k + 1 >= starts.length || c < starts[k + 1])) {
      var h = head[c];
      if (h === 'TANGGAL') cols.tgl = c;
      else if (h === 'NO NOTA') cols.no = c;
      else if (h.indexOf('REFERENCE') === 0) cols.ref = c;
      else if (h === 'REMARK') cols.remark = c;
      else if (h.indexOf('NO RESI') === 0) cols.resi = c;
      else if (h === 'EKSPEDISI') cols.eksp = c;
      c++;
    }
    if (cols.no == null) return;
    var type = null, last = hr + 1;
    for (var r = hr + 1; r < all.length; r++) {
      var v = String(all[r][cols.no]).trim();
      if (v) { last = r + 1; if (!type) { var p = v.toUpperCase().slice(0, 2); if (p === 'IO' || p === 'TS' || p === 'SI') type = p; } }
    }
    blocks.push({ cols: cols, type: type, last: last });
  });
  var byType = {}, order = blocks.length >= 3 ? ['IO', 'TS', 'SI'] : ['IO', 'SI'];
  blocks.forEach(function (b, i) { var t = b.type || order[i]; if (t && !byType[t]) byType[t] = b; });
  return byType;
}

function writeBlock_(sh, b, type, rows) {
  var c = b.cols, added = 0, updated = 0;
  var n = Math.max(b.last, 1);
  var noVals = sh.getRange(1, c.no + 1, n, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  rows.forEach(function (row) {
    // urutan dari SHIPLABEL: IO/TS = [tgl, no, ref, remark, resi, eksp]; SI = [tgl, no, remark, resi, eksp]
    var o = type === 'SI'
      ? { tgl: row[0], no: row[1], ref: '', remark: row[2], resi: row[3], eksp: row[4] }
      : { tgl: row[0], no: row[1], ref: row[2], remark: row[3], resi: row[4], eksp: row[5] };
    var at = noVals.indexOf(String(o.no).trim());
    if (at >= 0) {
      if (o.resi && c.resi != null) {
        var cell = sh.getRange(at + 1, c.resi + 1);
        if (String(cell.getValue()).trim() === '') {
          cell.setValue(o.resi);
          if (c.eksp != null && String(sh.getRange(at + 1, c.eksp + 1).getValue()).trim() === '') sh.getRange(at + 1, c.eksp + 1).setValue(o.eksp);
          updated++;
        }
      }
      return;
    }
    n++;
    var put = function (col, v) { if (col != null) sh.getRange(n, col + 1).setValue(v); };
    put(c.tgl, o.tgl); put(c.no, o.no); put(c.ref, o.ref); put(c.remark, o.remark); put(c.resi, o.resi); put(c.eksp, o.eksp);
    noVals[n - 1] = String(o.no).trim();
    added++;
  });
  return { added: added, updated: updated };
}
