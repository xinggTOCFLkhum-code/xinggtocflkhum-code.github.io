/**
 * XING.G TOCFL — máy chủ tài khoản (Google Apps Script)
 * Lưu tài khoản học viên, tiến độ, bảng xếp hạng, góp ý, lượt truy cập
 * và góc Thành tích & Trao đổi (tệp ảnh/PDF lưu trong Google Drive)
 * vào chính Google Trang tính chứa đoạn mã này.
 *
 * Cách cài: xem file HUONG-DAN.txt đi kèm.
 */

var TZ = 'Asia/Ho_Chi_Minh';
var USER_COLS = ['u', 'email', 'salt', 'hash', 'token', 'created', 'sec', 'done', 'best',
                 'doneCount', 'pts', 'wkKey', 'wkSec', 'wkDoneBase', 'wkPtsBase', 'lastSeen'];

/* ---------------- điểm vào ---------------- */
function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = route_(req);
  } catch (err) {
    out = { ok: false, error: (err && err.message) || 'Có lỗi xảy ra.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, msg: 'XING.G server đang chạy.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function route_(req) {
  var a = String(req.action || '');
  if (a === 'visit' || a === 'stats') return visit_(req, a === 'visit');
  if (a === 'board') return board_(req);
  if (a === 'hall') return hall_(req);
  if (a === 'feed') return feed_(req);
  if (a === 'post') return post_(req);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (a === 'register') return register_(req);
    if (a === 'login') return login_(req);
    if (a === 'sync') return sync_(req);
    if (a === 'feedback') return feedback_(req);
    if (a === 'reply') return addReply_(req);
    if (a === 'cheer') return cheer_(req);
    if (a === 'del') return del_(req);
  } finally {
    lock.releaseLock();
  }
  throw new Error('Yêu cầu không hợp lệ.');
}

/* ---------------- trang tính ---------------- */
function book_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(name, header) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
  }
  return sh;
}

function users_() { return sheet_('Users', USER_COLS); }

function readUsers_() {
  var sh = users_();
  var n = sh.getLastRow();
  if (n < 2) return [];
  var vals = sh.getRange(2, 1, n - 1, USER_COLS.length).getValues();
  return vals.map(function (r, i) {
    var o = { _row: i + 2 };
    USER_COLS.forEach(function (c, j) { o[c] = r[j]; });
    return o;
  });
}

function writeUser_(o) {
  var row = USER_COLS.map(function (c) { return o[c] === undefined ? '' : o[c]; });
  users_().getRange(o._row, 1, 1, USER_COLS.length).setValues([row]);
}

function findUser_(pred) {
  var all = readUsers_();
  for (var i = 0; i < all.length; i++) if (pred(all[i])) return all[i];
  return null;
}

/* ---------------- tiện ích ---------------- */
function hash_(salt, pw) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pw, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function weekKey_() {
  // mã tuần theo giờ Việt Nam (bảng xếp hạng tuần tự làm mới mỗi tuần)
  return Utilities.formatDate(new Date(), TZ, "YYYY-'W'ww");
}

function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }

function parse_(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }

function rollWeek_(o) {
  var wk = weekKey_();
  if (o.wkKey !== wk) {
    o.wkKey = wk;
    o.wkSec = 0;
    o.wkDoneBase = +o.doneCount || 0;
    o.wkPtsBase = +o.pts || 0;
  }
}

function stats_(o) {
  rollWeek_(o);
  return {
    sec: +o.sec || 0,
    done: +o.doneCount || 0,
    pts: +o.pts || 0,
    weekSec: +o.wkSec || 0,
    weekDone: Math.max(0, (+o.doneCount || 0) - (+o.wkDoneBase || 0)),
    weekPts: Math.max(0, (+o.pts || 0) - (+o.wkPtsBase || 0))
  };
}

function reply_(o) {
  return {
    ok: true,
    user: { u: o.u, email: o.email, token: o.token },
    stats: stats_(o),
    done: parse_(o.done, []),
    best: parse_(o.best, {})
  };
}

function cleanBest_(b) {
  var out = {};
  Object.keys(b || {}).slice(0, 3000).forEach(function (k) {
    var v = Math.max(0, Math.min(100, Math.round(+b[k] || 0)));
    out[String(k).slice(0, 40)] = v;
  });
  return out;
}

