/**
 * 宿泊者限定チケット 使用記録（Googleスプレッドシート + Apps Script）
 *
 * 使い方
 * 1. スプレッドシートを開き、拡張機能 > Apps Script に、このコードを貼る
 * 2. デプロイ > 新しいデプロイ > ウェブアプリ（実行: 自分 / アクセス: 全員）
 * 3. 発行されたURLを stay.html の STAY_API に貼る
 *
 * シート
 *  - cards（任意）: A列 カード番号 / B列 施設名 / C列 種類（PACK or SALE）。1行目は見出し。
 *                   データがある場合、載っていないカード番号は使用できません。
 *  - used : カード番号ごとの使用済み記録（自動作成）
 *  - log  : すべての操作ログ（自動作成）。施設別・種類別・言語別の集計に使う
 */
function doGet(e) {
  var p = e.parameter || {};
  var out;
  try {
    var ids = (p.ids || "").split(",").map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean).slice(0, 50);
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      out = { result: p.op === "use" ? useCards(ids, p) : statusOf(ids) };
    } finally { lock.releaseLock(); }
  } catch (err) {
    out = { error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function sheet_(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); if (header) sh.appendRow(header); }
  return sh;
}
function usedMap_() {
  var sh = sheet_("used", ["card", "usedAt", "facility", "lang", "device"]);
  var v = sh.getDataRange().getValues(), m = {};
  for (var i = 1; i < v.length; i++) m[String(v[i][0]).toUpperCase()] = true;
  return m;
}
function masterMap_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("cards");
  if (!sh || sh.getLastRow() < 2) return null; // マスターなし＝全番号を許可
  var v = sh.getDataRange().getValues(), m = {};
  for (var i = 1; i < v.length; i++) m[String(v[i][0]).toUpperCase()] = { facility: v[i][1], kind: v[i][2] };
  return m;
}
function statusOf(ids) {
  var used = usedMap_(), r = {};
  ids.forEach(function (id) { r[id] = !!used[id]; });
  return r;
}
function useCards(ids, p) {
  var used = usedMap_(), master = masterMap_(), r = {};
  var usedSh = sheet_("used", ["card", "usedAt", "facility", "lang", "device"]);
  var logSh = sheet_("log", ["time", "event", "card", "facility", "kind", "lang", "device"]);
  var now = new Date();
  ids.forEach(function (id) {
    var m = master && master[id];
    if (master && !m) { r[id] = "invalid"; return; }
    if (used[id]) { r[id] = "already"; return; }
    var fac = m ? m.facility : (p.f || "");
    var kind = m ? m.kind : (id.charAt(0) === "P" ? "PACK" : "SALE");
    usedSh.appendRow([id, now, fac, p.lang || "", p.d || ""]);
    logSh.appendRow([now, "use", id, fac, kind, p.lang || "", p.d || ""]);
    used[id] = true; r[id] = "ok";
  });
  return r;
}
