/* XING.G — 火車大富翁: cờ tỷ phú đường sắt Đài Loan, trả lời từ vựng TOCFL để mua và nâng cấp ga. Không hiện pinyin. */
(function () {
  "use strict";
  var root = document.getElementById("huoche");
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("vi-VN"); }

  /* ---------- cấp độ ---------- */
  var BANDS = {
    P: { name: "準備級", vi: "Chuẩn bị", lv: [0, 1], time: 0, types: ["c2v"], bot: 0.85 },
    A: { name: "Band A", vi: "A1–A2", lv: [2, 3], time: 30, types: ["c2v", "c2v", "v2c"], bot: 0.78 },
    B: { name: "Band B", vi: "B1–B2", lv: [4, 5], time: 20, types: ["c2v", "v2c"], bot: 0.7 },
    C: { name: "Band C", vi: "C1–C2", lv: [6], time: 15, types: ["c2v", "v2c", "v2c"], bot: 0.62 }
  };

  /* ---------- bàn cờ ---------- */
  var CELLS = [
    { t: "start", n: "臺北車站", s: "起點" },
    { t: "st", n: "板橋", p: 1000 }, { t: "chance", n: "機會" }, { t: "st", n: "桃園", p: 1200 }, { t: "st", n: "新竹", p: 1400 },
    { t: "fate", n: "命運" }, { t: "st", n: "苗栗", p: 1500 }, { t: "st", n: "臺中", p: 1800 },
    { t: "bento", n: "便當" }, { t: "st", n: "彰化", p: 1900 }, { t: "st", n: "嘉義", p: 2100 },
    { t: "chance", n: "機會" }, { t: "st", n: "臺南", p: 2300 }, { t: "st", n: "高雄", p: 2600 },
    { t: "delay", n: "列車誤點" }, { t: "st", n: "屏東", p: 2700 }, { t: "st", n: "臺東", p: 2900 },
    { t: "fate", n: "命運" }, { t: "st", n: "花蓮", p: 3100 }, { t: "st", n: "宜蘭", p: 3300 }
  ];
  // vị trí trên lưới 6×6 (hàng, cột), đi ngược chiều kim đồng hồ từ góc dưới phải
  var POS = [];
  for (var c = 6; c >= 1; c--) POS.push([6, c]);
  for (var r = 5; r >= 2; r--) POS.push([r, 1]);
  for (c = 1; c <= 6; c++) POS.push([1, c]);
  for (r = 2; r <= 5; r++) POS.push([r, 6]);
  var COLORS = ["#C8102E", "#1F5FBF", "#1E8A4C", "#C77700"];
  var BOTN = ["普悠瑪號", "自強號", "莒光號", "太魯閣號"];
  var SALARY = 2000, START_CASH = 15000, MAXLV = 3;
  function fare(i, lv) { return Math.round(CELLS[i].p * 0.25 * (1 + lv * 0.9) / 10) * 10; }
  function upCost(i) { return Math.round(CELLS[i].p * 0.5 / 10) * 10; }

  var CARDS = [
    { zh: "搭上高鐵，直接前進到下一個車站。", vi: "Đi tàu cao tốc, tiến thẳng tới ga kế tiếp.", f: "nextst" },
    { zh: "颱風來襲，列車停駛，暫停一回合。", vi: "Bão đến, tàu ngừng chạy, mất một lượt.", f: "skip" },
    { zh: "參加鐵道攝影比賽得獎，獲得獎金一千元。", vi: "Đoạt giải thi chụp ảnh đường sắt, nhận 1.000.", f: "cash", v: 1000 },
    { zh: "忘記刷悠遊卡，被罰款五百元。", vi: "Quên quẹt thẻ EasyCard, bị phạt 500.", f: "cash", v: -500 },
    { zh: "幫外國旅客指路，收到感謝金八百元。", vi: "Chỉ đường cho du khách nước ngoài, nhận 800 tiền cảm ơn.", f: "cash", v: 800 },
    { zh: "臨時加開列車，可以再擲一次骰子。", vi: "Tăng chuyến đột xuất, được tung xúc xắc thêm lần nữa.", f: "again" },
    { zh: "臺鐵便當太好吃，多買了兩個，花費三百元。", vi: "Cơm hộp đường sắt ngon quá, mua thêm hai hộp, tốn 300.", f: "cash", v: -300 },
    { zh: "回到臺北車站，領取兩千元。", vi: "Quay về ga Đài Bắc, nhận 2.000.", f: "home" },
    { zh: "車票遺失，必須補票一千元。", vi: "Mất vé, phải mua bù 1.000.", f: "cash", v: -1000 },
    { zh: "鐵路節慶祝活動，每位玩家送你兩百元。", vi: "Lễ hội đường sắt, mỗi người chơi tặng bạn 200.", f: "gift", v: 200 },
    { zh: "列車誤點，往回退三站。", vi: "Tàu trễ giờ, lùi lại ba ô.", f: "back", v: 3 },
    { zh: "車站整修，每個車廂支付維修費三百元。", vi: "Ga sửa chữa, mỗi toa đã nâng cấp trả 300 phí bảo trì.", f: "repair", v: 300 },
    { zh: "中了發票獎，獲得兩百元。", vi: "Trúng thưởng hóa đơn, nhận 200.", f: "cash", v: 200 },
    { zh: "搭錯車到了別的城市，再擲一次骰子前進。", vi: "Đi nhầm tàu sang thành phố khác, tung xúc xắc thêm lần nữa.", f: "again" }
  ];

  /* ---------- từ vựng ---------- */
  var POOL = {};
  function clean(w) { return String(w).split("/")[0].replace(/[（(].*?[）)]/g, "").trim(); }
  function pool(band) {
    if (POOL[band]) return POOL[band];
    var rows = (window.VOCAB8K && window.VOCAB8K.rows) || [];
    var lv = BANDS[band].lv, seen = {};
    POOL[band] = rows.filter(function (r) { return lv.indexOf(r[3]) >= 0 && r[5]; }).map(function (r) {
      return { w: clean(r[0]), pos: String(r[2]).split("/")[0], vi: String(r[5]).split(";")[0].trim() };
    }).filter(function (x) { if (!x.w || seen[x.w] || x.w.length > 6) return false; seen[x.w] = 1; return true; });
    return POOL[band];
  }
  var used = {};
  function makeQ() {
    var P = pool(G.band), B = BANDS[G.band], w = null, tries = 0;
    while (tries++ < 50) { w = P[rnd(P.length)]; if (!used[w.w]) break; }
    used[w.w] = 1;
    var type = B.types[rnd(B.types.length)];
    var same = P.filter(function (x) { return x.w !== w.w && x.vi !== w.vi && x.pos === w.pos; });
    if (same.length < 3) same = P.filter(function (x) { return x.w !== w.w && x.vi !== w.vi; });
    var opts = shuffle([w].concat(shuffle(same).slice(0, 3)));
    return { w: w, type: type, opts: opts };
  }

  /* ---------- trạng thái ---------- */
  var G = null, busy = false, timer = null;
  var setup = { band: "A", rounds: 12, players: [{ n: "Bạn", h: true }, { n: "自強號", h: false }, null, null] };
  try { var sv = JSON.parse(localStorage.getItem("xingg-huoche") || "null"); if (sv) { setup.band = sv.band || "A"; setup.rounds = sv.rounds || 12; } } catch (e) {}

  function cur() { return G.ps[G.turn]; }
  function alive() { return G.ps.filter(function (p) { return !p.out; }); }
  function worth(p) {
    var v = p.cash;
    G.own.forEach(function (o, i) { if (o === p.i) v += CELLS[i].p + G.lv[i] * upCost(i); });
    return v;
  }
  function log(html) { G.log.unshift(html); if (G.log.length > 30) G.log.pop(); var el = $(".hc-log"); if (el) el.innerHTML = G.log.slice(0, 6).map(function (l) { return "<li>" + l + "</li>"; }).join(""); }
  function pname(p) { return '<b style="color:' + p.color + '">' + esc(p.name) + "</b>"; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  /* ---------- màn hình cài đặt ---------- */
  function renderSetup() {
    G = null;
    var bands = Object.keys(BANDS).map(function (k) { var b = BANDS[k]; return '<button type="button" class="hc-band" data-hcband="' + k + '" aria-pressed="' + (setup.band === k) + '"><b>' + b.name + "</b><span>" + b.vi + (b.time ? ", " + b.time + " giây/câu" : ", không giới hạn giờ") + "</span></button>"; }).join("");
    var pl = setup.players.map(function (p, i) {
      if (!p) return '<div class="hc-pl empty"><button type="button" class="sx-btn" data-addp="' + i + '">＋ Thêm người chơi</button></div>';
      return '<div class="hc-pl"><span class="hc-dot" style="background:' + COLORS[i] + '"></span><input value="' + esc(p.n) + '" maxlength="12" data-pn="' + i + '" aria-label="Tên người chơi ' + (i + 1) + '">' +
        '<div class="hc-seg" role="group"><button type="button" data-ph="' + i + '" data-hcv="1" aria-pressed="' + p.h + '">Người</button><button type="button" data-ph="' + i + '" data-hcv="0" aria-pressed="' + !p.h + '">Máy</button></div>' +
        (i > 1 ? '<button type="button" class="hc-x" data-rmp="' + i + '" aria-label="Bỏ người chơi">×</button>' : "") + "</div>";
    }).join("");
    $(".hc-body").innerHTML = '<div class="hc-setup">' +
      '<div class="hc-box"><h3>1. Chọn độ khó</h3><div class="hc-bands">' + bands + "</div></div>" +
      '<div class="hc-box"><h3>2. Người chơi</h3><p class="hc-note">2 đến 4 người. Nhiều người chơi chung một máy thì lần lượt chuyền máy cho nhau.</p><div class="hc-pls">' + pl + "</div></div>" +
      '<div class="hc-box"><h3>3. Số vòng</h3><div class="hc-seg big" role="group">' + [8, 12, 16, 20].map(function (n) { return '<button type="button" data-rounds="' + n + '" aria-pressed="' + (setup.rounds === n) + '">' + n + " vòng</button>"; }).join("") + "</div></div>" +
      '<div class="hc-box hc-rules"><h3>Luật chơi</h3><ul>' +
      "<li>Tung xúc xắc, tàu chạy quanh đảo. Mỗi người bắt đầu với " + fmt(START_CASH) + ", đi qua 臺北車站 nhận " + fmt(SALARY) + ".</li>" +
      "<li><b>Ga chưa có chủ:</b> trả lời đúng câu hỏi từ vựng thì được quyền mua ga.</li>" +
      "<li><b>Ga của mình:</b> trả lời đúng thì được thêm toa 🚃 (tối đa 3 toa), tiền vé tăng.</li>" +
      "<li><b>Ga của người khác:</b> phải trả tiền vé. Trả lời đúng thì chỉ trả một nửa.</li>" +
      "<li><b>機會 / 命運:</b> rút thẻ sự kiện. <b>便當:</b> trả lời đúng nhận thưởng 500. <b>列車誤點:</b> mất một lượt.</li>" +
      "<li>Hết số vòng, ai có tổng tài sản (tiền + ga + toa) cao nhất sẽ thắng. Hết tiền là bị loại.</li></ul></div>" +
      '<div class="ch-nav"><button type="button" class="sx-btn pri hc-go" data-start>🚂 Bắt đầu chơi</button></div></div>';
  }

  /* ---------- bắt đầu ---------- */
  function start() {
    if (!window.VOCAB8K) { $(".hc-body").innerHTML = '<p class="sx-note">Chưa tải được kho từ vựng. Bạn tải lại trang thử nhé.</p>'; return; }
    try { localStorage.setItem("xingg-huoche", JSON.stringify({ band: setup.band, rounds: setup.rounds })); } catch (e) {}
    used = {};
    G = { band: setup.band, maxR: setup.rounds, round: 1, turn: 0, own: CELLS.map(function () { return -1; }), lv: CELLS.map(function () { return 0; }), log: [], ps: [] };
    setup.players.forEach(function (p, i) { if (p) G.ps.push({ i: G.ps.length, name: (p.n || "Người chơi " + (i + 1)).trim(), human: p.h, color: COLORS[i], pos: 0, cash: START_CASH, skip: 0, out: false, ok: 0, tot: 0, wrong: [] }); });
    G.ps.forEach(function (p, k) { p.i = k; });
    renderGame();
    log("Bắt đầu! Độ khó " + BANDS[G.band].name + ", " + G.maxR + " vòng.");
    beginTurn();
  }

  function renderGame() {
    var cells = CELLS.map(function (c, i) {
      var rc = POS[i];
      return '<div class="hc-cell t-' + c.t + '" style="grid-row:' + rc[0] + ";grid-column:" + rc[1] + '" data-cell="' + i + '"><span class="own"></span><b lang="zh-Hant">' + esc(c.n) + "</b>" +
        (c.t === "st" ? '<small>' + fmt(c.p) + '</small><i class="cars"></i>' : c.t === "start" ? "<small>+" + fmt(SALARY) + "</small>" : '<small class="ic">' + ({ chance: "❓", fate: "🎴", bento: "🍱", delay: "⏰" }[c.t] || "") + "</small>") +
        '<span class="tk"></span></div>';
    }).join("");
    $(".hc-body").innerHTML = '<div class="hc-game"><div class="hc-board">' + cells +
      '<div class="hc-mid"><div class="hc-round"></div><div class="hc-turn"></div><div class="hc-dice" aria-live="polite"><span>🎲</span></div><div class="hc-act"></div><ul class="hc-log"></ul></div></div>' +
      '<div class="hc-side"><div class="hc-ps"></div><button type="button" class="sx-btn hc-quit" data-quit>Kết thúc ván</button></div></div>' +
      '<div class="hc-modal" hidden><div class="hc-dlg" role="dialog" aria-modal="true"></div></div>';
    drawAll();
  }
  function drawAll() {
    CELLS.forEach(function (c, i) {
      var el = root.querySelector('[data-cell="' + i + '"]'); if (!el) return;
      var o = G.own[i];
      el.querySelector(".own").style.background = o >= 0 ? G.ps[o].color : "transparent";
      el.classList.toggle("owned", o >= 0);
      var cars = el.querySelector(".cars"); if (cars) cars.textContent = G.lv[i] ? "🚃".repeat(G.lv[i]) : "";
      el.querySelector(".tk").innerHTML = G.ps.filter(function (p) { return !p.out && p.pos === i; }).map(function (p) { return '<em style="background:' + p.color + '" title="' + esc(p.name) + '">' + esc(p.name.charAt(0)) + "</em>"; }).join("");
      el.classList.toggle("here", !!G && cur() && cur().pos === i);
    });
    $(".hc-ps").innerHTML = G.ps.map(function (p) {
      var st = G.own.filter(function (o) { return o === p.i; }).length;
      return '<div class="hc-p' + (p === cur() ? " now" : "") + (p.out ? " out" : "") + '" style="--pc:' + p.color + '"><div class="nm"><span class="hc-dot" style="background:' + p.color + '"></span><b>' + esc(p.name) + "</b>" + (p.human ? "" : ' <small>(máy)</small>') + (p.skip ? ' <small>⏰</small>' : "") + '</div><div class="cs">' + fmt(p.cash) + '</div><small>' + st + " ga · đúng " + p.ok + "/" + p.tot + (p.out ? " · bị loại" : "") + "</small></div>";
    }).join("").replace(/ · /g, ", ");
    $(".hc-round").textContent = "Vòng " + Math.min(G.round, G.maxR) + " / " + G.maxR;
  }

  /* ---------- lượt chơi ---------- */
  function beginTurn() {
    var p = cur();
    drawAll();
    $(".hc-turn").innerHTML = "Lượt của " + pname(p);
    if (p.skip) {
      p.skip--; log(pname(p) + " bị mất lượt này.");
      act('<p class="hc-msg">⏰ ' + esc(p.name) + " bị mất lượt.</p>", [["OK", endTurn]], !p.human ? 900 : 0);
      return;
    }
    if (p.human) act("", [["🎲 Tung xúc xắc", roll]]);
    else { act('<p class="hc-msg">' + esc(p.name) + " đang tung xúc xắc…</p>", []); setTimeout(roll, 800); }
  }
  function act(html, btns, autoMs) {
    var el = $(".hc-act"); if (!el) return;
    el.innerHTML = html + '<div class="hc-btns">' + btns.map(function (b, i) { return '<button type="button" class="sx-btn' + (i === 0 ? " pri" : "") + '" data-actk="' + i + '">' + b[0] + "</button>"; }).join("") + "</div>";
    el._btns = btns;
    var f = el.querySelector("button"); if (f && cur().human) try { f.focus({ preventScroll: true }); } catch (e) {}
    if (autoMs && btns.length) setTimeout(function () { if (el._btns === btns) { el._btns = null; btns[0][1](); } }, autoMs);
  }
  function roll() {
    if (busy) return; busy = true;
    var p = cur(), d = 1 + rnd(6), box = $(".hc-dice");
    act("", []);
    var faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"], k = 0;
    var iv = setInterval(function () { box.innerHTML = "<span>" + faces[rnd(6)] + "</span>"; if (++k > 7) { clearInterval(iv); box.innerHTML = "<span>" + faces[d - 1] + "</span><small>" + d + "</small>"; move(p, d).then(function () { busy = false; land(p); }); } }, 70);
  }
  function move(p, steps) {
    var chain = Promise.resolve(), dir = steps < 0 ? -1 : 1;
    for (var s = 0; s < Math.abs(steps); s++) {
      chain = chain.then(function () {
        p.pos = (p.pos + dir + CELLS.length) % CELLS.length;
        if (dir > 0 && p.pos === 0) { p.cash += SALARY; log(pname(p) + " đi qua 臺北車站, nhận " + fmt(SALARY) + "."); }
        drawAll(); return wait(230);
      });
    }
    return chain;
  }
  function land(p) {
    var i = p.pos, c = CELLS[i];
    if (c.t === "start") { act('<p class="hc-msg">Dừng ở 臺北車站.</p>', [["Tiếp tục", endTurn]], p.human ? 0 : 900); return; }
    if (c.t === "chance" || c.t === "fate") { card(p, c); return; }
    if (c.t === "delay") { p.skip = 1; log(pname(p) + " gặp 列車誤點, mất lượt sau."); act('<p class="hc-msg">⏰ 列車誤點！ Mất một lượt.</p>', [["Tiếp tục", endTurn]], p.human ? 0 : 900); return; }
    if (c.t === "bento") {
      ask(p, "Trả lời đúng để nhận thưởng " + fmt(500) + ".", function (ok) {
        if (ok) { p.cash += 500; log(pname(p) + " ăn 便當, nhận " + fmt(500) + "."); }
        endTurn();
      });
      return;
    }
    var o = G.own[i];
    if (o < 0) {
      if (p.cash < c.p) { log(pname(p) + " không đủ tiền mua " + c.n + "."); act('<p class="hc-msg">Ga ' + c.n + " giá " + fmt(c.p) + ", bạn chưa đủ tiền mua.</p>", [["Tiếp tục", endTurn]], p.human ? 0 : 900); return; }
      ask(p, "Trả lời đúng để được mua ga <b lang=\"zh-Hant\">" + c.n + "</b> (" + fmt(c.p) + ").", function (ok) {
        if (!ok) { log(pname(p) + " trả lời sai, không mua được " + c.n + "."); endTurn(); return; }
        if (p.human) act('<p class="hc-msg">Mua ga <b lang="zh-Hant">' + c.n + "</b> với giá " + fmt(c.p) + "?<br><small>Tiền vé khi người khác dừng ở đây: " + fmt(fare(i, 0)) + "</small></p>", [["Mua ga", function () { buy(p, i); endTurn(); }], ["Bỏ qua", endTurn]]);
        else { if (p.cash - c.p >= 2500 || rnd(3) === 0) buy(p, i); endTurn(); }
      });
      return;
    }
    if (o === p.i) {
      if (G.lv[i] >= MAXLV || p.cash < upCost(i)) { act('<p class="hc-msg">Ga của bạn' + (G.lv[i] >= MAXLV ? " đã đủ 3 toa." : ".") + "</p>", [["Tiếp tục", endTurn]], p.human ? 0 : 800); return; }
      ask(p, "Ga của bạn. Trả lời đúng để thêm một toa 🚃 (" + fmt(upCost(i)) + ").", function (ok) {
        if (!ok) { endTurn(); return; }
        if (p.human) act('<p class="hc-msg">Thêm toa cho ga <b lang="zh-Hant">' + c.n + "</b> với giá " + fmt(upCost(i)) + "?<br><small>Tiền vé tăng lên " + fmt(fare(i, G.lv[i] + 1)) + "</small></p>", [["Thêm toa", function () { upgrade(p, i); endTurn(); }], ["Bỏ qua", endTurn]]);
        else { if (p.cash - upCost(i) >= 2500) upgrade(p, i); endTurn(); }
      });
      return;
    }
    var owner = G.ps[o], f = fare(i, G.lv[i]);
    ask(p, "Ga của " + pname(owner) + ". Tiền vé " + fmt(f) + ". Trả lời đúng chỉ trả một nửa.", function (ok) {
      var pay = ok ? Math.round(f / 2) : f;
      p.cash -= pay; owner.cash += pay;
      log(pname(p) + " trả " + fmt(pay) + " tiền vé cho " + pname(owner) + ".");
      checkBroke(p); endTurn();
    });
  }
  function buy(p, i) { p.cash -= CELLS[i].p; G.own[i] = p.i; log(pname(p) + ' mua ga <b lang="zh-Hant">' + CELLS[i].n + "</b>."); drawAll(); }
  function upgrade(p, i) { p.cash -= upCost(i); G.lv[i]++; log(pname(p) + ' thêm toa cho <b lang="zh-Hant">' + CELLS[i].n + "</b>."); drawAll(); }
  function checkBroke(p) {
    if (p.cash >= 0) return;
    // bán bớt ga để trả nợ
    G.own.forEach(function (o, i) { if (o === p.i && p.cash < 0) { p.cash += Math.round((CELLS[i].p + G.lv[i] * upCost(i)) / 2); G.own[i] = -1; G.lv[i] = 0; log(pname(p) + ' bán lại ga <b lang="zh-Hant">' + CELLS[i].n + "</b> để trả nợ."); } });
    if (p.cash < 0) { p.out = true; log(pname(p) + " hết tiền và bị loại!"); }
    drawAll();
  }
  function card(p, c) {
    var k = CARDS[rnd(CARDS.length)];
    var box = '<div class="hc-card ' + (c.t === "fate" ? "fate" : "") + '"><small lang="zh-Hant">' + c.n + '</small><p lang="zh-Hant">' + esc(k.zh) + '</p><em>' + esc(k.vi) + "</em></div>";
    log(pname(p) + " rút thẻ " + c.n + ": " + esc(k.zh));
    act(box, [["OK", function () { applyCard(p, k); }]], p.human ? 0 : 1600);
  }
  function applyCard(p, k) {
    if (k.f === "cash") { p.cash += k.v; checkBroke(p); return endTurn(); }
    if (k.f === "skip") { p.skip = 1; return endTurn(); }
    if (k.f === "again") { drawAll(); return p.human ? act("", [["🎲 Tung thêm lần nữa", roll]]) : setTimeout(roll, 700); }
    if (k.f === "home") { p.pos = 0; p.cash += SALARY; drawAll(); return endTurn(); }
    if (k.f === "gift") { G.ps.forEach(function (q) { if (q !== p && !q.out) { var g = Math.min(k.v, Math.max(0, q.cash)); q.cash -= g; p.cash += g; } }); return endTurn(); }
    if (k.f === "repair") { var cars = G.lv.reduce(function (a, l, i) { return a + (G.own[i] === p.i ? l : 0); }, 0); p.cash -= cars * k.v; if (cars) log(pname(p) + " trả " + fmt(cars * k.v) + " phí bảo trì."); checkBroke(p); return endTurn(); }
    if (k.f === "back") { return move(p, -k.v).then(function () { land(p); }); }
    if (k.f === "nextst") {
      var steps = 1; while (CELLS[(p.pos + steps) % CELLS.length].t !== "st") steps++;
      return move(p, steps).then(function () { land(p); });
    }
    endTurn();
  }
  function endTurn() {
    clearInterval(timer);
    var al = alive();
    if (al.length <= 1) return finish();
    var n = G.turn;
    do { n = (n + 1) % G.ps.length; if (n === 0) G.round++; } while (G.ps[n].out);
    if (G.round > G.maxR) return finish();
    G.turn = n;
    setTimeout(beginTurn, 250);
  }

  /* ---------- câu hỏi ---------- */
  function ask(p, why, done) {
    var q = makeQ(), B = BANDS[G.band];
    p.tot++;
    if (!p.human) {
      var ok = Math.random() < B.bot;
      if (ok) p.ok++;
      log(pname(p) + (ok ? " trả lời đúng" : " trả lời sai") + ' từ <b lang="zh-Hant">' + esc(q.w.w) + "</b>.");
      drawAll();
      act('<p class="hc-msg">' + esc(p.name) + " đang trả lời…</p>", []);
      setTimeout(function () { done(ok); }, 900);
      return;
    }
    var m = $(".hc-modal"), dlg = $(".hc-dlg");
    var prompt = q.type === "c2v" ? '<div class="hc-qw" lang="zh-Hant">' + esc(q.w.w) + '</div><p>Từ này nghĩa là gì?</p>'
                                  : '<div class="hc-qv">' + esc(q.w.vi) + '</div><p>Từ tiếng Trung nào mang nghĩa này?</p>';
    dlg.innerHTML = '<div class="hc-qh"><span class="hc-dot" style="background:' + p.color + '"></span><b>' + esc(p.name) + "</b>" + (B.time ? '<span class="hc-tw"><span class="hc-time"><i style="animation-duration:' + B.time + 's"></i></span><em>' + B.time + "</em></span>" : "") + "</div>" +
      '<p class="hc-why">' + why + "</p>" + prompt +
      '<div class="hc-opts' + (q.type === "c2v" ? " txt" : "") + '">' + q.opts.map(function (o, k) { return '<button type="button" class="qz-o" data-ans="' + k + '">' + (q.type === "c2v" ? esc(o.vi) : '<span lang="zh-Hant">' + esc(o.w) + "</span>") + "</button>"; }).join("") + "</div><div class=\"hc-fb\"></div>";
    m.hidden = false; document.body.style.overflow = "hidden";
    var answered = false, left = B.time;
    function finishQ(k) {
      if (answered) return; answered = true; clearInterval(timer);
      var ok = k != null && q.opts[k] === q.w;
      if (ok) p.ok++; else p.wrong.push(q.w);
      dlg.querySelectorAll("[data-ans]").forEach(function (b, j) { b.disabled = true; if (q.opts[j] === q.w) b.classList.add("ok"); else if (j === k) b.classList.add("no"); });
      var t = dlg.querySelector(".hc-time"); if (t) t.classList.add("stop");
      dlg.querySelector(".hc-fb").innerHTML = '<p class="' + (ok ? "ok" : "no") + '">' + (k == null ? "⏰ Hết giờ! " : ok ? "✓ Chính xác! " : "✗ Chưa đúng. ") + '<b lang="zh-Hant">' + esc(q.w.w) + "</b>: " + esc(q.w.vi) + ' <button type="button" class="ch-say" data-say="' + esc(q.w.w) + '" aria-label="Nghe từ này"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button></p><button type="button" class="sx-btn pri" data-qdone>Tiếp tục</button>';
      try { dlg.querySelector("[data-qdone]").focus({ preventScroll: true }); } catch (e) {}
      dlg._done = function () { m.hidden = true; document.body.style.overflow = ""; drawAll(); done(ok); };
      if (window.speechSynthesis) say(q.w.w);
    }
    dlg._ans = finishQ;
    if (B.time) {
      timer = setInterval(function () { left--; var e = dlg.querySelector(".hc-tw em"); if (e) e.textContent = Math.max(0, left); if (left <= 0) finishQ(null); }, 1000);
    }
    try { dlg.querySelector("[data-ans]").focus({ preventScroll: true }); } catch (e) {}
  }
  var voice = null;
  function say(t) {
    if (!("speechSynthesis" in window)) return;
    if (!voice) { var vs = speechSynthesis.getVoices(); voice = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
    speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = 0.9; if (voice) u.voice = voice; speechSynthesis.speak(u);
  }

  /* ---------- kết thúc ---------- */
  function finish() {
    clearInterval(timer);
    var rank = G.ps.slice().sort(function (a, b) { return (a.out - b.out) || (worth(b) - worth(a)); });
    var humans = G.ps.filter(function (p) { return p.human; });
    var wrong = []; humans.forEach(function (p) { p.wrong.forEach(function (w) { if (wrong.indexOf(w) < 0) wrong.push(w); }); });
    try { var best = JSON.parse(localStorage.getItem("xingg-huoche-best") || "{}"); humans.forEach(function (p) { var v = worth(p); if (!best[G.band] || v > best[G.band]) best[G.band] = v; }); localStorage.setItem("xingg-huoche-best", JSON.stringify(best)); } catch (e) {}
    try { if (window.XACC && humans.length) XACC.done("huoche-" + G.band); } catch (e) {}
    $(".hc-body").innerHTML = '<div class="hc-end"><h3>🏁 Về ga cuối!</h3><p class="hc-win">Người thắng: ' + pname(rank[0]) + "</p>" +
      '<ol class="hc-rank">' + rank.map(function (p, k) { return '<li style="--pc:' + p.color + '"><span class="no">' + (k + 1) + '</span><b>' + esc(p.name) + "</b><span>" + (p.out ? "bị loại" : fmt(worth(p))) + "</span><small>đúng " + p.ok + "/" + p.tot + "</small></li>"; }).join("") + "</ol>" +
      (wrong.length ? '<div class="vh-wrong"><small>Từ cần ôn lại (' + wrong.length + ')</small><ul>' + wrong.map(function (w) { return '<li><b lang="zh-Hant">' + esc(w.w) + "</b>: " + esc(w.vi) + "</li>"; }).join("") + "</ul></div>" : "") +
      '<div class="ch-nav"><button type="button" class="sx-btn pri" data-start>Chơi lại</button><button type="button" class="sx-btn" data-setup>Đổi cài đặt</button></div></div>';
  }

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || !root.contains(t)) return;
    if (t.dataset.say) { say(t.dataset.say); return; }
    if (t.dataset.hcband) { setup.band = t.dataset.hcband; renderSetup(); return; }
    if (t.dataset.rounds) { setup.rounds = +t.dataset.rounds; renderSetup(); return; }
    if (t.dataset.addp != null) { var i = +t.dataset.addp; setup.players[i] = { n: BOTN[i], h: false }; renderSetup(); return; }
    if (t.dataset.rmp != null) { setup.players[+t.dataset.rmp] = null; renderSetup(); return; }
    if (t.dataset.ph != null) { var p = setup.players[+t.dataset.ph]; p.h = t.dataset.hcv === "1"; var pi = +t.dataset.ph; if (p.h && BOTN.indexOf(p.n) >= 0) p.n = pi === 0 ? "Bạn" : "Người " + (pi + 1); if (!p.h && /^(Người|Bạn)/.test(p.n)) p.n = BOTN[pi]; renderSetup(); return; }
    if (t.hasAttribute("data-start")) { if (setup.players.filter(Boolean).length < 2) return; start(); return; }
    if (t.hasAttribute("data-setup")) { renderSetup(); return; }
    if (t.hasAttribute("data-quit")) { if (t.dataset.armed) { finish(); return; } t.dataset.armed = "1"; t.textContent = "Bấm lần nữa để kết thúc"; setTimeout(function () { if (t.isConnected) { delete t.dataset.armed; t.textContent = "Kết thúc ván"; } }, 3000); return; }
    if (t.dataset.actk != null) { var el = $(".hc-act"), b = el._btns; if (!b) return; el._btns = null; b[+t.dataset.actk][1](); return; }
    if (t.dataset.ans != null) { var d = $(".hc-dlg"); d._ans && d._ans(+t.dataset.ans); return; }
    if (t.hasAttribute("data-qdone")) { var d2 = $(".hc-dlg"); var f = d2._done; d2._done = null; f && f(); return; }
  });
  root.addEventListener("input", function (e) { if (e.target.dataset.pn != null) { setup.players[+e.target.dataset.pn].n = e.target.value; } });
  root.addEventListener("keydown", function (e) {
    var m = $(".hc-modal"); if (!m || m.hidden) return;
    if (/^[1-4]$/.test(e.key)) { var b = root.querySelector('[data-ans="' + (+e.key - 1) + '"]'); if (b && !b.disabled) b.click(); }
    if (e.key === "Enter") { var c = root.querySelector("[data-qdone]"); if (c) { e.preventDefault(); c.click(); } }
  });

  renderSetup();
})();