/* ---------------- tài khoản ---------------- */
function register_(q) {
  var email = String(q.email || '').trim().toLowerCase();
  var u = String(q.u || '').trim();
  var pw = String(q.pw || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Email chưa đúng định dạng.');
  if (!/^[A-Za-z0-9_.]{3,20}$/.test(u)) throw new Error('Tên đăng nhập 3–20 ký tự, chỉ gồm chữ không dấu, số, dấu _ hoặc dấu chấm.');
  if (pw.length < 6) throw new Error('Mật khẩu cần ít nhất 6 ký tự.');
  var all = readUsers_();
  if (all.some(function (x) { return String(x.email).toLowerCase() === email; })) throw new Error('Email này đã được đăng ký. Hãy đăng nhập.');
  if (all.some(function (x) { return String(x.u).toLowerCase() === u.toLowerCase(); })) throw new Error('Tên đăng nhập đã có người dùng. Hãy chọn tên khác.');
  var salt = Utilities.getUuid();
  var o = {
    _row: users_().getLastRow() + 1,
    u: u, email: email, salt: salt, hash: hash_(salt, pw), token: Utilities.getUuid(),
    created: new Date(), sec: 0, done: '[]', best: '{}', doneCount: 0, pts: 0,
    wkKey: '', wkSec: 0, wkDoneBase: 0, wkPtsBase: 0, lastSeen: new Date()
  };
  rollWeek_(o);
  writeUser_(o);
  return reply_(o);
}

function login_(q) {
  var id = String(q.id || '').trim().toLowerCase();
  var pw = String(q.pw || '');
  var o = findUser_(function (x) { return String(x.email).toLowerCase() === id || String(x.u).toLowerCase() === id; });
  if (!o || hash_(o.salt, pw) !== o.hash) throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
  if (!o.token) o.token = Utilities.getUuid();
  o.lastSeen = new Date();
  rollWeek_(o);
  writeUser_(o);
  return reply_(o);
}

function byToken_(token) {
  token = String(token || '');
  if (!token) return null;
  return findUser_(function (x) { return x.token === token; });
}

function sync_(q) {
  var o = byToken_(q.token);
  if (!o) throw new Error('Phiên đã hết hạn, vui lòng đăng nhập lại.');
  rollWeek_(o);
  var add = Math.max(0, Math.min(3600, Math.round(+q.add || 0)));  // tối đa 1 giờ mỗi lần gửi
  o.sec = (+o.sec || 0) + add;
  o.wkSec = (+o.wkSec || 0) + add;
  if (Array.isArray(q.done)) {
    var set = {};
    parse_(o.done, []).forEach(function (x) { set[x] = 1; });
    q.done.slice(0, 5000).forEach(function (x) { set[String(x).slice(0, 40)] = 1; });
    var list = Object.keys(set);
    o.done = JSON.stringify(list);
    o.doneCount = list.length;
  }
  var best = parse_(o.best, {});
  if (q.best && typeof q.best === 'object') {
    var nb = cleanBest_(q.best);
    Object.keys(nb).forEach(function (k) { if (!(k in best) || nb[k] > best[k]) best[k] = nb[k]; });
    o.best = JSON.stringify(best);
  }
  o.pts = Object.keys(best).reduce(function (a, k) { return a + (+best[k] || 0); }, 0);
  o.lastSeen = new Date();
  writeUser_(o);
  return { ok: true, stats: stats_(o), best: best };
}

/* ---------------- bảng xếp hạng ---------------- */
function board_(q) {
  var metric = ['time', 'done', 'score'].indexOf(q.metric) >= 0 ? q.metric : 'time';
  var week = q.period === 'week';
  var wk = weekKey_();
  var rows = readUsers_().map(function (o) {
    var fresh = o.wkKey === wk;
    var r = week ? {
      u: o.u,
      sec: fresh ? +o.wkSec || 0 : 0,
      done: fresh ? Math.max(0, (+o.doneCount || 0) - (+o.wkDoneBase || 0)) : 0,
      pts: fresh ? Math.max(0, (+o.pts || 0) - (+o.wkPtsBase || 0)) : 0
    } : { u: o.u, sec: +o.sec || 0, done: +o.doneCount || 0, pts: +o.pts || 0 };
    r.tp = +o.pts || 0;
    r._token = o.token;
    return r;
  }).filter(function (r) { return r.sec > 0 || r.done > 0 || r.pts > 0; });
  var key = metric === 'time' ? 'sec' : metric === 'done' ? 'done' : 'pts';
  rows.sort(function (a, b) { return (b[key] - a[key]) || (b.sec - a.sec) || String(a.u).localeCompare(String(b.u)); });
  rows.forEach(function (r, i) { r.rank = i + 1; });
  var me = null;
  if (q.token) {
    for (var i = 0; i < rows.length; i++) if (rows[i]._token === q.token) { me = rows[i]; break; }
  }
  var strip = function (r) { return { u: r.u, sec: r.sec, done: r.done, pts: r.pts, tp: r.tp, rank: r.rank }; };
  return { ok: true, rows: rows.slice(0, 50).map(strip), me: me ? strip(me) : null };
}

/* ---------------- Cao thủ TOCFL trong tháng ----------------
   Điểm thi thử TOCFL tổng hợp được lưu trong "best" với khoá tt-A-2612 (đề đầy đủ) hoặc tq-A-2612 (đề rút gọn),
   giá trị là phần trăm của 160 điểm. */
function hall_(q) {
  var ym = Utilities.formatDate(new Date(), TZ, 'yyMM');
  var boards = { A: [], B: [], C: [], Q: [] };
  readUsers_().forEach(function (o) {
    var b = parse_(o.best, {});
    ['A', 'B', 'C'].forEach(function (k) { var v = +b['tt-' + k + '-' + ym] || 0; if (v) boards[k].push({ u: o.u, s: v, _t: o.token }); });
    var bq = 0, bb = '';
    ['A', 'B', 'C'].forEach(function (k) { var v = +b['tq-' + k + '-' + ym] || 0; if (v > bq) { bq = v; bb = k; } });
    if (bq) boards.Q.push({ u: o.u, s: bq, b: bb, _t: o.token });
  });
  var out = {}, me = {};
  Object.keys(boards).forEach(function (k) {
    var list = boards[k].sort(function (a, b) { return b.s - a.s || String(a.u).localeCompare(String(b.u)); });
    list.forEach(function (r, i) { r.rank = i + 1; if (q.token && r._t === q.token) me[k] = { rank: r.rank, s: r.s }; });
    out[k] = list.slice(0, 5).map(function (r) { return { u: r.u, s: r.s, b: r.b, rank: r.rank }; });
  });
  return { ok: true, ym: ym, boards: out, me: me };
}

/* ---------------- góp ý ---------------- */
function feedback_(q) {
  var msg = String(q.message || '').trim().slice(0, 4000);
  if (msg.length < 5) throw new Error('Bạn viết thêm vài chữ cho góp ý nhé.');
  var who = byToken_(q.token);
  sheet_('Feedback', ['Thời gian', 'Loại', 'Số sao', 'Nội dung', 'Tên', 'Email', 'Tài khoản', 'Trang'])
    .appendRow([new Date(), String(q.type || '').slice(0, 60), +q.rating || '', msg,
      String(q.name || '').slice(0, 80), String(q.email || '').slice(0, 120), who ? who.u : '', String(q.page || '').slice(0, 60)]);
  return { ok: true };
}


/* ---------------- thành tích & trao đổi ---------------- */
// true  = bài có ảnh/PDF chỉ hiện sau khi cô đánh dấu TRUE ở cột "Duyệt" (tab Posts)
// false = bài hiện ngay; muốn gỡ bài nào thì ghi TRUE ở cột "Ẩn"
var DUYET_TRUOC = false;
var POSTS = { name: 'Posts', head: ['Mã', 'Thời gian', 'Tài khoản', 'Loại', 'Cấp độ', 'Điểm', 'Nội dung', 'Tệp', 'Chúc mừng', 'Ẩn', 'Duyệt'],
              keys: ['id', 'time', 'u', 'kind', 'level', 'score', 'text', 'files', 'cheers', 'hidden', 'approved'] };
var REPS  = { name: 'Replies', head: ['Mã', 'Mã bài', 'Thời gian', 'Tài khoản', 'Nội dung', 'Ẩn'],
              keys: ['id', 'pid', 'time', 'u', 'text', 'hidden'] };
var KINDS = ['thanhtich', 'hoidap', 'chiase'];
var MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

function tab_(t) { return sheet_(t.name, t.head); }
function readTab_(t) {
  var sh = tab_(t), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, t.keys.length).getValues().map(function (r, i) {
    var o = { _row: i + 2 };
    t.keys.forEach(function (k, j) { o[k] = (k === 'u' || k === 'id' || k === 'pid') ? String(r[j]) : r[j]; });
    return o;
  });
}
function setCell_(t, row, key, val) { tab_(t).getRange(row, t.keys.indexOf(key) + 1).setValue(val); }
function yes_(v) { return v === true || String(v).trim().toUpperCase() === 'TRUE'; }
function ms_(v) { var d = v instanceof Date ? v : new Date(v); return isNaN(d) ? 0 : d.getTime(); }
function mustUser_(token) {
  var o = byToken_(token);
  if (!o) throw new Error('Bạn cần đăng nhập để dùng chức năng này.');
  return o;
}

