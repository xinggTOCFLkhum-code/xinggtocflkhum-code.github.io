/* XING.G Luyện viết đoạn văn + chấm ngữ pháp (mục 4.8).
   60 đề A1–C2 (vietbai-data.js). Chấm bằng AI qua Google Apps Script (action wgrade).
   Band A, B miễn phí; Band C cho tài khoản Pro. Lưu lịch sử trên máy chủ. */
(function () {
  "use strict";
  var SEC = document.getElementById("vietbai");
  if (!SEC) return;
  var root = SEC.querySelector(".vb-root");
  var D = null, ME = null, HIST = null, cur = { lv: "A1", no: 0, view: "list" }, busy = false;
  var CRIT = [["grammar", 30, "Ngữ pháp đúng theo cấp độ", "文法"], ["vocab", 25, "Từ vựng, dùng từ đúng ngữ cảnh", "詞彙"], ["content", 20, "Nội dung đúng đề, đủ ý", "內容"], ["structure", 15, "Bố cục mạch lạc, từ nối", "結構"], ["form", 10, "Độ dài, chữ viết, dấu câu", "格式"]];

  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function han(t) { var m = String(t || "").match(/[㐀-鿿豈-﫿]/g); return m ? m.length : 0; }
  function user() { return window.XACC && XACC.user; }
  function api(a, d) { if (!window.XACC || !XACC.api) return Promise.reject(new Error("Web chưa kết nối máy chủ tài khoản.")); return XACC.api(a, Object.assign({ token: (user() || {}).token }, d || {})); }
  function topic(lv, no) { return D.topics[lv][no - 1]; }
  function band(lv) { return lv.charAt(0); }
  function dkey(lv, no) { return "xingg-vb-" + ((user() || {}).u || "x") + "-" + lv + "-" + no; }
  function lsg(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function lss(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
  function gradeCls(s) { return s >= 90 ? "g4" : s >= 75 ? "g3" : s >= 60 ? "g2" : "g1"; }
  function gradeName(s) { return s >= 90 ? "Xuất sắc" : s >= 75 ? "Tốt" : s >= 60 ? "Đạt" : "Cần luyện thêm"; }
  function fmtT(t) { var d = new Date(t); function p(n) { return n < 10 ? "0" + n : n; } return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes()); }
  var VOICE = null;
  function pv() { try { var vs = speechSynthesis.getVoices(); VOICE = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; } catch (e) {} }
  if ("speechSynthesis" in window) { pv(); try { speechSynthesis.addEventListener("voiceschanged", pv); } catch (e) {} }
  function say(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; if (VOICE) u.voice = VOICE; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {} }

  function css() {
    if (document.getElementById("vb-css")) return;
    var s = document.createElement("style"); s.id = "vb-css";
    s.textContent = [
      ".vb-root{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}",
      ".vb-tabs{display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
      ".vb-tab{appearance:none;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer;display:inline-flex;gap:6px;align-items:center}",
      ".vb-tab[aria-selected=true]{background:var(--brand);border-color:var(--brand);color:var(--on-brand)}",
      ".vb-tab small{font-weight:600;font-size:11px;opacity:.8}",
      ".vb-sp{flex:1}",
      ".vb-chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;padding:5px 10px;border-radius:999px;background:var(--jade-soft);color:var(--ink)}",
      ".vb-card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:16px;display:grid;gap:12px}",
      ".vb-lvhead{display:flex;flex-wrap:wrap;gap:10px;align-items:baseline}",
      ".vb-lvhead h3{margin:0;font-size:22px}",
      ".vb-muted{color:var(--muted);font-size:14px}",
      ".vb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}",
      ".vb-tp{appearance:none;text-align:left;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:14px;padding:12px 14px;font:inherit;cursor:pointer;display:grid;gap:4px;position:relative;transition:border-color .15s,transform .15s}",
      ".vb-tp:hover,.vb-tp:focus-visible{border-color:var(--brand);transform:translateY(-2px)}",
      ".vb-tp .no{font-size:12px;font-weight:800;color:var(--brand)}",
      ".vb-tp .zh{font-family:var(--f-han);font-size:19px;font-weight:800;line-height:1.35}",
      ".vb-tp .vi{font-size:13px;color:var(--muted)}",
      ".vb-tp .len{font-size:12px;color:var(--muted)}",
      ".vb-tp .best{position:absolute;top:10px;right:10px;font-size:12px;font-weight:800;border-radius:999px;padding:2px 8px}",
      ".vb-tp .lock{position:absolute;top:10px;right:10px;font-size:14px}",
      ".g4{background:#dcfce7;color:#14532d}.g3{background:#dbeafe;color:#1e3a8a}.g2{background:#fef3c7;color:#78350f}.g1{background:#fee2e2;color:#7f1d1d}",
      ".vb-diff{height:5px;border-radius:9px;background:var(--line);overflow:hidden}.vb-diff i{display:block;height:100%;background:var(--brand)}",
      ".vb-back{appearance:none;border:0;background:none;color:var(--brand);font:inherit;font-weight:700;cursor:pointer;padding:0;justify-self:start}",
      ".vb-title{font-family:var(--f-han);font-size:clamp(22px,4vw,28px);font-weight:900;margin:0;line-height:1.3}",
      ".vb-q{margin:0;padding-left:20px;display:grid;gap:6px}",
      ".vb-q li .zh{font-family:var(--f-han);font-size:17px}",
      ".vb-q li .vi{display:block;font-size:13px;color:var(--muted)}",
      ".vb-help{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}",
      ".vb-box{border:1px dashed var(--line);border-radius:12px;padding:10px 12px;display:grid;gap:8px;align-content:start}",
      ".vb-box h4{margin:0;font-size:14px}",
      ".vb-words{display:flex;flex-wrap:wrap;gap:6px}",
      ".vb-w{appearance:none;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;padding:5px 9px;font:inherit;cursor:pointer;display:grid;text-align:center;line-height:1.2}",
      ".vb-w b{font-family:var(--f-han);font-size:16px}",
      ".vb-w small{font-size:11px;color:var(--muted)}",
      ".vb-w:hover{border-color:var(--brand)}",
      ".vb-g{font-size:14px;line-height:1.5}.vb-g b{font-family:var(--f-han);font-size:15px}",
      ".vb-ta{width:100%;box-sizing:border-box;min-height:260px;resize:vertical;border:2px solid var(--line);border-radius:14px;padding:14px;font-family:var(--f-han);font-size:18px;line-height:1.9;background:var(--surface);color:var(--ink)}",
      ".vb-ta:focus{outline:none;border-color:var(--brand)}",
      ".vb-count{display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:14px}",
      ".vb-count b{font-size:18px}",
      ".vb-bar{flex:1;min-width:140px;height:8px;border-radius:9px;background:var(--line);position:relative;overflow:hidden}",
      ".vb-bar i{position:absolute;left:0;top:0;bottom:0;background:#f59e0b;transition:width .2s}",
      ".vb-bar.ok i{background:#16a34a}.vb-bar.over i{background:#dc2626}",
      ".vb-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
      ".vb-btn{appearance:none;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer}",
      ".vb-btn.pri{background:var(--brand);border-color:var(--brand);color:var(--on-brand)}",
      ".vb-btn:disabled{opacity:.5;cursor:not-allowed}",
      ".vb-note{border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.55;background:var(--jade-soft)}",
      ".vb-note.warn{background:#fff4e5;color:#7a4300}",
      ".vb-note.err{background:#fde8e8;color:#8a1c1c}",
      "html.dark .vb-note.warn,[data-theme=dark] .vb-note.warn{background:#3a2a10;color:#ffd79a}",
      "html.dark .vb-note.err,[data-theme=dark] .vb-note.err{background:#3a1414;color:#ffb4b4}",
      ".vb-wait{display:grid;justify-items:center;gap:10px;padding:30px 10px;text-align:center}",
      ".vb-spin{width:42px;height:42px;border-radius:50%;border:4px solid var(--line);border-top-color:var(--brand);animation:vbSp 1s linear infinite}",
      "@keyframes vbSp{to{transform:rotate(360deg)}}",
      ".vb-score{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center}",
      ".vb-ring{width:128px;height:128px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--line) 0);position:relative}",
      ".vb-ring:before{content:'';position:absolute;inset:11px;border-radius:50%;background:var(--surface)}",
      ".vb-ring b{position:relative;font-size:38px;font-weight:900;line-height:1}",
      ".vb-ring small{position:relative;display:block;font-size:12px;color:var(--muted);text-align:center}",
      ".vb-badge{display:inline-block;font-weight:800;border-radius:999px;padding:4px 12px;font-size:15px}",
      ".vb-crit{display:grid;gap:8px}",
      ".vb-crit div{display:grid;grid-template-columns:minmax(150px,1fr) 2fr 56px;gap:8px;align-items:center;font-size:14px}",
      ".vb-crit .tr{height:10px;border-radius:9px;background:var(--line);overflow:hidden}.vb-crit .tr i{display:block;height:100%;border-radius:9px}",
      ".vb-crit .n{text-align:right;font-weight:800}",
      ".vb-essay{font-family:var(--f-han);font-size:17px;line-height:2;white-space:pre-wrap;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--bg)}",
      ".vb-essay mark.e{background:rgba(220,38,38,.18);border-bottom:2px solid #dc2626;color:inherit;border-radius:3px}",
      ".vb-essay mark.w{background:rgba(245,158,11,.25);border-bottom:2px solid #d97706;color:inherit;border-radius:3px}",
      ".vb-essay mark.u{background:rgba(37,99,235,.14);border-bottom:2px dashed #2563eb;color:inherit;border-radius:3px}",
      ".vb-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--muted)}.vb-leg span:before{content:'';display:inline-block;width:12px;height:8px;margin-right:4px;border-radius:2px;background:var(--c)}",
      ".vb-items{display:grid;gap:8px}",
      ".vb-it{border:1px solid var(--line);border-left:4px solid var(--c,#dc2626);border-radius:10px;padding:8px 12px;display:grid;gap:3px;font-size:14px;line-height:1.55}",
      ".vb-it .o{font-family:var(--f-han);font-size:16px;text-decoration:line-through;text-decoration-color:#dc2626;color:var(--muted)}",
      ".vb-it .f{font-family:var(--f-han);font-size:17px;font-weight:700;color:var(--ok)}",
      ".vb-it .f:before{content:'→ ';color:var(--muted);font-weight:400}",
      ".vb-it .o.keep{text-decoration:none}",
      ".vb-sec h4{margin:4px 0 8px;font-size:16px}",
      ".vb-sec h4 small{color:var(--muted);font-weight:600}",
      ".vb-nw{display:flex;flex-wrap:wrap;gap:8px}",
      ".vb-nw button{appearance:none;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:6px 10px;font:inherit;cursor:pointer;text-align:left;display:grid}",
      ".vb-nw b{font-family:var(--f-han);font-size:17px}.vb-nw small{color:var(--muted);font-size:12px}",
      ".vb-ht{width:100%;border-collapse:collapse;font-size:14px}",
      ".vb-ht th,.vb-ht td{padding:8px 6px;border-bottom:1px solid var(--line);text-align:left}",
      ".vb-ht td.zh{font-family:var(--f-han);font-weight:700}",
      ".vb-ht tr[data-id]{cursor:pointer}.vb-ht tr[data-id]:hover{background:var(--jade-soft)}",
      ".vb-lockc{display:grid;gap:10px;justify-items:start;border:2px dashed #e0b84a;border-radius:14px;padding:16px;background:rgba(245,179,1,.08)}",
      "@media (max-width:600px){.vb-score{grid-template-columns:1fr;justify-items:center;text-align:center}.vb-score>div:last-child{width:100%;text-align:left}.vb-crit div{grid-template-columns:1fr 56px}.vb-crit .tr{grid-column:1/-1;order:3}.vb-ht .hm{display:none}.vb-ta{min-height:220px;font-size:17px}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ---------- khung chính ---------- */
  function tabs() {
    var h = '<div class="vb-tabs" role="tablist">';
    D.levels.forEach(function (l) {
      var lock = l.band === "C" && !(ME && ME.pro);
      h += '<button class="vb-tab" role="tab" data-lv="' + l.id + '" aria-selected="' + (cur.view !== "hist" && cur.lv === l.id) + '">' + l.id + (lock ? ' 🔒' : '') + ' <small>' + l.min + '–' + l.max + ' chữ</small></button>';
    });
    h += '<button class="vb-tab" role="tab" data-hist aria-selected="' + (cur.view === "hist") + '">📚 Bài đã nộp</button><span class="vb-sp"></span>';
    if (ME) h += '<span class="vb-chip" title="Số bài được chấm trong ngày">✍️ Hôm nay ' + ME.used + '/' + ME.limit + ' lượt chấm</span>' + (ME.pro ? '<span class="vb-chip" style="background:#fff0c2;color:#7a5600">⭐ Pro</span>' : '');
    return h + "</div>";
  }
  function wireTabs() {
    root.querySelectorAll("[data-lv]").forEach(function (b) { b.onclick = function () { if (busy) return; cur = { lv: b.getAttribute("data-lv"), view: "list" }; render(); }; });
    var hb = root.querySelector("[data-hist]"); if (hb) hb.onclick = function () { if (busy) return; cur.view = "hist"; render(); };
  }

  function render() {
    if (!D) return;
    if (!user()) {
      root.innerHTML = '<div class="vb-card"><h3 style="margin:0">Đăng nhập để luyện viết</h3><p class="vb-muted" style="margin:0">Bài viết và điểm được lưu vào tài khoản của bạn để xem lại tiến bộ. Band A và B miễn phí, Band C dành cho tài khoản Pro.</p><div class="vb-row"><button class="vb-btn pri" data-login>Đăng nhập hoặc tạo tài khoản</button></div></div>';
      root.querySelector("[data-login]").onclick = function () { try { XACC.open("in"); } catch (e) {} };
      return;
    }
    if (cur.view === "hist") return hist();
    if (cur.view === "write") return write();
    list();
  }

  function bestOf(lv, no) {
    if (!HIST) return null; var b = null;
    HIST.forEach(function (h) { if (h.lv === lv && +h.no === no && (b == null || h.total > b)) b = h.total; });
    return b;
  }

  function list() {
    var L = D.levels.filter(function (x) { return x.id === cur.lv; })[0];
    var lock = L.band === "C" && !(ME && ME.pro);
    var h = tabs() + '<div class="vb-card"><div class="vb-lvhead"><h3>Cấp ' + L.id + '</h3><span class="vb-muted">' + L.min + '–' + L.max + ' chữ Hán, ' + E(L.desc) + '</span></div>' +
      (lock ? '<div class="vb-lockc"><b>🔒 Band C dành cho tài khoản Pro</b><span class="vb-muted">Bạn vẫn xem được đề để tham khảo. Muốn nộp bài chấm Band C, nhắn cô Hạnh để nâng cấp Pro nhé.</span><a class="vb-btn pri" href="#moicafe" style="text-decoration:none">Liên hệ nâng cấp Pro</a></div>' : '') +
      (L.band === "C" ? '<p class="vb-muted" style="margin:0">Band C: đề và nhận xét bằng tiếng Trung, chỉ giữ nghĩa tiếng Việt cho từ mới.</p>' : '<p class="vb-muted" style="margin:0">Đề 1 ngắn và dễ nhất, đề 10 dài và khó nhất. Mỗi đề có câu hỏi gợi ý, từ vựng và ngữ pháp nên dùng.</p>') +
      '<div class="vb-grid">';
    D.topics[L.id].forEach(function (t) {
      var b = bestOf(L.id, t.no), dr = lsg(dkey(L.id, t.no));
      h += '<button class="vb-tp" data-no="' + t.no + '"><span class="no">ĐỀ ' + t.no + '</span><span class="zh">' + E(t.zh) + '</span>' + (t.vi ? '<span class="vi">' + E(t.vi) + '</span>' : '') +
        '<span class="len">' + t.min + '–' + t.max + ' chữ' + (dr ? ', có bản nháp' : '') + '</span><span class="vb-diff" aria-hidden="true"><i style="width:' + (t.no * 10) + '%"></i></span>' +
        (b != null ? '<span class="best ' + gradeCls(b) + '">' + b + ' đ</span>' : lock ? '<span class="lock">🔒</span>' : '') + '</button>';
    });
    root.innerHTML = h + '</div></div>';
    wireTabs();
    root.querySelectorAll(".vb-tp").forEach(function (b) { b.onclick = function () { cur.no = +b.getAttribute("data-no"); cur.view = "write"; render(); SEC.scrollIntoView({ block: "start" }); }; });
  }

  function topicHead(lv, t) {
    var C = band(lv) === "C";
    var h = '<button class="vb-back" data-back>← Danh sách đề ' + lv + '</button>' +
      '<div><div class="vb-muted">' + lv + ', đề ' + t.no + '/10, ' + t.min + '–' + t.max + ' chữ Hán</div><h3 class="vb-title">' + E(t.zh) + '</h3>' + (t.vi ? '<div class="vb-muted" style="font-size:15px">' + E(t.vi) + '</div>' : '') + '</div>' +
      '<div><b>' + (C ? '寫作提示' : 'Câu hỏi gợi ý ý chính') + '</b><ol class="vb-q">' + t.q.map(function (q) { return '<li><span class="zh">' + E(q.zh) + '</span>' + (q.vi ? '<span class="vi">' + E(q.vi) + '</span>' : '') + '</li>'; }).join("") + '</ol></div>';
    if (!C && t.vocab) {
      h += '<div class="vb-help"><div class="vb-box"><h4>📗 Từ vựng nên dùng <small class="vb-muted">(bấm để chèn vào bài)</small></h4><div class="vb-words">' +
        t.vocab.map(function (w, i) { return '<button class="vb-w" data-w="' + i + '"><b>' + E(w.h) + '</b><small>' + E(w.p) + '</small><small>' + E(w.v) + '</small></button>'; }).join("") + '</div></div>' +
        '<div class="vb-box"><h4>📐 Ngữ pháp nên dùng</h4>' + t.gram.map(function (g) { return '<div class="vb-g"><b>' + E(g.g) + '</b><br><span class="vb-muted">' + E(g.v) + '</span></div>'; }).join("") + '</div></div>';
    }
    return h;
  }

  function write() {
    var lv = cur.lv, t = topic(lv, cur.no), C = band(lv) === "C", lock = C && !(ME && ME.pro);
    var h = tabs() + '<div class="vb-card">' + topicHead(lv, t);
    if (lock) {
      h += '<div class="vb-lockc"><b>🔒 Đề Band C dành cho tài khoản Pro</b><span class="vb-muted">Nhắn cô Hạnh để nâng cấp, sau đó tải lại trang là viết và nộp bài được ngay.</span><a class="vb-btn pri" href="#moicafe" style="text-decoration:none">Liên hệ nâng cấp Pro</a></div></div>';
      root.innerHTML = h; wireTabs(); root.querySelector("[data-back]").onclick = back; return;
    }
    h += (ME && !ME.ai ? '<div class="vb-note warn">Máy chấm AI đang tạm tắt. Bạn vẫn viết được, bài nháp tự lưu trên máy này. Nộp chấm khi máy chấm bật lại nhé.</div>' : '') +
      '<label for="vbTa" style="font-weight:700">' + (C ? '請在此作答' : 'Viết bài của bạn') + ' <span class="vb-muted" style="font-weight:400">(chữ phồn thể, dấu câu toàn chiều rộng ，。！？)</span></label>' +
      '<textarea id="vbTa" class="vb-ta" spellcheck="false" lang="zh-Hant-TW" placeholder="' + (C ? '在這裡寫作…' : 'Viết tiếng Trung ở đây…') + '"></textarea>' +
      '<div class="vb-count"><span>Đã viết <b data-n>0</b> chữ Hán</span><span class="vb-muted">(yêu cầu ' + t.min + '–' + t.max + ')</span><span class="vb-bar" data-bar><i></i></span><span class="vb-muted" data-st></span></div>' +
      '<div class="vb-row"><button class="vb-btn pri" data-send>📝 Nộp bài chấm</button><button class="vb-btn" data-clear>Xóa nháp</button><span class="vb-muted" data-saved></span></div>' +
      '<div data-msg></div></div><div data-res></div>';
    root.innerHTML = h; wireTabs();
    root.querySelector("[data-back]").onclick = back;
    var ta = root.querySelector("#vbTa"), key = dkey(lv, t.no);
    ta.value = lsg(key);
    function upd() {
      var n = han(ta.value), bar = root.querySelector("[data-bar]"), st = root.querySelector("[data-st]");
      root.querySelector("[data-n]").textContent = n;
      bar.querySelector("i").style.width = Math.min(100, n / t.max * 100) + "%";
      bar.className = "vb-bar" + (n > t.max ? " over" : n >= t.min ? " ok" : "");
      st.textContent = n < t.min ? "còn thiếu " + (t.min - n) + " chữ" : n > t.max ? "vượt " + (n - t.max) + " chữ" : "độ dài vừa đủ ✓";
    }
    var sv = 0;
    ta.oninput = function () { upd(); clearTimeout(sv); sv = setTimeout(function () { lss(key, ta.value.trim() ? ta.value : ""); root.querySelector("[data-saved]").textContent = "Đã lưu nháp"; }, 500); };
    upd();
    root.querySelectorAll("[data-w]").forEach(function (b) {
      b.onclick = function () {
        var w = t.vocab[+b.getAttribute("data-w")]; say(w.h);
        var s = ta.selectionStart || ta.value.length, e = ta.selectionEnd || s;
        ta.value = ta.value.slice(0, s) + w.h + ta.value.slice(e); ta.focus(); ta.selectionStart = ta.selectionEnd = s + w.h.length; ta.oninput();
      };
    });
    root.querySelector("[data-clear]").onclick = function () { if (ta.value && !confirmClear()) return; ta.value = ""; lss(key, ""); upd(); };
    root.querySelector("[data-send]").onclick = function () { send(lv, t, ta.value); };
  }
  function confirmClear() { var b = root.querySelector("[data-clear]"); if (b.dataset.sure) return true; b.dataset.sure = "1"; b.textContent = "Bấm lần nữa để xóa"; setTimeout(function () { if (b) { delete b.dataset.sure; b.textContent = "Xóa nháp"; } }, 3000); return false; }
  function back() { if (busy) return; cur.view = "list"; render(); }

  function msg(html, cls) { var m = root.querySelector("[data-msg]"); if (m) m.innerHTML = html ? '<div class="vb-note ' + (cls || "") + '">' + html + '</div>' : ""; }

  function send(lv, t, text) {
    if (busy) return;
    var n = han(text), lowest = Math.max(20, Math.round(t.min * 0.4));
    if (n < lowest) return msg("Bài mới có " + n + " chữ Hán. Viết ít nhất " + lowest + " chữ (nên đủ " + t.min + " chữ) rồi hãy nộp nhé.", "warn");
    if (n > t.max * 2) return msg("Bài dài quá. Giữ trong khoảng " + t.min + "–" + t.max + " chữ nhé.", "warn");
    if (/[,.;:!?](?=\s|$)/.test(text) && !/[，。]/.test(text)) msg("Mẹo: tiếng Trung dùng dấu câu toàn chiều rộng ，。！？ Bài vẫn được nộp.", "warn"); else msg("");
    busy = true;
    var btn = root.querySelector("[data-send]"); btn.disabled = true;
    var res = root.querySelector("[data-res]");
    res.innerHTML = '<div class="vb-card"><div class="vb-wait"><div class="vb-spin"></div><b>Máy đang chấm bài…</b><span class="vb-muted" data-wm>Thường mất 10–40 giây. Đừng đóng trang nhé.</span></div></div>';
    res.scrollIntoView({ block: "nearest" });
    var tips = ["Đang kiểm tra ngữ pháp theo cấp " + lv + "…", "Đang xem cách dùng từ trong ngữ cảnh…", "Đang đối chiếu nội dung với đề…", "Đang xem bố cục và từ nối…", "Sắp xong rồi…"], ti = 0;
    var tk = setInterval(function () { var w = root.querySelector("[data-wm]"); if (w) w.textContent = tips[Math.min(ti++, tips.length - 1)]; }, 6000);
    api("wgrade", { lv: lv, no: t.no, text: text, topic: { zh: t.zh, vi: t.vi || "", min: t.min, max: t.max, q: t.q } }).then(function (j) {
      clearInterval(tk); busy = false;
      if (ME) { ME.used = j.used; ME.limit = j.limit; }
      if (HIST) HIST.unshift({ id: j.id, t: j.t, lv: lv, no: t.no, title: t.zh, chars: j.result.chars, total: j.result.total, grade: j.result.grade });
      var chip = root.querySelector(".vb-chip"); if (chip && ME) chip.textContent = "✍️ Hôm nay " + ME.used + "/" + ME.limit + " lượt chấm";
      btn.disabled = false; btn.textContent = "📝 Nộp lại sau khi sửa";
      res.innerHTML = result(lv, t, text, j.result, j.t);
      wireResult(res, j.result);
      res.scrollIntoView({ block: "start", behavior: "smooth" });
      try { XACC.done && XACC.done("vb-" + lv + "-" + t.no); } catch (e) {}
    }).catch(function (e) {
      clearInterval(tk); busy = false; btn.disabled = false;
      res.innerHTML = ""; msg(E(e.message || "Có lỗi xảy ra.") + " Bài nháp vẫn được giữ nguyên.", "err");
    });
  }

  /* ---------- kết quả ---------- */
  function marked(text, r) {
    var rg = [];
    function add(s, cls) { s = String(s || "").trim(); if (s.length < 2) return; var i = text.indexOf(s); if (i < 0) return; rg.push([i, i + s.length, cls]); }
    (r.grammarErrors || []).forEach(function (x) { add(x.orig, "e"); });
    (r.wordErrors || []).forEach(function (x) { add(x.used, "w"); });
    (r.upgrades || []).forEach(function (x) { add(x.orig, "u"); });
    rg.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var out = "", p = 0;
    rg.forEach(function (x) { if (x[0] < p) return; out += E(text.slice(p, x[0])) + '<mark class="' + x[2] + '">' + E(text.slice(x[0], x[1])) + "</mark>"; p = x[1]; });
    return out + E(text.slice(p));
  }
  function result(lv, t, text, r, when) {
    var C = band(lv) === "C", tot = r.total, col = tot >= 90 ? "#16a34a" : tot >= 75 ? "#2563eb" : tot >= 60 ? "#d97706" : "#dc2626";
    var h = '<div class="vb-card"><div class="vb-score"><div class="vb-ring" style="--p:' + tot + ';--c:' + col + '"><div><b>' + tot + '</b><small>/100</small></div></div>' +
      '<div style="display:grid;gap:8px"><div><span class="vb-badge ' + gradeCls(tot) + '">' + gradeName(tot) + '</span> <span class="vb-muted">' + lv + ', đề ' + t.no + ', ' + (r.chars || han(text)) + ' chữ' + (when ? ', ' + fmtT(when) : '') + '</span></div>' +
      '<div class="vb-crit">' + CRIT.map(function (c) { var v = (r.scores || {})[c[0]] || 0, p = v / c[1] * 100; return '<div><span>' + (C ? c[3] + ' ' : '') + c[2] + '</span><span class="tr"><i style="width:' + p + '%;background:' + (p >= 85 ? "#16a34a" : p >= 65 ? "#2563eb" : p >= 50 ? "#d97706" : "#dc2626") + '"></i></span><span class="n">' + v + '/' + c[1] + '</span></div>'; }).join("") + '</div></div></div>' +
      '<div class="vb-sec"><h4>' + (C ? '你的作文' : 'Bài của bạn') + '</h4><div class="vb-leg"><span style="--c:rgba(220,38,38,.5)">lỗi ngữ pháp</span><span style="--c:rgba(245,158,11,.6)">từ dùng chưa đúng</span><span style="--c:rgba(37,99,235,.4)">câu có thể nâng cấp</span></div><div class="vb-essay" style="margin-top:6px">' + marked(text, r) + '</div></div>';
    function items(arr, f) { return arr && arr.length ? '<div class="vb-items">' + arr.map(f).join("") + '</div>' : '<p class="vb-muted" style="margin:0">' + (C ? '無' : 'Không có lỗi loại này. Tốt lắm!') + '</p>'; }
    h += '<div class="vb-sec"><h4>' + (C ? '文法錯誤 ' : '') + 'Lỗi ngữ pháp <small>(' + (r.grammarErrors || []).length + ')</small></h4>' +
      items(r.grammarErrors, function (x) { return '<div class="vb-it"><span class="o">' + E(x.orig) + '</span><span class="f">' + E(x.fixed) + '</span><span>' + E(x.explain) + '</span></div>'; }) + '</div>';
    h += '<div class="vb-sec"><h4>' + (C ? '用詞不當 ' : '') + 'Từ dùng sai ngữ cảnh <small>(' + (r.wordErrors || []).length + ')</small></h4>' +
      items(r.wordErrors, function (x) { return '<div class="vb-it" style="--c:#d97706"><span class="o">' + E(x.used) + '</span><span class="f">' + E(x.better) + '</span><span>' + E(x.reason) + '</span></div>'; }) + '</div>';
    h += '<div class="vb-sec"><h4>' + (C ? '句子升級 ' : '') + 'Gợi ý nâng cấp câu</h4>' +
      items(r.upgrades, function (x) { return '<div class="vb-it" style="--c:#2563eb"><span class="o keep">' + E(x.orig) + '</span><span class="f">' + E(x.better) + '</span><span>' + E(x.explain) + '</span></div>'; }) + '</div>';
    if (C && r.newWords && r.newWords.length) h += '<div class="vb-sec"><h4>生詞 Từ mới</h4><div class="vb-nw">' + r.newWords.map(function (w, i) { return '<button data-nw="' + i + '"><b>' + E(w.w) + ' 🔊</b><small>' + E(w.py) + '</small><small>' + E(w.vi) + '</small></button>'; }).join("") + '</div></div>';
    h += '<div class="vb-sec"><h4>' + (C ? '總評 ' : '') + 'Nhận xét chung</h4><div class="vb-note">' + E(r.comment) + '</div></div>' +
      '<div class="vb-sec"><h4>' + (C ? '建議 ' : '') + 'Lời khuyên cho bài sau</h4><div class="vb-note">' + E(r.advice) + '</div></div>' +
      '<p class="vb-muted" style="margin:0;font-size:12px">Điểm do máy chấm AI đưa ra để tham khảo khi tự luyện, có thể chưa chính xác tuyệt đối. Bài quan trọng hãy nhờ cô Hạnh xem thêm.</p></div>';
    return h;
  }
  function wireResult(box, r) { box.querySelectorAll("[data-nw]").forEach(function (b) { b.onclick = function () { say(r.newWords[+b.getAttribute("data-nw")].w); }; }); }

  /* ---------- lịch sử ---------- */
  function hist() {
    var h = tabs() + '<div class="vb-card"><div class="vb-lvhead"><h3>Bài đã nộp</h3><span class="vb-muted">Bấm vào một bài để xem lại điểm và lời sửa</span></div><div data-hl>';
    if (!HIST) h += '<div class="vb-wait"><div class="vb-spin"></div></div>';
    else if (!HIST.length) h += '<p class="vb-muted">Bạn chưa nộp bài nào. Chọn một cấp độ và bắt đầu từ đề 1 nhé!</p>';
    else {
      var avg = Math.round(HIST.reduce(function (s, x) { return s + (+x.total || 0); }, 0) / HIST.length);
      h += '<div class="vb-row" style="margin-bottom:8px"><span class="vb-chip">Tổng ' + HIST.length + ' bài</span><span class="vb-chip">Điểm trung bình ' + avg + '</span></div>' +
        '<table class="vb-ht"><thead><tr><th>Ngày</th><th>Cấp</th><th>Đề</th><th class="hm">Số chữ</th><th>Điểm</th></tr></thead><tbody>' +
        HIST.map(function (x) { return '<tr data-id="' + E(x.id) + '"><td>' + fmtT(x.t).slice(0, 10) + '</td><td>' + E(x.lv) + '</td><td class="zh">' + x.no + '. ' + E(x.title) + '</td><td class="hm">' + E(x.chars) + '</td><td><span class="vb-badge ' + gradeCls(+x.total) + '" style="font-size:13px">' + x.total + '</span></td></tr>'; }).join("") + '</tbody></table>';
    }
    root.innerHTML = h + '</div></div><div data-res></div>';
    wireTabs();
    if (!HIST) { loadHist().then(function () { if (cur.view === "hist") hist(); }); return; }
    root.querySelectorAll("tr[data-id]").forEach(function (tr) {
      tr.onclick = function () {
        var res = root.querySelector("[data-res]"); res.innerHTML = '<div class="vb-card"><div class="vb-wait"><div class="vb-spin"></div></div></div>';
        api("wget", { id: tr.getAttribute("data-id") }).then(function (j) {
          var t = (D.topics[j.lv] || [])[j.no - 1] || { no: j.no, zh: j.title, min: 0, max: 0 };
          res.innerHTML = result(j.lv, t, j.text || "", j.result || {}, j.t) + '<div class="vb-row" style="margin-top:10px"><button class="vb-btn pri" data-redo>Viết lại đề này</button></div>';
          wireResult(res, j.result || {});
          res.querySelector("[data-redo]").onclick = function () { cur = { lv: j.lv, no: j.no, view: "write" }; render(); };
          res.scrollIntoView({ block: "start", behavior: "smooth" });
        }).catch(function (e) { res.innerHTML = '<div class="vb-note err">' + E(e.message) + '</div>'; });
      };
    });
  }
  function loadHist() { return api("whist", {}).then(function (j) { HIST = j.list || []; if (ME) ME.pro = j.pro; }).catch(function () { HIST = []; }); }
  function loadMe() { return api("wme", {}).then(function (j) { ME = j; }).catch(function () { ME = null; }); }

  /* ---------- khởi động ---------- */
  var started = false, lastU = null;
  function refresh() {
    var u = user(); lastU = u ? u.u : null;
    if (!u) { ME = null; HIST = null; render(); return; }
    root.innerHTML = '<div class="vb-wait"><div class="vb-spin"></div><span class="vb-muted">Đang tải…</span></div>';
    Promise.all([loadMe(), loadHist()]).then(render);
  }
  function boot() {
    if (started) return; started = true; css();
    root.innerHTML = '<div class="vb-wait"><div class="vb-spin"></div></div>';
    var s = document.createElement("script"); s.src = "vietbai-data.js?v=20261209";
    s.onload = function () { D = window.VIETBAI; refresh(); };
    s.onerror = function () { root.innerHTML = '<div class="vb-note err">Không tải được dữ liệu đề. Tải lại trang thử nhé.</div>'; };
    document.head.appendChild(s);
  }
  document.addEventListener("xingg-auth", function () { if (!started || !D) return; var u = user(); if ((u ? u.u : null) !== lastU) refresh(); });
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }); io.observe(SEC); } else boot();
})();
