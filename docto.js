/* XING.G — Luyện đọc thành tiếng: học sinh đọc to, máy nhận dạng giọng nói (zh-TW),
   so từng chữ với văn bản gốc, tô đỏ chữ đọc sai và chấm điểm trên thang 100. */
(function () {
  "use strict";
  var root = document.getElementById("docto");
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var HAN = /[㐀-鿿豈-﫿]/;
  var LEVELS = [
    { k: "so", name: "Sơ cấp", sub: "Câu 5–40 chữ" },
    { k: "trung", name: "Trung cấp", sub: "Đoạn văn 50–120 chữ" },
    { k: "cao", name: "Cao cấp", sub: "Đoạn văn 120–300 chữ" },
    { k: "van", name: "Bài văn", sub: "500–900 chữ, đọc từng đoạn" },
    { k: "tu", name: "Tự nhập", sub: "Dán văn bản của bạn" }
  ];
  var ROUND = 6;
  var st = { lv: "so", round: null, item: null, rec: null, recording: false, finals: "", interim: "", result: null, own: "" };
  var BEST = {};
  try { BEST = JSON.parse(localStorage.getItem("xingg-docto") || "{}"); st.lv = BEST._lv || "so"; } catch (e) {}

  /* ---------- tải thư viện / dữ liệu ---------- */
  var loaded = {};
  function load(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src + "?v=1"; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error(src)); }; document.head.appendChild(s); });
    return loaded[src];
  }
  var POOLS = {};
  function okText(t) { return t && !/[0-9A-Za-z０-９]/.test(t) && (t.match(/[㐀-鿿]/g) || []).length >= 4; }
  function chunks(p, max) {
    var parts = p.match(/[^。！？；]+[。！？；」』]*/g) || [p], out = [], cur = "";
    parts.forEach(function (s) { if ((cur + s).length > max && cur) { out.push(cur); cur = s; } else cur += s; });
    if (cur) out.push(cur);
    return out;
  }
  function sentences(p) { return p.match(/[^。！？]+[。！？」』]*/g) || [p]; }
  function pool(lv) {
    if (POOLS[lv]) return Promise.resolve(POOLS[lv]);
    var add = function (out, t, src, min, max) { var n = hanLen(t); if (okText(t) && n >= min && n <= max) out.push({ t: t.trim(), vi: "", src: src }); };
    if (lv === "so") return Promise.all([load("chuhan-data.js"), load("docto-van.js")]).then(function () {
      var out = [];
      window.CHUHAN.forEach(function (b) { b.ls.forEach(function (l) { l.cs.forEach(function (c) { if (c.ex && okText(c.ex[0])) out.push({ t: c.ex[0], vi: c.ex[2] || "", src: "Câu chuyện chữ Hán, Tập " + b.b }); }); }); });
      // câu dài hơn lấy từ các bài văn sơ cấp (1–2 câu, tối đa khoảng 40 chữ)
      (window.DOCTOVAN || []).forEach(function (e) { if (e.lv !== "so") return; e.p.forEach(function (p) { chunks(p, 45).forEach(function (c) { add(out, c, "Bài văn sơ cấp: " + e.t, 12, 42); }); }); });
      return (POOLS.so = out);
    });
    if (lv === "trung") return Promise.all([load("docto-van.js"), load("vanhoa-data.js")]).then(function () {
      var out = [];
      (window.DOCTOVAN || []).forEach(function (e) { if (e.lv === "cao") return; e.p.forEach(function (p) { add(out, p, "Bài văn " + (e.lv === "so" ? "sơ cấp" : "trung cấp") + ": " + e.t, 50, 125); chunks(p, 80).forEach(function (c) { add(out, c, "Bài văn " + (e.lv === "so" ? "sơ cấp" : "trung cấp") + ": " + e.t, 50, 125); }); }); });
      (window.VANHOA || []).forEach(function (l) { l.p.forEach(function (p) { chunks(p, 90).forEach(function (c) { add(out, c, "Văn hóa Đài Loan, bài " + l.n + ": " + l.t, 50, 110); }); }); });
      var seen = {}; out = out.filter(function (x) { if (seen[x.t]) return false; seen[x.t] = 1; return true; });
      return (POOLS.trung = out);
    });
    if (lv === "cao") return Promise.all([load("docto-van.js"), load("vanhoa-data.js"), load("dochieu-data.js"), load("chudec1-data.js")]).then(function () {
      var out = [];
      [["VANHOA", "Văn hóa Đài Loan"], ["DOCHIEU", "Đọc hiểu nâng cao"], ["CHUDEC1", "Đọc hiểu và ngữ pháp C1"]].forEach(function (d) {
        (window[d[0]] || []).forEach(function (l) {
          var src = d[1] + ", bài " + l.n + ": " + l.t;
          l.p.forEach(function (p, i) {
            if (hanLen(p) <= 300) add(out, p, src, 120, 300); else chunks(p, 260).forEach(function (c) { add(out, c, src, 120, 300); });
            // ghép hai đoạn liền nhau thành đoạn dài 220–300 chữ
            if (l.p[i + 1]) add(out, p + "\n" + l.p[i + 1], src, 220, 300);
          });
        });
      });
      (window.DOCTOVAN || []).forEach(function (e) { if (e.lv === "cao") e.p.forEach(function (p, i) { add(out, p, "Bài văn cao cấp: " + e.t, 120, 300); if (e.p[i + 1]) add(out, p + "\n" + e.p[i + 1], "Bài văn cao cấp: " + e.t, 220, 300); }); });
      return (POOLS.cao = out);
    });
    return Promise.resolve([]);
  }

  /* ---------- phát âm mẫu ---------- */
  var voice = null;
  function say(t, rate) {
    if (!("speechSynthesis" in window)) return;
    if (!voice) { var vs = speechSynthesis.getVoices(); voice = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
    speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = rate || 0.85; if (voice) u.voice = voice; speechSynthesis.speak(u);
  }
  var SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';

  /* ---------- giao diện ---------- */
  function render() {
    $(".dt-lv").innerHTML = LEVELS.map(function (l) { return '<button type="button" class="hc-band" data-dtlv="' + l.k + '" aria-pressed="' + (st.lv === l.k) + '"><b>' + l.name + "</b><span>" + l.sub + "</span></button>"; }).join("");
    var b = $(".dt-body");
    if (!SR) {
      b.innerHTML = '<div class="dt-warn"><b>Trình duyệt này chưa hỗ trợ nhận dạng giọng nói.</b><p>Bạn hãy mở web bằng <b>Google Chrome</b> hoặc <b>Microsoft Edge</b> trên máy tính, <b>Chrome</b> trên Android, hoặc <b>Safari</b> trên iPhone/iPad. Firefox hiện chưa dùng được chức năng này.</p></div>';
      return;
    }
    if (st.lv === "tu" && !st.item) {
      b.innerHTML = '<div class="dt-card"><label class="dt-own"><span>Dán hoặc gõ đoạn văn tiếng Trung (chữ phồn thể hoặc giản thể, tối đa 200 chữ)</span><textarea data-dtown maxlength="400" placeholder="例如：我每天早上搭捷運去學校。">' + esc(st.own) + '</textarea></label><div class="ch-nav"><button type="button" class="sx-btn pri" data-dtuse>Dùng đoạn này</button></div><p class="dt-note">Văn bản chỉ dùng trên máy của bạn, không gửi đi đâu.</p></div>';
      return;
    }
    if (st.lv === "van" && !st.item) { renderEssays(); return; }
    if (!st.item) { b.innerHTML = '<p class="sx-note">Đang chuẩn bị bài đọc…</p>'; pick(); return; }
    var it = st.item, r = st.result;
    var textHtml = r ? r.html : esc(it.t);
    b.innerHTML = '<div class="dt-card' + (st.recording ? " rec" : "") + '">' +
      (st.round && st.lv !== "tu" ? '<div class="dt-prog"><span>' + (st.round.essay ? "Đoạn " : "Câu ") + (st.round.k + 1) + " / " + st.round.items.length + '</span><i>' + st.round.items.map(function (x, i) { var sc = st.round.scores[i]; return '<em class="' + (i === st.round.k ? "cur" : sc == null ? "" : sc >= 75 ? "hi" : sc >= 50 ? "md" : "lo") + '"></em>'; }).join("") + '</i><small>' + (st.round.essay ? esc(st.round.essay.t) : "Câu sau khó hơn câu trước") + "</small></div>" : "") +
      '<div class="dt-src"><small>' + esc(it.src || "Văn bản của bạn") + "</small>" + (BEST[key(it.t)] != null ? '<small class="dt-best">Điểm cao nhất: ' + BEST[key(it.t)] + "</small>" : "") + "</div>" +
      '<p class="dt-text" lang="zh-Hant">' + textHtml + "</p>" +
      (it.vi && !st.recording ? '<p class="dt-vi">' + esc(it.vi) + "</p>" : "") +
      (st.recording ? '<p class="dt-live"><span class="dt-dot"></span>Đang nghe… <em lang="zh-Hant">' + esc(st.finals + st.interim) + "</em></p>" : "") +
      '<div class="dt-btns">' +
      (st.recording ? '<button type="button" class="sx-btn pri dt-mic on" data-dtstop>⏹ Đọc xong</button>'
        : '<button type="button" class="sx-btn pri dt-mic" data-dtstart>🎙 ' + (r ? "Đọc lại" : "Bắt đầu đọc") + "</button>" +
          '<button type="button" class="sx-btn" data-dtsay>' + SPK + " Nghe mẫu</button>" +
          (st.lv === "tu" ? '<button type="button" class="sx-btn" data-dtnext>✎ Nhập đoạn khác</button>' : r ? '<button type="button" class="sx-btn pri dt-go" data-dtgo>' + (st.round.k + 1 < st.round.items.length ? (st.round.essay ? "Đoạn tiếp →" : "Câu tiếp →") : "Xem tổng kết") + "</button>" : '<button type="button" class="sx-btn" data-dtgo>' + (st.round.essay ? "Bỏ qua đoạn này" : "Bỏ qua câu này") + "</button>")) +
      "</div></div>" + (r ? resultHtml(r) : '<p class="dt-note">Bấm 🎙, đọc to và rõ ràng cả đoạn, rồi bấm ⏹ Đọc xong. Lần đầu dùng, trình duyệt sẽ hỏi quyền dùng micro, bạn bấm Cho phép.</p>');
  }
  function resultHtml(r) {
    var cls = r.score >= 90 ? "a" : r.score >= 75 ? "b" : r.score >= 50 ? "c" : "d";
    var msg = r.score >= 90 ? "Xuất sắc! Phát âm rất chuẩn." : r.score >= 75 ? "Tốt lắm! Chỉ còn vài chữ cần chỉnh." : r.score >= 50 ? "Khá. Hãy nghe mẫu và luyện lại các chữ màu đỏ." : r.heard ? "Cần luyện thêm. Đọc chậm, rõ từng chữ rồi thử lại nhé." : "Máy chưa nghe được gì. Kiểm tra micro rồi đọc to hơn nhé.";
    var wrong = r.marks.filter(function (m) { return m.s !== "ok"; });
    return '<div class="dt-res">' +
      '<div class="dt-score s-' + cls + '" style="--p:' + r.score + '"><b>' + r.score + "</b><small>/100</small></div>" +
      '<div class="dt-sum"><p class="dt-msg">' + msg + "</p><ul>" +
      "<li><span class=\"ok\">●</span> Đọc đúng: <b>" + r.ok + "/" + r.total + "</b> chữ</li>" +
      "<li><span class=\"no\">●</span> Đọc sai: <b>" + r.sub + "</b>, bỏ sót: <b>" + r.del + "</b>" + (r.ins ? ", đọc thừa: <b>" + r.ins + "</b>" : "") + "</li></ul>" +
      '<p class="dt-heard"><small>Máy nghe được:</small> <span lang="zh-Hant">' + (r.heard ? esc(r.heard) : "(không có)") + "</span></p></div>" +
      (wrong.length ? '<div class="dt-wrong"><small>Chữ cần luyện lại (bấm để nghe)</small><div>' + wrong.slice(0, 40).map(function (m) {
        return '<button type="button" class="dt-wc" data-dtsayw="' + esc(m.w) + '" title="' + (m.s === "del" ? "Bỏ sót" : "Máy nghe thành: " + esc(m.h)) + '"><b lang="zh-Hant">' + esc(m.c) + "</b>" + (m.s === "sub" ? '<small lang="zh-Hant">→ ' + esc(m.h) + "</small>" : "<small>bỏ sót</small>") + "</button>";
      }).join("") + "</div></div>" : "") + "</div>";
  }
  function key(t) { return "t" + Array.prototype.reduce.call(t, function (h, c) { return (h * 31 + c.charCodeAt(0)) >>> 0; }, 7); }
  function hanLen(t) { return (t.match(/[\u3400-\u9fff]/g) || []).length; }
  function pick() {
    pool(st.lv).then(function (P) {
      if (!P.length) { $(".dt-body").innerHTML = '<p class="sx-note">Chưa tải được bài đọc. Bạn tải lại trang thử nhé.</p>'; return; }
      // mỗi vị trí trong lượt có một khung độ dài riêng: câu sau dài và khó hơn câu trước
      var RANGES = {
        so: [[5, 8], [8, 12], [12, 18], [18, 25], [25, 33], [33, 42]],
        trung: [[50, 60], [60, 70], [70, 80], [80, 92], [92, 108], [108, 125]],
        cao: [[120, 140], [140, 165], [165, 190], [190, 220], [220, 260], [260, 300]]
      }[st.lv];
      var items = [], seen = {};
      RANGES.forEach(function (rg) {
        var mid = (rg[0] + rg[1]) / 2;
        var cand = P.filter(function (x) { var n = hanLen(x.t); return n >= rg[0] && n <= rg[1] && !seen[x.t]; });
        if (!cand.length) cand = P.filter(function (x) { return !seen[x.t]; }).sort(function (a, b) { return Math.abs(hanLen(a.t) - mid) - Math.abs(hanLen(b.t) - mid); }).slice(0, 5);
        var it = cand[Math.floor(Math.random() * cand.length)];
        seen[it.t] = 1; items.push(it);
      });
      items.sort(function (a, b) { return hanLen(a.t) - hanLen(b.t); });
      st.round = { items: items, k: 0, scores: [], html: [] };
      st.item = items[0]; st.result = null; render();
    }).catch(function () { $(".dt-body").innerHTML = '<p class="sx-note">Chưa tải được bài đọc. Kiểm tra mạng rồi tải lại trang nhé.</p>'; });
  }
  function nextItem() {
    var R = st.round; if (!R) return;
    if (st.recording) { st.recording = false; try { st.rec && st.rec.abort(); } catch (e) {} }
    st.recId = (st.recId || 0) + 1;
    if (st.result) { R.scores[R.k] = st.result.score; R.html[R.k] = st.result.html; }
    R.k++;
    if (R.k >= R.items.length) { st.item = null; st.result = null; renderSummary(); return; }
    st.item = R.items[R.k]; st.result = null; render();
    var c = root.querySelector(".dt-card"); if (c && c.getBoundingClientRect().top < 60) c.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  var LVNAME = { so: "Sơ cấp", trung: "Trung cấp", cao: "Cao cấp" };
  function renderEssays() {
    var b = $(".dt-body");
    b.innerHTML = '<p class="sx-note">Đang tải bài văn…</p>';
    load("docto-van.js").then(function () {
      var E = window.DOCTOVAN || [];
      b.innerHTML = '<p class="dt-note">Chọn một bài văn. Bạn đọc lần lượt từng đoạn, máy chấm từng đoạn, hết bài có điểm tổng. Chủ đề lấy theo phần Bài giảng.</p>' +
        ["so", "trung", "cao"].map(function (lv) {
          return '<h4 class="vh-sub">' + LVNAME[lv] + '</h4><div class="dt-essays">' + E.map(function (e, i) {
            if (e.lv !== lv) return "";
            var n = e.p.join("").length, best = BEST["van" + i];
            return '<button type="button" class="dt-essay" data-dtessay="' + i + '"><small>' + esc(e.topic) + '</small><b lang="zh-Hant">' + esc(e.t) + "</b><span>" + esc(e.vi) + '</span><em>' + n + " chữ, " + e.p.length + " đoạn" + (best != null ? ", điểm cao nhất " + best : "") + "</em></button>";
          }).join("") + "</div>";
        }).join("");
    }).catch(function () { b.innerHTML = '<p class="sx-note">Chưa tải được bài văn. Kiểm tra mạng rồi tải lại trang nhé.</p>'; });
  }
  function startEssay(i) {
    var e = window.DOCTOVAN[i];
    var items = e.p.map(function (p, k) { return { t: p, vi: "", src: LVNAME[e.lv] + ", bài văn: " + e.t + " (đoạn " + (k + 1) + "/" + e.p.length + ")" }; });
    st.round = { items: items, k: 0, scores: [], html: [], essay: e, ei: i };
    st.item = items[0]; st.result = null; render();
  }
  function renderEssaySummary() {
    var R = st.round, e = R.essay, wsum = 0, ssum = 0, cnt = 0;
    R.items.forEach(function (it, i) { var sc = R.scores[i]; if (sc == null) return; var w = (it.t.match(/[\u3400-\u9fff]/g) || []).length; wsum += w; ssum += sc * w; cnt++; });
    var avg = wsum ? Math.round(ssum / wsum) : 0, cls = avg >= 90 ? "a" : avg >= 75 ? "b" : avg >= 50 ? "c" : "d";
    if (cnt === R.items.length && (BEST["van" + R.ei] == null || avg > BEST["van" + R.ei])) { BEST["van" + R.ei] = avg; try { localStorage.setItem("xingg-docto", JSON.stringify(BEST)); } catch (x) {} }
    try { if (avg >= 80 && cnt === R.items.length && window.XACC) XACC.done("docto-van" + R.ei); } catch (x) {}
    $(".dt-body").innerHTML = '<div class="dt-res dt-final"><div class="dt-score s-' + cls + '" style="--p:' + avg + '"><b>' + avg + '</b><small>/100</small></div>' +
      '<div class="dt-sum"><p class="dt-msg" lang="zh-Hant">' + esc(e.t) + '</p><p class="dt-note">' + (avg >= 90 ? "Xuất sắc! Bạn đọc cả bài rất chuẩn." : avg >= 75 ? "Tốt lắm! Bạn đọc bài khá chuẩn." : avg >= 50 ? "Khá. Luyện lại các đoạn điểm thấp nhé." : "Cần luyện thêm. Hãy nghe mẫu từng đoạn rồi đọc chậm, rõ từng chữ.") + " Điểm tổng tính theo số chữ của " + cnt + "/" + R.items.length + " đoạn đã đọc.</p></div>" +
      '<div class="dt-essay-full" lang="zh-Hant">' + R.items.map(function (it, i) { var sc = R.scores[i]; return '<p><span class="dt-ps ' + (sc == null ? "na" : sc >= 75 ? "hi" : sc >= 50 ? "md" : "lo") + '">' + (sc == null ? "–" : sc) + "</span>" + (R.html[i] || esc(it.t)) + "</p>"; }).join("") + "</div>" +
      '<div class="ch-nav dt-endnav"><button type="button" class="sx-btn pri" data-dtagain>Đọc lại bài này</button><button type="button" class="sx-btn" data-dtnew>Chọn bài khác</button></div></div>';
  }
  function renderSummary() {
    var R = st.round;
    if (R.essay) return renderEssaySummary();
    var done = R.scores.filter(function (x) { return x != null; });
    var avg = done.length ? Math.round(done.reduce(function (a, b) { return a + b; }, 0) / done.length) : 0;
    var cls = avg >= 90 ? "a" : avg >= 75 ? "b" : avg >= 50 ? "c" : "d";
    try { if (avg >= 80 && window.XACC) XACC.done("docto-" + st.lv); } catch (e) {}
    $(".dt-body").innerHTML = '<div class="dt-res dt-final"><div class="dt-score s-' + cls + '" style="--p:' + avg + '"><b>' + avg + '</b><small>/100</small></div>' +
      '<div class="dt-sum"><p class="dt-msg">' + (avg >= 90 ? "Xuất sắc! Bạn đọc rất chuẩn cả lượt." : avg >= 75 ? "Tốt lắm! Lượt này bạn đọc khá chuẩn." : avg >= 50 ? "Khá. Luyện thêm các câu điểm thấp nhé." : "Cần luyện thêm. Hãy nghe mẫu trước rồi đọc chậm, rõ từng chữ.") + "</p><p class=\"dt-note\">Điểm trung bình " + done.length + "/" + R.items.length + " câu, xếp từ dễ đến khó.</p></div>" +
      '<ol class="dt-list">' + R.items.map(function (it, i) { var sc = R.scores[i]; return '<li><span class="dt-n">' + (i + 1) + '</span><span class="dt-lt" lang="zh-Hant">' + esc(it.t) + '</span><b class="' + (sc == null ? "na" : sc >= 75 ? "hi" : sc >= 50 ? "md" : "lo") + '">' + (sc == null ? "bỏ qua" : sc) + "</b></li>"; }).join("") + "</ol>" +
      '<div class="ch-nav dt-endnav"><button type="button" class="sx-btn pri" data-dtnew>Làm lượt mới</button>' + '<button type="button" class="sx-btn" data-dtup>' + (st.lv === "cao" ? "Thử đọc bài văn →" : "Lên cấp khó hơn →") + "</button>" + "</div></div>";
  }

  /* ---------- ghi âm & nhận dạng ---------- */
  function startRec() {
    if (st.recording) return;
    try { speechSynthesis.cancel(); } catch (e) {}
    st.finals = ""; st.interim = ""; st.result = null; st.recording = true; st.err = ""; st.recId = (st.recId || 0) + 1; st.recItem = st.item;
    // tải sẵn thư viện chấm điểm trong lúc học sinh đọc
    load("opencc-t2cn.js").catch(function () {}); load("pinyin-pro.min.js").catch(function () {});
    var stopAt = Date.now() + 180000;
    function begin() {
      var r = new SR(); st.rec = r;
      r.lang = "zh-TW"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onresult = function (e) {
        var inter = "";
        for (var i = e.resultIndex; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) st.finals += t; else inter += t; }
        st.interim = inter;
        var live = root.querySelector(".dt-live em"); if (live) live.textContent = st.finals + st.interim;
      };
      r.onerror = function (e) {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") { st.err = "mic"; st.recording = false; }
        else if (e.error === "audio-capture") { st.err = "nomic"; st.recording = false; }
        else if (e.error === "network") { st.err = "net"; st.recording = false; }
      };
      r.onend = function () {
        if (st.recording && Date.now() < stopAt) { try { begin(); } catch (x) { finish(); } return; } // tự nghe tiếp khi trình duyệt ngắt vì im lặng
        if (st.err) return showErr();
        finish();
      };
      r.start();
    }
    try { begin(); } catch (e) { st.recording = false; st.err = "start"; return showErr(); }
    render();
  }
  function stopRec() {
    if (!st.recording) return;
    st.recording = false;
    try { st.rec && st.rec.stop(); } catch (e) { finish(); }
    var b = root.querySelector("[data-dtstop]"); if (b) { b.disabled = true; b.textContent = "Đang chấm điểm…"; }
    var id = st.recId; setTimeout(function () { if (id === st.recId && !st.result && !st.recording) finish(); }, 2500);
  }
  function showErr() {
    st.recording = false;
    var m = { mic: "Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ web, cho phép Micro, rồi thử lại.", nomic: "Không tìm thấy micro. Kiểm tra tai nghe hoặc micro của máy rồi thử lại.", net: "Mất kết nối mạng. Nhận dạng giọng nói cần có mạng, bạn thử lại sau nhé.", start: "Không bật được micro. Đóng các tab khác đang dùng micro rồi thử lại." }[st.err] || "Có lỗi xảy ra, bạn thử lại nhé.";
    render();
    var n = root.querySelector(".dt-note"); if (n) { n.className = "dt-warn"; n.textContent = m; }
  }

  /* ---------- chấm điểm ---------- */
  var conv = null, PY = {};
  function norm(c) { if (!conv && window.OpenCC) { try { conv = OpenCC.Converter({ from: "tw", to: "cn" }); } catch (e) { conv = function (x) { return x; }; } } return conv ? conv(c) : c; }
  function py(c) {
    if (PY[c] != null) return PY[c];
    var v = "";
    try { if (window.pinyinPro) v = window.pinyinPro.pinyin(c, { toneType: "num", multiple: true, type: "array" }).join("|"); } catch (e) {}
    return (PY[c] = v);
  }
  function same(a, b) {
    if (a === b) return true;
    if (/[〇零]/.test(a) && /[〇零]/.test(b)) return true;
    var na = norm(a), nb = norm(b);
    if (na === nb) return true;
    // đồng âm (cùng thanh điệu) thì tính là đọc đúng: máy chỉ chọn nhầm chữ viết
    var pa = py(na).split("|"), pb = py(nb).split("|");
    return pa.some(function (x) { return x && pb.indexOf(x) >= 0; });
  }
  function finish() {
    if (st.result) return;
    Promise.all([load("opencc-t2cn.js").catch(function () {}), load("pinyin-pro.min.js").catch(function () {})]).then(grade, grade);
  }
  /* máy nhận dạng hay trả về chữ số (2001年, 30) — đổi sang chữ Hán để so với văn bản */
  var DG = "〇一二三四五六七八九";
  function readNum(n) {
    n = parseInt(n, 10); if (isNaN(n)) return "";
    if (n === 0) return "零";
    var units = ["", "十", "百", "千"], out = "", s = String(n);
    if (n >= 100000000) return s.split("").map(function (d) { return DG[+d]; }).join("");
    if (n >= 10000) { var hi = Math.floor(n / 10000), lo = n % 10000; return readNum(hi) + "萬" + (lo ? (lo < 1000 ? "零" : "") + readNum(lo) : ""); }
    var zero = false;
    for (var i = 0; i < s.length; i++) {
      var d = +s[i], u = units[s.length - 1 - i];
      if (d === 0) { zero = true; continue; }
      if (zero && out) out += "零"; zero = false;
      out += (d === 1 && u === "十" && i === 0 ? "" : DG[d]) + u;
    }
    return out;
  }
  function numToHan(t) {
    return String(t).replace(/(\d+)(?=\s*年)/g, function (m) { return m.length >= 3 ? m.split("").map(function (d) { return DG[+d]; }).join("") : readNum(m); })
      .replace(/\d+(\.\d+)?/g, function (m) { var p = m.split("."); return readNum(p[0]) + (p[1] ? "點" + p[1].split("").map(function (d) { return DG[+d]; }).join("") : ""); })
      .replace(/%/g, "");
  }
  function grade() {
    if (st.result || !st.item || st.item !== st.recItem) return;
    st.recording = false;
    var it = st.item, heard = numToHan((st.finals + st.interim).trim());
    var T = Array.prototype.filter.call(it.t, function (c) { return HAN.test(c); });
    var H = Array.prototype.filter.call(heard, function (c) { return HAN.test(c); });
    var n = T.length, m = H.length, D = [], i, j;
    for (i = 0; i <= n; i++) { D.push(new Array(m + 1)); D[i][0] = i; }
    for (j = 0; j <= m; j++) D[0][j] = j;
    var eq = [];
    for (i = 1; i <= n; i++) { eq[i] = []; for (j = 1; j <= m; j++) { eq[i][j] = same(T[i - 1], H[j - 1]); D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (eq[i][j] ? 0 : 1)); } }
    var marks = new Array(n), ins = 0;
    i = n; j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (eq[i][j] ? 0 : 1)) { marks[i - 1] = eq[i][j] ? { s: "ok" } : { s: "sub", h: H[j - 1] }; i--; j--; }
      else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { marks[i - 1] = { s: "del" }; i--; }
      else { ins++; j--; }
    }
    var ok = 0, sub = 0, del = 0;
    marks.forEach(function (mk, k) { mk.c = T[k]; if (mk.s === "ok") ok++; else if (mk.s === "sub") sub++; else del++; });
    var score = n ? Math.max(0, Math.round((ok - 0.3 * ins) * 100 / n)) : 0;
    score = Math.min(100, score);
    // dựng lại văn bản, tô màu từng chữ; mỗi chữ sai kèm từ chứa nó để nghe
    var k = 0, html = "";
    Array.prototype.forEach.call(it.t, function (c) {
      if (HAN.test(c)) { var mk = marks[k++]; html += '<span class="dt-c ' + mk.s + '"' + (mk.s === "sub" ? ' title="Máy nghe thành: ' + esc(mk.h) + '"' : mk.s === "del" ? ' title="Bỏ sót"' : "") + ">" + esc(c) + "</span>"; }
      else html += esc(c);
    });
    marks.forEach(function (mk, idx) { if (mk.s !== "ok") mk.w = T.slice(Math.max(0, idx - 1), idx + 2).join(""); });
    st.result = { score: score, ok: ok, sub: sub, del: del, ins: ins, total: n, heard: heard, marks: marks, html: html };
    var kk = key(it.t);
    if (BEST[kk] == null || score > BEST[kk]) BEST[kk] = score;
    try { localStorage.setItem("xingg-docto", JSON.stringify(BEST)); } catch (e) {}
    try { if (score >= 80 && window.XACC) XACC.done("docto-" + st.lv); } catch (e) {}
    render();
    var res = root.querySelector(".dt-res"); if (res && res.getBoundingClientRect().top > innerHeight - 80) res.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || !root.contains(t)) return;
    if (t.dataset.dtlv) { if (st.recording) return; st.lv = t.dataset.dtlv; BEST._lv = st.lv; try { localStorage.setItem("xingg-docto", JSON.stringify(BEST)); } catch (x) {} st.item = null; st.round = null; st.result = null; render(); return; }
    if (t.hasAttribute("data-dtstart")) { startRec(); return; }
    if (t.hasAttribute("data-dtstop")) { stopRec(); return; }
    if (t.hasAttribute("data-dtsay")) { say(st.item.t); return; }
    if (t.dataset.dtsayw) { say(t.dataset.dtsayw, 0.7); return; }
    if (t.hasAttribute("data-dtnext")) { st.item = null; st.result = null; render(); return; }
    if (t.hasAttribute("data-dtgo")) { nextItem(); return; }
    if (t.dataset.dtessay != null) { startEssay(+t.dataset.dtessay); return; }
    if (t.hasAttribute("data-dtagain")) { startEssay(st.round.ei); return; }
    if (t.hasAttribute("data-dtnew")) { st.item = null; st.round = null; render(); return; }
    if (t.hasAttribute("data-dtup")) { var order = ["so", "trung", "cao", "van"]; st.lv = order[Math.min(3, order.indexOf(st.lv) + 1)]; st.item = null; st.round = null; render(); return; }
    if (t.hasAttribute("data-dtuse")) {
      var v = (root.querySelector("[data-dtown]").value || "").trim(); st.own = v;
      var cnt = (v.match(/[㐀-鿿]/g) || []).length;
      if (cnt < 2) { var n = root.querySelector(".dt-note"); if (n) { n.className = "dt-warn"; n.textContent = "Bạn nhập ít nhất 2 chữ Hán nhé."; } return; }
      if (cnt > 200) { var n2 = root.querySelector(".dt-note"); if (n2) { n2.className = "dt-warn"; n2.textContent = "Đoạn văn hơi dài, bạn chia thành đoạn dưới 200 chữ nhé."; } return; }
      st.item = { t: v, vi: "", src: "Văn bản của bạn" }; st.result = null; render(); return;
    }
  });
  root.addEventListener("input", function (e) { if (e.target.hasAttribute("data-dtown")) st.own = e.target.value; });
  window.addEventListener("hashchange", function () { if (location.hash !== "#docto" && st.recording) stopRec(); });

  var started = false;
  function startUI() { if (started) return; started = true; render(); }
  if (location.hash === "#docto") startUI();
  window.addEventListener("hashchange", function () { if (location.hash === "#docto") startUI(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) startUI(); }).observe(root);
})();