function folder_() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('shareFolder');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder('XING.G - Chia se thanh tich');
  p.setProperty('shareFolder', f.getId());
  return f;
}

// Chạy hàm này 1 lần trong trình soạn mã để cấp quyền Google Drive
function capQuyenDrive() { Logger.log('Thư mục lưu tệp: ' + folder_().getUrl()); }

function post_(q) {
  var o = mustUser_(q.token);
  var kind = KINDS.indexOf(q.kind) >= 0 ? q.kind : 'chiase';
  var text = String(q.text || '').trim().slice(0, 3000);
  var level = /^(A1|A2|B1|B2|C1|C2)$/.test(String(q.level)) ? String(q.level) : '';
  var score = String(q.score || '').trim().slice(0, 40);
  var files = Array.isArray(q.files) ? q.files.slice(0, 3) : [];
  if (text.length < 2 && !files.length) throw new Error('Bạn viết vài dòng hoặc đính kèm ảnh/PDF nhé.');
  var day = today_();
  var todayCount = readTab_(POSTS).filter(function (r) {
    return r.u === String(o.u) && Utilities.formatDate(new Date(ms_(r.time)), TZ, 'yyyy-MM-dd') === day;
  }).length;
  if (todayCount >= 10) throw new Error('Mỗi ngày đăng tối đa 10 bài. Bạn quay lại vào ngày mai nhé.');
  var blobs = files.map(function (f) {
    var mime = String(f.mime || '');
    if (MIMES.indexOf(mime) < 0) throw new Error('Chỉ nhận ảnh JPG, PNG, WEBP hoặc tệp PDF.');
    var bytes = Utilities.base64Decode(String(f.data || ''));
    if (bytes.length > 5 * 1024 * 1024) throw new Error('Mỗi tệp tối đa 5 MB.');
    var name = String(f.name || 'tep').replace(/[\\\/:*?"<>|]/g, '_').slice(0, 80);
    return { blob: Utilities.newBlob(bytes, mime, name), name: name, mime: mime, size: bytes.length };
  });
  var dir = blobs.length ? folder_() : null;
  var saved = blobs.map(function (b) {
    var file = dir.createFile(b.blob);
    file.setDescription('XING.G - ' + o.u);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return { id: file.getId(), name: b.name, mime: b.mime, size: b.size };
  });
  var pending = DUYET_TRUOC && saved.length > 0;
  var id = Utilities.getUuid().replace(/-/g, '').slice(0, 10);
  tab_(POSTS).appendRow([id, new Date(), o.u, kind, level, score, text, JSON.stringify(saved), '[]', false, !pending]);
  return { ok: true, id: id, pending: pending };
}

function feed_(q) {
  var me = q.token ? byToken_(q.token) : null;
  var mu = me ? String(me.u) : null;
  var kind = KINDS.indexOf(q.kind) >= 0 ? q.kind : '';
  var before = +q.before || 0;
  var all = readTab_(POSTS).filter(function (p) {
    if (yes_(p.hidden)) return false;
    if (!yes_(p.approved) && p.u !== mu) return false;
    return true;
  });
  var counts = { all: all.length, thanhtich: 0, hoidap: 0, chiase: 0 };
  all.forEach(function (p) { if (counts[p.kind] !== undefined) counts[p.kind]++; });
  var list = all.filter(function (p) { return (!kind || p.kind === kind) && (!before || ms_(p.time) < before); });
  list.sort(function (a, b) { return ms_(b.time) - ms_(a.time); });
  var page = list.slice(0, 15);
  var ids = {};
  page.forEach(function (p) { ids[p.id] = []; });
  readTab_(REPS).forEach(function (r) {
    if (ids[r.pid] && !yes_(r.hidden)) ids[r.pid].push({ id: r.id, time: ms_(r.time), u: r.u, text: String(r.text), mine: r.u === mu });
  });
  return { ok: true, counts: counts, more: list.length > page.length, posts: page.map(function (p) {
    var ch = parse_(p.cheers, []);
    var reps = ids[p.id].sort(function (a, b) { return a.time - b.time; });
    return { id: p.id, time: ms_(p.time), u: p.u, kind: p.kind, level: p.level, score: String(p.score),
             text: String(p.text), files: parse_(p.files, []), cheers: ch.length, cheered: !!mu && ch.indexOf(mu) >= 0,
             mine: p.u === mu, pending: !yes_(p.approved), replies: reps };
  }) };
}

function findPost_(id) {
  var rows = readTab_(POSTS);
  for (var i = 0; i < rows.length; i++) if (String(rows[i].id) === String(id) && !yes_(rows[i].hidden)) return rows[i];
  throw new Error('Bài viết không còn nữa.');
}

function addReply_(q) {
  var o = mustUser_(q.token);
  var p = findPost_(q.pid);
  var text = String(q.text || '').trim().slice(0, 1000);
  if (text.length < 1) throw new Error('Bạn chưa viết bình luận.');
  var id = Utilities.getUuid().replace(/-/g, '').slice(0, 10);
  tab_(REPS).appendRow([id, p.id, new Date(), o.u, text, false]);
  return { ok: true, reply: { id: id, time: Date.now(), u: o.u, text: text, mine: true } };
}

function cheer_(q) {
  var o = mustUser_(q.token);
  var p = findPost_(q.pid);
  var ch = parse_(p.cheers, []);
  var i = ch.indexOf(String(o.u));
  if (i >= 0) ch.splice(i, 1); else ch.push(String(o.u));
  setCell_(POSTS, p._row, 'cheers', JSON.stringify(ch));
  return { ok: true, cheers: ch.length, cheered: i < 0 };
}

function del_(q) {
  var o = mustUser_(q.token);
  if (q.what === 'reply') {
    var rs = readTab_(REPS);
    for (var i = 0; i < rs.length; i++) if (String(rs[i].id) === String(q.id)) {
      if (rs[i].u !== String(o.u)) throw new Error('Bạn chỉ xoá được bình luận của mình.');
      setCell_(REPS, rs[i]._row, 'hidden', true);
      return { ok: true };
    }
    throw new Error('Bình luận không còn nữa.');
  }
  var p = findPost_(q.id);
  if (p.u !== String(o.u)) throw new Error('Bạn chỉ xoá được bài của mình.');
  setCell_(POSTS, p._row, 'hidden', true);
  parse_(p.files, []).forEach(function (f) { try { DriveApp.getFileById(f.id).setTrashed(true); } catch (e) {} });
  return { ok: true };
}

/* ---------------- lượt truy cập ---------------- */
function visit_(q, count) {
  var p = PropertiesService.getScriptProperties();
  if (count) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var day = today_();
      var total = (+p.getProperty('total') || 0) + 1;
      var todayN = p.getProperty('day') === day ? (+p.getProperty('today') || 0) + 1 : 1;
      var visitors = +p.getProperty('visitors') || 0;
      var vid = String(q.vid || '').slice(0, 60);
      if (vid) {
        var sh = sheet_('Visitors', ['vid', 'Lần đầu']);
        var hit = sh.getRange('A:A').createTextFinder(vid).matchEntireCell(true).findNext();
        if (!hit) { sh.appendRow([vid, new Date()]); visitors++; }
      }
      p.setProperties({ total: String(total), day: day, today: String(todayN), visitors: String(visitors) });
    } finally {
      lock.releaseLock();
    }
  }
  var sameDay = p.getProperty('day') === today_();
  return { ok: true, stats: {
    total: +p.getProperty('total') || 0,
    today: sameDay ? (+p.getProperty('today') || 0) : 0,
    visitors: +p.getProperty('visitors') || 0
  } };
}

