/* XING.G — Giấy luyện viết chữ Hán: 田字格, 米字格, 方格, 九宮格, 拼音田字格, 作文紙.
   Tạo giấy trắng hoặc giấy tô chữ mẫu (kèm pinyin chuẩn Đài Loan và hàng thứ tự nét), in hoặc lưu PDF. */
(function () {
  "use strict";
  var SEC = document.getElementById("giayviet");
  if (!SEC) return;
  var root = SEC.querySelector(".gv-root");
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var loaded = {};
  function load(src) { if (loaded[src]) return loaded[src]; loaded[src] = new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src + "?v=1"; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(); }; document.head.appendChild(s); }); return loaded[src]; }

  var TYPES = [["tian", "田字格", "Ô chia 4 bằng đường chéo chữ thập, dùng hằng ngày, hợp người mới."], ["mi", "米字格", "Thêm 2 đường chéo, hợp luyện nét xiên và thư pháp."], ["fang", "方格", "Ô vuông trơn, không đường kẻ phụ."], ["jiu", "九宮格", "Chia 9 ô, luyện cân đối các bộ phận của chữ."], ["pin", "拼音田字格", "田字格 có 4 dòng kẻ pinyin phía trên mỗi hàng."], ["zuo", "作文紙", "Giấy viết văn 20 × 20 = 400 ô, có khoảng cách giữa các hàng."]];
  var COLORS = { red: ["#D9534F", "Đỏ"], green: ["#3C9A5F", "Xanh lá"], gray: ["#9A9A9A", "Xám"], black: ["#333333", "Đen"] };
  var PAPER = { a4: [210, 297, "A4"], letter: [215.9, 279.4, "Letter"] };
  var O = Object.assign({ type: "tian", paper: "a4", cell: 16, color: "red", mode: "trace", text: "我是學生謝謝你", fade: 3, strokes: true, pinyin: true, font: "kai", header: true, pages: 1 }, LS("xingg-gv", {}));
  function save() { LSset("xingg-gv", O); }

  /* ---------- dữ liệu nét chữ (Make Me a Hanzi / hanzi-writer-data, giấy phép Arphic) ---------- */
  var SD = {};
  function strokeData(c) {
    if (window.CHN && window.CHN[c]) return Promise.resolve(window.CHN[c]);
    if (SD[c] !== undefined) return Promise.resolve(SD[c]);
    return fetch("https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/" + encodeURIComponent(c) + ".json").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { SD[c] = j; return j || localNet(c); }).catch(function () { return localNet(c); });
  }

  var netP = null;
  function localNet(c) { /* dự phòng khi không tải được từ mạng: dùng dữ liệu nét chữ A1 có sẵn trên web */
    if (!netP) netP = Promise.all(["a1-net-0.js", "a1-net-1.js", "a1-net-2.js"].map(function (f) { return load(f).catch(function () {}); }));
    return netP.then(function () { SD[c] = (window.CHN && CHN[c]) || null; return SD[c]; });
  }
  /* ---------- vẽ trang (đơn vị mm) ---------- */
  function chars() { return Array.from(String(O.text || "")).filter(function (c) { return /[㐀-鿿豈-﫿]/.test(c); }).slice(0, 60); }
  function layout() {
    var P = PAPER[O.paper], mg = 12, zuo = O.type === "zuo";
    var cell = zuo ? Math.floor((P[0] - 2 * mg) / 20 * 10) / 10 : O.cell;
    var pinH = (O.type === "pin" || (O.pinyin && O.mode === "trace" && !zuo)) ? cell * 0.5 : 0;
    var gap = zuo ? cell * 0.35 : (pinH ? 1.5 : 0);
    var cols = zuo ? 20 : Math.floor((P[0] - 2 * mg) / cell);
    var head = O.header ? 13 : 0;
    var rowH = cell + pinH + gap;
    var rows = Math.floor((P[1] - 2 * mg - head + gap) / rowH);
    var x0 = (P[0] - cols * cell) / 2;
    return { P: P, mg: mg, cell: cell, pinH: pinH, gap: gap, cols: cols, rows: rows, rowH: rowH, head: head, x0: x0 };
  }
  function cellSVG(x, y, s, col) {
    var t = O.type, h = '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="none" stroke="' + col + '" stroke-width="0.35"/>';
    var d = 'stroke="' + col + '" stroke-width="0.18" stroke-dasharray="1 0.8" opacity=".75"';
    if (t === "tian" || t === "mi" || t === "pin") h += '<line x1="' + (x + s / 2) + '" y1="' + y + '" x2="' + (x + s / 2) + '" y2="' + (y + s) + '" ' + d + '/><line x1="' + x + '" y1="' + (y + s / 2) + '" x2="' + (x + s) + '" y2="' + (y + s / 2) + '" ' + d + "/>";
    if (t === "mi") h += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + s) + '" y2="' + (y + s) + '" ' + d + '/><line x1="' + (x + s) + '" y1="' + y + '" x2="' + x + '" y2="' + (y + s) + '" ' + d + "/>";
    if (t === "jiu") [1, 2].forEach(function (k) { h += '<line x1="' + (x + s * k / 3) + '" y1="' + y + '" x2="' + (x + s * k / 3) + '" y2="' + (y + s) + '" ' + d + '/><line x1="' + x + '" y1="' + (y + s * k / 3) + '" x2="' + (x + s) + '" y2="' + (y + s * k / 3) + '" ' + d + "/>"; });
    return h;
  }
  function pinBand(x, y, w, h, col) { /* 4 dòng kẻ, 3 khoảng */
    var out = ""; for (var i = 0; i < 4; i++) { var yy = y + h * i / 3; out += '<line x1="' + x + '" y1="' + yy + '" x2="' + (x + w) + '" y2="' + yy + '" stroke="' + col + '" stroke-width="' + (i === 0 || i === 3 ? 0.3 : 0.15) + '"' + (i === 1 || i === 2 ? ' stroke-dasharray="1 0.8"' : "") + "/>"; } return out;
  }
  var FONT = { kai: "'LXGW WenKai TC','BiauKai','DFKai-SB','KaiTi',serif", ming: "'Noto Serif TC','PMingLiU',serif" };
  function glyph(c, x, y, s, fill) { return '<text x="' + (x + s / 2) + '" y="' + (y + s * 0.86) + '" font-size="' + (s * 0.86) + '" text-anchor="middle" font-family="' + FONT[O.font] + '" fill="' + fill + '">' + E(c) + "</text>"; }
  function strokeCell(data, k, x, y, s) {
    var sc = s / 1024 * 0.9, off = s * 0.05;
    return '<g transform="translate(' + (x + off) + "," + (y + off) + ") scale(" + sc + "," + (-sc) + ') translate(0,-900)">' + data.strokes.map(function (p, i) { return '<path d="' + p + '" fill="' + (i < k ? (i === k - 1 ? "#982A2B" : "#333") : "#E2E2E2") + '"/>'; }).join("") + "</g>";
  }
  function buildRows(L, sdmap) {
    /* mỗi hàng: mảng ô {g: chữ, f: màu, sk: [data,k]} và pinyin */
    var rows = [], col = COLORS[O.color][0];
    if (O.mode === "trace" && O.type !== "zuo") {
      chars().forEach(function (c) {
        var py = (window.CHARPY && CHARPY[c]) || "";
        var sd = sdmap[c];
        if (O.strokes && sd) {
          var n = sd.strokes.length, r = [];
          for (var k = 1; k <= n; k++) { r.push({ sk: [sd, k] }); if (r.length === L.cols) { rows.push({ cells: r, py: "" }); r = []; } }
          if (r.length) rows.push({ cells: r, py: "" });
        }
        var row = [{ g: c, f: "#222" }];
        for (var i = 1; i < L.cols; i++) row.push(i <= O.fade ? { g: c, f: "#C9C9C9" } : {});
        rows.push({ cells: row, py: py, first: true });
        rows.push({ cells: [{ g: c, f: "#E3E3E3" }], py: py, light: true });
      });
    }
    return rows;
  }
  function pagesSVG(sdmap) {
    var L = layout(), col = COLORS[O.color][0], rows = buildRows(L, sdmap), pages = [];
    var per = L.rows, nP = Math.max(O.mode === "trace" ? Math.ceil(rows.length / per) : 1, O.mode === "blank" ? O.pages : 1);
    for (var p = 0; p < nP; p++) {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + L.P[0] + " " + L.P[1] + '" width="' + L.P[0] + 'mm" height="' + L.P[1] + 'mm"><rect width="100%" height="100%" fill="#fff"/>';
      if (O.header) s += '<text x="' + L.x0 + '" y="' + (L.mg + 6) + '" font-size="4" font-family="system-ui,sans-serif" fill="#555">Họ tên: ______________________   Lớp: ________   Ngày: ____ / ____ / ________</text><text x="' + (L.P[0] - L.x0) + '" y="' + (L.mg + 6) + '" font-size="3" text-anchor="end" font-family="system-ui,sans-serif" fill="#982A2B">XING.G TOCFL, ' + TYPES.filter(function (t) { return t[0] === O.type; })[0][1] + "</text>";
      for (var r = 0; r < per; r++) {
        var y = L.mg + L.head + r * L.rowH, R = rows[p * per + r];
        if (L.pinH) { s += pinBand(L.x0, y, L.cols * L.cell, L.pinH * 0.9, col); }
        var cy = y + L.pinH;
        for (var c = 0; c < L.cols; c++) {
          var x = L.x0 + c * L.cell;
          s += cellSVG(x, cy, L.cell, col);
          if (R && R.cells[c]) {
            var ce = R.cells[c];
            if (ce.g) s += glyph(ce.g, x, cy, L.cell, ce.f);
            if (ce.sk) s += strokeCell(ce.sk[0], ce.sk[1], x, cy, L.cell);
          }
          if (R && R.py && L.pinH && c === 0) s += '<text x="' + (x + L.cell / 2) + '" y="' + (y + L.pinH * 0.62) + '" font-size="' + (L.pinH * 0.55) + '" text-anchor="middle" font-family="system-ui,sans-serif" fill="' + (R.light ? "#BBB" : "#333") + '">' + E(R.py) + "</text>";
        }
      }
      if (O.mode === "trace" && !rows.length && O.type !== "zuo") s += "";
      s += "</svg>"; pages.push(s);
    }
    return pages;
  }

  /* ---------- giao diện ---------- */
  function opt(name, list, cur) { return list.map(function (x) { return '<button type="button" data-gv="' + name + '" data-v="' + x[0] + '" aria-pressed="' + (String(cur) === String(x[0])) + '">' + x[1] + "</button>"; }).join(""); }
  function renderUI() {
    var zuo = O.type === "zuo";
    root.innerHTML =
      '<div class="gv-wrap"><div class="gv-opts">' +
        '<div class="hc-box"><h3>1. Kiểu ô</h3><div class="gv-types">' + TYPES.map(function (t) { return '<button type="button" class="gv-type" data-gv="type" data-v="' + t[0] + '" aria-pressed="' + (O.type === t[0]) + '"><svg viewBox="0 0 30 30" aria-hidden="true">' + miniCell(t[0]) + '</svg><b lang="zh-Hant-TW">' + t[1] + "</b><span>" + t[2] + "</span></button>"; }).join("") + "</div></div>" +
        '<div class="hc-box"><h3>2. Nội dung</h3><div class="hc-seg big">' + opt("mode", [["trace", "Tô chữ mẫu"], ["blank", "Giấy trắng"]], O.mode) + "</div>" +
          (O.mode === "trace" && !zuo ? '<label class="gv-lab">Chữ cần luyện (tối đa 60 chữ, phồn thể)<textarea data-gvtext rows="2" lang="zh-Hant-TW">' + E(O.text) + '</textarea></label><div class="gv-quick">Gợi ý: ' + [["數字", "一二三四五六七八九十"], ["Chào hỏi", "你好謝謝再見對不起"], ["Gia đình", "爸媽哥姊弟妹家人"], ["Thời gian", "年月日時今明昨天"]].map(function (q) { return '<button type="button" class="ko-chip" data-gvq="' + q[1] + '">' + q[0] + "</button>"; }).join("") + "</div>" +
            '<label class="gv-lab">Số chữ mờ để tô theo mỗi hàng: <b data-gvf>' + O.fade + '</b><input type="range" min="0" max="12" value="' + O.fade + '" data-gvfade></label>' +
            '<label class="ko-tg"><input type="checkbox" data-gvc="strokes"' + (O.strokes ? " checked" : "") + '> Hàng thứ tự nét</label> <label class="ko-tg"><input type="checkbox" data-gvc="pinyin"' + (O.pinyin ? " checked" : "") + "> Pinyin (chuẩn Đài Loan)</label>"
          : (O.mode === "blank" ? '<label class="gv-lab">Số trang<select data-gvpages>' + [1, 2, 3, 5, 10].map(function (n) { return '<option' + (O.pages === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>" : '<p class="hc-note">作文紙 luôn là giấy trắng 400 ô.</p>')) +
        "</div>" +
        '<div class="hc-box"><h3>3. Giấy</h3><div class="gv-row"><span>Khổ</span><span class="hc-seg">' + opt("paper", [["a4", "A4"], ["letter", "Letter"]], O.paper) + "</span></div>" +
          (zuo ? "" : '<div class="gv-row"><span>Cỡ ô</span><span class="hc-seg">' + opt("cell", [[20, "20 mm"], [16, "16 mm"], [12, "12 mm"]], O.cell) + "</span></div>") +
          '<div class="gv-row"><span>Màu kẻ</span><span class="hc-seg">' + opt("color", Object.keys(COLORS).map(function (k) { return [k, COLORS[k][1]]; }), O.color) + "</span></div>" +
          '<div class="gv-row"><span>Chữ mẫu</span><span class="hc-seg">' + opt("font", [["kai", "Khải 楷書"], ["ming", "Minh 明體"]], O.font) + "</span></div>" +
          '<label class="ko-tg"><input type="checkbox" data-gvc="header"' + (O.header ? " checked" : "") + "> Dòng họ tên, ngày</label></div>" +
        '<div class="ot-bar"><button type="button" class="btn" data-gvprint>🖨 In hoặc lưu PDF</button></div>' +
        '<p class="hc-note">Khi in, chọn tỉ lệ <b>100% (Kích thước thực)</b>, không chọn “Vừa trang”, để ô đúng kích thước. Muốn có tệp PDF, chọn máy in “Lưu dưới dạng PDF”.</p>' +
      '</div><div class="gv-prev"><div class="gv-pages" aria-label="Xem trước"></div></div></div>' +
      '<details class="ot-how"><summary>Viết chữ phồn thể Đài Loan khác giản thể Đại lục ở đâu?</summary><ul class="a1-dl">' +
        '<li><b>Bộ chữ:</b> Đài Loan dùng chữ phồn thể theo <b>教育部標準字體</b>, Đại lục dùng chữ giản thể theo 规范汉字. Rất nhiều chữ giản thể đã rút gọn nét: 學→学, 國→国, 說→说, 謝→谢, 個→个, 寫→写.</li>' +
        '<li><b>Cùng một chữ nhưng tự dạng khác:</b> một số chữ không được giản hoá vẫn có nét viết hơi khác giữa hai chuẩn, ví dụ 戶 (Đài Loan) / 户 (Đại lục), 黃 / 黄, 強 / 强, 吳 / 吴, 眾 / 众.</li>' +
        '<li><b>Số nét:</b> bộ 艹 trong chuẩn Đài Loan viết 4 nét (hai chữ 十 nhỏ), giản thể viết 3 nét. Vì vậy số nét của 花, 草, 茶, 菜, 英, 藥… theo chuẩn Đài Loan nhiều hơn một nét.</li>' +
        '<li><b>Thứ tự nét:</b> phần lớn giống nhau, nhưng có chữ khác thứ tự. Hàng thứ tự nét ở đây lấy từ dữ liệu Make Me a Hanzi; khi cần chính xác theo chuẩn Đài Loan, đối chiếu với trang 常用國字標準字體筆順學習網 của Bộ Giáo dục Đài Loan.</li>' +
        '<li><b>Đặt chữ trong 田字格:</b> chữ trái phải (你, 好) chia đôi theo đường dọc; chữ trên dưới (字, 學) chia theo đường ngang; chữ một khối (人, 大) đặt nét chính dọc theo đường chữ thập. Viết vừa trong ô, chừa lề nhỏ.</li></ul></details>';
    draw();
  }
  function miniCell(t) {
    var c = "var(--jade)", s = '<rect x="2" y="2" width="26" height="26" fill="none" stroke="' + c + '" stroke-width="1.4"/>', d = 'stroke="' + c + '" stroke-width=".8" stroke-dasharray="2 1.5"';
    if (t === "tian" || t === "mi" || t === "pin") s += '<line x1="15" y1="2" x2="15" y2="28" ' + d + '/><line x1="2" y1="15" x2="28" y2="15" ' + d + "/>";
    if (t === "mi") s += '<line x1="2" y1="2" x2="28" y2="28" ' + d + '/><line x1="28" y1="2" x2="2" y2="28" ' + d + "/>";
    if (t === "jiu") s += '<line x1="10.7" y1="2" x2="10.7" y2="28" ' + d + '/><line x1="19.3" y1="2" x2="19.3" y2="28" ' + d + '/><line x1="2" y1="10.7" x2="28" y2="10.7" ' + d + '/><line x1="2" y1="19.3" x2="28" y2="19.3" ' + d + "/>";
    if (t === "pin") s = '<line x1="2" y1="1" x2="28" y2="1" stroke="' + c + '" stroke-width=".6"/><line x1="2" y1="4" x2="28" y2="4" ' + d + "/>" + s.replace(/y="2"/, 'y="6"').replace('height="26"', 'height="22"');
    if (t === "zuo") s = '<rect x="2" y="3" width="8" height="8" fill="none" stroke="' + c + '" stroke-width="1"/><rect x="11" y="3" width="8" height="8" fill="none" stroke="' + c + '" stroke-width="1"/><rect x="20" y="3" width="8" height="8" fill="none" stroke="' + c + '" stroke-width="1"/><rect x="2" y="16" width="8" height="8" fill="none" stroke="' + c + '" stroke-width="1"/><rect x="11" y="16" width="8" height="8" fill="none" stroke="' + c + '" stroke-width="1"/><rect x="20" y="16" width="8" height="8" fill="none" stroke="' + c + '" stroke-width="1"/>';
    return s;
  }
  var CUR = [];
  function draw() {
    var box = root.querySelector(".gv-pages"); if (!box) return;
    var need = O.mode === "trace" && O.type !== "zuo" ? chars() : [];
    var p = [load("char-py.js").catch(function () {})];
    if (O.strokes) need.forEach(function (c) { p.push(strokeData(c)); });
    Promise.all(p).then(function () {
      var map = {}; need.forEach(function (c) { map[c] = (window.CHN && CHN[c]) || SD[c] || null; });
      CUR = pagesSVG(map);
      box.innerHTML = CUR.map(function (s, i) { return '<div class="gv-page"><span>Trang ' + (i + 1) + "/" + CUR.length + "</span>" + s.replace(/ width="[\d.]+mm" height="[\d.]+mm"/, "") + "</div>"; }).join("");
      var miss = need.filter(function (c) { return O.strokes && !map[c]; });
      if (miss.length) box.insertAdjacentHTML("afterbegin", '<p class="hc-note">Chưa có dữ liệu thứ tự nét cho: <span lang="zh-Hant-TW">' + E(miss.join(" ")) + "</span> (cần mạng để tải).</p>");
    });
  }
  function printNow() {
    var P = PAPER[O.paper], w = window.open("", "_blank"); if (!w) return;
    w.document.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Giấy luyện viết – XING.G TOCFL</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC&family=Noto+Serif+TC:wght@500&display=swap"><style>@page{size:' + P[0] + "mm " + P[1] + 'mm;margin:0}html,body{margin:0;padding:0}svg{display:block;page-break-after:always}</style></head><body>' + CUR.join("") + "<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){print()},400)})<\/script></body></html>");
    w.document.close();
    try { if (window.XACC) XACC.done("giayviet"); } catch (e) {}
  }

  root.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-gv]"))) { var k = b.getAttribute("data-gv"), v = b.getAttribute("data-v"); O[k] = k === "cell" ? +v : v; save(); renderUI(); return; }
    if ((b = t.closest("[data-gvq]"))) { O.text = b.getAttribute("data-gvq"); save(); renderUI(); return; }
    if (t.closest("[data-gvprint]")) { printNow(); return; }
  });
  var tT;
  root.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.matches("[data-gvtext]")) { O.text = t.value; save(); clearTimeout(tT); tT = setTimeout(draw, 400); }
    if (t.matches("[data-gvfade]")) { O.fade = +t.value; save(); var f = root.querySelector("[data-gvf]"); if (f) f.textContent = O.fade; clearTimeout(tT); tT = setTimeout(draw, 150); }
  });
  root.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.matches("[data-gvc]")) { O[t.getAttribute("data-gvc")] = t.checked; save(); renderUI(); }
    if (t.matches("[data-gvpages]")) { O.pages = +t.value; save(); draw(); }
  });
  var started = false;
  function boot() { if (started) return; started = true; renderUI(); }
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }); io.observe(SEC); } else boot();
})();
