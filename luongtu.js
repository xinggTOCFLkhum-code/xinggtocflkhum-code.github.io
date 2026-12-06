/* XING.G — Tra lượng từ: tìm theo danh từ (chữ Hán, pinyin không dấu, nghĩa Việt) hoặc theo lượng từ,
   nhóm theo chủ đề, luyện tập chọn lượng từ, bảng khác biệt Đài Loan (phồn thể) và Đại lục (giản thể). */
(function () {
  "use strict";
  var SEC = document.getElementById("luongtu");
  if (!SEC) return;
  var root = SEC.querySelector(".lt-root");
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function strip(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/ü/g, "v").replace(/[\s'’]/g, "").toLowerCase(); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var VOICE = null;
  function pv() { if (!("speechSynthesis" in window)) return; var vs = speechSynthesis.getVoices(); VOICE = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
  if ("speechSynthesis" in window) { pv(); try { speechSynthesis.addEventListener("voiceschanged", pv); } catch (e) {} }
  function say(t) { if (!("speechSynthesis" in window)) return; try { speechSynthesis.cancel(); } catch (e) {} var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = 0.8; if (VOICE) u.voice = VOICE; setTimeout(function () { speechSynthesis.speak(u); }, 30); }

  var D = null, S = { g: "", q: "", tab: "tra" }, Q = null;
  function tabs() { return '<div class="ot-tabs" role="tablist">' + [["tra", "🔎 Tra lượng từ"], ["luyen", "✏️ Luyện tập"], ["khac", "🇹🇼 Đài Loan và Đại lục"]].map(function (t) { return '<button type="button" role="tab" data-ltt="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>"; }
  function render() { if (S.tab === "luyen") renderQuiz(); else if (S.tab === "khac") renderDiff(); else renderFind(); }

  function nounChip(m, n) {
    return '<button type="button" class="lt-n" data-say="' + E(n[3]) + '"><b lang="zh-Hant-TW">' + E(n[3]) + "</b><span>" + E(n[4]) + "</span><small>" + E(n[2]) + "</small>" + (n[5] ? '<em title="Cách dùng phổ biến ở Đài Loan">Đài Loan</em>' : "") + "</button>";
  }
  function mwCard(m) {
    return '<article class="lt-card" id="lt-' + E(m[0]) + '"><header><button type="button" class="lt-mw" data-say="' + E(m[0]) + '" lang="zh-Hant-TW">' + E(m[0]) + '</button><div><b>' + E(m[1]) + "</b><span>" + E(m[3]) + "</span></div></header><p>" + E(m[4]) + '</p><div class="lt-ns">' + m[5].map(function (n) { return nounChip(m, n); }).join("") + "</div></article>";
  }
  function renderFind() {
    var q = S.q.trim(), qs = strip(q), list = D.m, hits = null;
    if (q) {
      var han = /[㐀-鿿]/.test(q);
      hits = [];
      D.m.forEach(function (m) {
        var mwHit = han ? m[0] === q : (strip(m[1]) === qs);
        var ns = m[5].filter(function (n) { return han ? n[0].indexOf(q) >= 0 || n[3].indexOf(q) >= 0 : (strip(n[1]).indexOf(qs) === 0 || strip(n[2]).indexOf(qs) >= 0); });
        if (mwHit || strip(m[3]).indexOf(qs) >= 0 && !han && qs.length > 2) hits.push([m, m[5], true]);
        else if (ns.length) hits.push([m, ns, false]);
      });
    } else if (S.g) list = D.m.filter(function (m) { return m[2] === S.g; });
    root.innerHTML = tabs() +
      '<div class="lt-tools"><label class="search"><span class="sr">Tìm</span><input data-ltq type="search" value="' + E(q) + '" placeholder="Nhập danh từ hoặc lượng từ: 狗, gou, con chó, 張, xe…" autocomplete="off"></label></div>' +
      (q ? "" : '<div class="ko-chips" role="group" aria-label="Nhóm">' + '<button type="button" class="ko-chip" data-ltg="" aria-pressed="' + (!S.g) + '">Tất cả ' + D.m.length + " lượng từ</button>" + D.g.map(function (g) { return '<button type="button" class="ko-chip" data-ltg="' + g[0] + '" aria-pressed="' + (S.g === g[0]) + '">' + E(g[1]) + "</button>"; }).join("") + "</div>") +
      (q ? (hits.length ? '<p class="hc-note">Tìm thấy ' + hits.length + " lượng từ phù hợp với “" + E(q) + "”. Nếu danh từ không có lượng từ riêng, hãy dùng <b lang=\"zh-Hant-TW\">個</b>.</p>" + '<div class="lt-grid">' + hits.map(function (h) { var m = h[0]; return '<article class="lt-card"><header><button type="button" class="lt-mw" data-say="' + E(m[0]) + '" lang="zh-Hant-TW">' + E(m[0]) + '</button><div><b>' + E(m[1]) + "</b><span>" + E(m[3]) + "</span></div></header><p>" + E(m[4]) + '</p><div class="lt-ns">' + h[1].map(function (n) { return nounChip(m, n); }).join("") + "</div></article>"; }).join("") + "</div>" : '<p class="vempty">Chưa có “' + E(q) + "” trong bảng. Danh từ không có lượng từ riêng thường dùng <b lang=\"zh-Hant-TW\">個</b>: 一個" + (/[㐀-鿿]/.test(q) ? E(q) : "…") + ".</p>")
        : '<div class="lt-grid">' + list.map(mwCard).join("") + "</div>") +
      '<details class="ot-how"><summary>Ghi nhớ khi dùng lượng từ</summary><ul class="a1-dl"><li>Cấu trúc: <b>số / 這 / 那 / 哪 / 幾 / 每 + lượng từ + danh từ</b>: 這本書, 三張票, 每個人.</li><li><b>兩</b> dùng trước lượng từ (兩個人, 兩本書), không nói 二個人. 二 dùng khi đếm số: 二十, 第二.</li><li><b>位</b> lịch sự hơn 個, dùng cho người khác: 這位老師; không nói 我是一位老師.</li><li>Lượng từ chỉ thời gian: 一個月, 一個星期 cần 個; nhưng 一天, 一年 không cần lượng từ.</li><li>Nhãn <em class="lt-tw">Đài Loan</em> đánh dấu cách nói phổ biến ở Đài Loan, có thể khác Đại lục. Xem thêm tab “Đài Loan và Đại lục”.</li></ul></details>';
  }
  function renderQuiz() {
    if (!Q) Q = { n: 0, ok: 0, cur: null };
    var pool = []; D.m.forEach(function (m) { if (m[2] !== "dl") m[5].forEach(function (n) { pool.push([m, n]); }); });
    var it = pool[Math.floor(Math.random() * pool.length)], m = it[0], n = it[1];
    var valid = D.m.filter(function (x) { return x[5].some(function (y) { return y[0] === n[0]; }); }).map(function (x) { return x[0]; });
    var opts = [m[0]]; shuf(D.m).forEach(function (x) { if (opts.length < 4 && valid.indexOf(x[0]) < 0 && x[2] !== "dl") opts.push(x[0]); });
    opts = shuf(opts);
    Q.cur = { m: m, n: n, ans: null, valid: valid };
    root.innerHTML = tabs() + '<div class="a1-quiz"><p class="tt-lead">Chọn lượng từ đúng điền vào chỗ trống.</p><p class="tt-stem" lang="zh-Hant-TW">一＿＿' + E(n[0]) + ' <small class="lt-qvi">(' + E(n[2]) + ')</small></p><div class="a1-opts four">' + opts.map(function (o, k) { return '<button type="button" class="tt-o" data-lta="' + E(o) + '"><span>' + "ABCD"[k] + '</span><b lang="zh-Hant-TW">' + E(o) + "</b></button>"; }).join("") + '</div><div class="a1-fb"></div><p class="a1-score">Đúng <b>' + Q.ok + "</b>/" + Q.n + "</p></div>";
  }
  function answerQuiz(o, btn) {
    var c = Q.cur; if (c.ans != null) return;
    c.ans = o; Q.n++; var ok = c.valid.indexOf(o) >= 0; if (ok) Q.ok++;
    root.querySelectorAll("[data-lta]").forEach(function (b) { var v = b.getAttribute("data-lta"); b.classList.toggle("right", c.valid.indexOf(v) >= 0); b.classList.toggle("wrong", b === btn && !ok); b.disabled = true; });
    var m = c.m, n = c.n;
    root.querySelector(".a1-fb").innerHTML = (ok ? "✓ Chính xác! " : "✗ Đáp án: ") + '<b lang="zh-Hant-TW">' + E(n[3]) + "</b> " + E(n[4]) + " (" + E(m[3]) + ")" + (n[5] ? ", cách nói phổ biến ở Đài Loan" : "") + '<div class="ot-bar"><button type="button" class="btn" data-ltnext>Câu tiếp →</button><button type="button" class="btn-s" data-say="' + E(n[3]) + '">🔊 Nghe</button></div>';
    root.querySelector(".a1-score").innerHTML = "Đúng <b>" + Q.ok + "</b>/" + Q.n;
    if (Q.n % 10 === 0 && Q.ok / Q.n >= 0.8) { try { if (window.XACC) XACC.done("luongtu-" + Q.n); } catch (e) {} }
  }
  function renderDiff() {
    root.innerHTML = tabs() +
      '<p class="hc-note">Đề TOCFL theo cách dùng ở Đài Loan. Bảng dưới là những chỗ người học giản thể hay nhầm: có khi khác chữ (phồn thể và giản thể), có khi khác hẳn lượng từ. Đây là cách nói thường gặp, không phải quy tắc tuyệt đối.</p>' +
      '<div class="a1-dtbl"><table class="lt-dt"><thead><tr><th>Đài Loan (phồn thể)</th><th>Đại lục (giản thể)</th><th>Ghi chú</th></tr></thead><tbody>' + D.diff.map(function (r) { return '<tr><td lang="zh-Hant-TW"><button type="button" class="a1-dw" data-say="' + E(r[0].split(" / ")[0].replace(/\s*\(.*\)/, "")) + '">' + E(r[0]) + '</button></td><td lang="zh-Hans">' + E(r[1]) + "</td><td>" + E(r[2]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="lt-cmp"><div><h4>Khác chữ viết</h4><p>Cùng lượng từ nhưng giản thể rút gọn nét: 個→个, 隻→只, 條→条, 張→张, 雙→双, 輛→辆, 臺/台→台, 間→间, 顆→颗, 頭→头, 塊→块, 層→层, 棟→栋, 項→项, 齣→出.</p></div><div><h4>Khác cách dùng</h4><p>Đài Loan dùng 顆, 間, 台, 支, 則 rộng hơn; Đại lục hay dùng 个, 家, 辆, 部, 条. Khi làm đề TOCFL, ưu tiên cách nói Đài Loan.</p></div><div><h4>Khác cách đọc</h4><p>個 ở Đài Loan đọc nhẹ <b>ge</b> (一個 yí ge); 一 trước lượng từ thanh 4 đọc <b>yí</b>, trước thanh 1, 2, 3 đọc <b>yì</b>, giống nhau ở hai nơi.</p></div></div>';
  }

  root.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-ltt]"))) { S.tab = b.getAttribute("data-ltt"); render(); return; }
    if ((b = t.closest("[data-ltg]"))) { S.g = b.getAttribute("data-ltg"); renderFind(); return; }
    if ((b = t.closest("[data-say]"))) { say(b.getAttribute("data-say")); return; }
    if ((b = t.closest("[data-lta]"))) { answerQuiz(b.getAttribute("data-lta"), b); return; }
    if (t.closest("[data-ltnext]")) { renderQuiz(); return; }
  });
  var qT;
  root.addEventListener("input", function (ev) {
    if (!ev.target.matches("[data-ltq]")) return;
    S.q = ev.target.value; clearTimeout(qT);
    qT = setTimeout(function () { var pos = ev.target.selectionStart; renderFind(); var inp = root.querySelector("[data-ltq]"); inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (e) {} }, 220);
  });
  function boot() {
    var s = document.createElement("script"); s.src = "luongtu-data.js?v=1";
    s.onload = function () { D = window.LUONGTU; render(); };
    s.onerror = function () { root.innerHTML = '<p class="vl-load">Không tải được dữ liệu.</p>'; };
    document.head.appendChild(s);
  }
  root.innerHTML = '<p class="vl-load">Đang tải…</p>';
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }); io.observe(SEC); } else boot();
})();