/* ---------------- công cụ cho giáo viên ---------------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('XING.G')
    .addItem('Đặt lại mật khẩu học viên', 'resetPasswordPrompt')
    .addToUi();
}

function resetPasswordPrompt() {
  var ui = SpreadsheetApp.getUi();
  var a = ui.prompt('Đặt lại mật khẩu', 'Nhập email hoặc tên đăng nhập của học viên:', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  var id = a.getResponseText().trim().toLowerCase();
  var o = findUser_(function (x) { return String(x.email).toLowerCase() === id || String(x.u).toLowerCase() === id; });
  if (!o) { ui.alert('Không tìm thấy tài khoản: ' + id); return; }
  var b = ui.prompt('Mật khẩu mới cho ' + o.u, 'Nhập mật khẩu mới (ít nhất 6 ký tự):', ui.ButtonSet.OK_CANCEL);
  if (b.getSelectedButton() !== ui.Button.OK) return;
  var pw = b.getResponseText();
  if (pw.length < 6) { ui.alert('Mật khẩu cần ít nhất 6 ký tự.'); return; }
  o.salt = Utilities.getUuid();
  o.hash = hash_(o.salt, pw);
  o.token = Utilities.getUuid();  // đăng xuất khỏi các máy cũ
  writeUser_(o);
  ui.alert('Đã đặt lại mật khẩu cho ' + o.u + '. Hãy gửi mật khẩu mới cho học viên.');
}
