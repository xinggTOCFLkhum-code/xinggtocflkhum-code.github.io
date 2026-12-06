/* XING.G — Hội thoại karaoke theo 11 chủ đề của 華語八千詞表.
   Máy đọc từng câu bằng giọng zh-TW của trình duyệt, chữ sáng dần theo giọng đọc.
   Có pinyin (cách đọc Đài Loan), nghĩa tiếng Việt, tra từ khi bấm vào chữ, chế độ đóng vai. */
(function () {
  "use strict";
  var SEC = document.getElementById("karaoke");
  if (!SEC) return;
  var DATA = [];
  function boot() {
    if (window.KARAOKE) { DATA = window.KARAOKE; init(); return; }
    var s = document.createElement("script"); s.src = "karaoke-data.js?v=tw";
    s.onload = function () { DATA = window.KARAOKE || []; init(); };
    s.onerror = function () { var r = SEC.querySelector(".ko-root"); if (r) r.innerHTML = '<p class="vl-load">Không tải được dữ liệu hội thoại.</p>'; };
    document.head.appendChild(s);
  }
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }); io.observe(SEC); } else boot();
  function init() {

  var CTX = ["Thông tin cá nhân", "Giáo dục", "Du lịch", "Nhà cửa, gia đình, môi trường", "Mua sắm", "Khác", "Ăn uống", "Thời gian rảnh, giải trí", "Quan hệ với người khác", "Sức khỏe, chăm sóc cơ thể", "Công việc", "Sinh hoạt hằng ngày"];
  var CTXZH = ["個人資料", "教育", "旅遊交通", "居家環境", "購物", "", "飲食", "休閒娛樂", "人際關係", "健康", "工作", "日常生活"];
  var ICON = ["🪪", "🎓", "🚇", "🏠", "🛍️", "", "🍜", "🎬", "🤝", "🩺", "💼", "⏰"];
  var BANDS = [["A", "Band A", "Sơ cấp, câu ngắn"], ["B", "Band B", "Trung cấp, đời sống"], ["C", "Band C", "Cao cấp, thảo luận xã hội"]];
  var LVN = ["Chuẩn bị 1", "Chuẩn bị 2", "A1", "A2", "B1", "B2", "C1"];
  var HAN = /[㐀-鿿豈-﫿〇]/;

  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- từ điển 8000 từ để tra khi bấm ---------- */
  var DICT = null, MAXW = 4;
  function dict() {
    if (DICT) return DICT;
    DICT = {};
    var rows = (window.VOCAB8K && window.VOCAB8K.rows) || [];
    rows.forEach(function (r) {
      var ws = String(r[0]).replace(/\(.*?\)/g, "").split("/");
      ws.forEach(function (w) { if (w && w.length <= MAXW && !DICT[w]) DICT[w] = { w: w, p: r[1], lv: r[3], vi: r[5] || "" }; });
    });
    return DICT;
  }
  /* tách câu thành từ theo khớp dài nhất */
  function segment(text) {
    var D = dict(), out = [], i = 0;
    while (i < text.length) {
      var hit = null;
      if (HAN.test(text[i])) for (var L = MAXW; L >= 2; L--) { var w = text.substr(i, L); if (w.length === L && D[w]) { hit = w; break; } }
      if (hit) { out.push({ s: i, w: hit }); i += hit.length; }
      else { out.push({ s: i, w: text[i] }); i++; }
    }
    return out;
  }

  /* ---------- giọng đọc ---------- */
  var VO = { f: null, m: null, list: [] };
  function pickVoices() {
    if (!("speechSynthesis" in window)) return;
    var vs = speechSynthesis.getVoices() || [];
    var tw = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); });
    if (!tw.length) tw = vs.filter(function (v) { return /zh[-_](HK|Hant)/i.test(v.lang); });
    if (!tw.length) tw = vs.filter(function (v) { return /^zh/i.test(v.lang); });
    VO.list = tw;
    var male = tw.filter(function (v) { return /yunjhe|zhiwei|male|男|wan ?lung|yating? ?m/i.test(v.name) && !/female/i.test(v.name); });
    var fem = tw.filter(function (v) { return male.indexOf(v) < 0; });
    VO.f = fem[0] || tw[0] || null;
    VO.m = male[0] || (fem.length > 1 ? fem[1] : null);
  }
  if ("speechSynthesis" in window) { pickVoices(); try { speechSynthesis.addEventListener("voiceschanged", pickVoices); } catch (e) { speechSynthesis.onvoiceschanged = pickVoices; } }

  /* ---------- trạng thái ---------- */
  var st = LS("xingg-karaoke", {});
  var S = {
    band: st.band || "A", cx: -1, cur: null,
    py: st.py != null ? st.py : true, vi: st.vi != null ? st.vi : true, rate: st.rate || 0.85,
    role: "", playing: false, li: -1, token: 0, cps: 4.2, done: st.done || {}
  };
  function save() { LSset("xingg-karaoke", { band: S.band, py: S.py, vi: S.vi, rate: S.rate, done: S.done }); }

  var root = SEC.querySelector(".ko-root");
  if (!root) { root = document.createElement("div"); root.className = "ko-root"; SEC.querySelector(".wrap").appendChild(root); }

  function renderList() {
    stop();
    S.cur = null;
    var bands = BANDS.map(function (b) {
      return '<button type="button" class="hc-band" data-kb="' + b[0] + '" aria-pressed="' + (S.band === b[0]) + '"><b>' + b[1] + '</b><span>' + b[2] + '</span></button>';
    }).join("");
    var list = DATA.map(function (d, i) { return [d, i]; }).filter(function (x) { return x[0].b === S.band && (S.cx < 0 || x[0].cx === S.cx); });
    var chips = '<button type="button" class="ko-chip" data-kc="-1" aria-pressed="' + (S.cx < 0) + '">Tất cả 11 chủ đề</button>' +
      [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11].map(function (c) { return '<button type="button" class="ko-chip" data-kc="' + c + '" aria-pressed="' + (S.cx === c) + '">' + ICON[c] + " " + E(CTX[c]) + "</button>"; }).join("");
    root.innerHTML =
      '<div class="hc-bands ko-bands" role="group" aria-label="Chọn cấp độ" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + bands + "</div>" +
      '<div class="ko-chips" role="group" aria-label="Chọn chủ đề">' + chips + "</div>" +
      '<div class="ko-grid">' + list.map(function (x) {
        var d = x[0], n = d.L.reduce(function (a, l) { return a + l[1].replace(/[^㐀-鿿]/g, "").length; }, 0);
        var names = Object.keys(d.sp).join(", ");
        return '<button type="button" class="ko-card" data-kd="' + x[1] + '"><span class="ko-ic" aria-hidden="true">' + ICON[d.cx] + '</span><span class="ko-cx">' + E(CTX[d.cx]) + ' <i lang="zh-Hant-TW">' + CTXZH[d.cx] + '</i></span><b lang="zh-Hant-TW">' + E(d.t) + "</b><span class=\"ko-vi\">" + E(d.vi) + '</span><span class="ko-meta">' + d.L.length + " câu, " + n + " chữ, " + E(names) + (S.done[d.t] ? ', <em>✓ đã nghe</em>' : "") + "</span></button>";
      }).join("") + "</div>";
  }

  function lineHTML(l, k, d) {
    var py = l[3].split("|"), text = l[1], segs = segment(text), D = dict(), h = "";
    segs.forEach(function (sg) {
      var inner = "";
      for (var j = 0; j < sg.w.length; j++) {
        var idx = sg.s + j, c = text[idx], p = py[idx] || "";
        inner += HAN.test(c) ? '<ruby class="ko-c" data-i="' + idx + '">' + E(c) + "<rt>" + E(p) + "</rt></ruby>" : '<span class="ko-c ko-p" data-i="' + idx + '">' + E(c) + "</span>";
      }
      if (sg.w.length > 1 || D[sg.w]) h += '<span class="ko-w" data-w="' + E(sg.w) + '" tabindex="0">' + inner + "</span>";
      else h += inner;
    });
    var g = d.sp[l[0]] || "f";
    var mine = S.role && S.role === l[0];
    return '<li class="ko-line ko-' + g + (mine ? " mine" : "") + '" data-li="' + k + '"><button type="button" class="ko-play1" data-play="' + k + '" aria-label="Nghe câu ' + (k + 1) + '">▶</button><div class="ko-body"><span class="ko-spk" lang="zh-Hant-TW">' + E(l[0]) + (mine ? ' <em>(vai của bạn)</em>' : "") + '</span><p class="ko-zh" lang="zh-Hant-TW">' + h + '</p><p class="ko-tr">' + E(l[2]) + "</p></div></li>";
  }

  function vocabOf(d) {
    var D = dict(), seen = {}, out = [];
    var lo = d.b === "A" ? 0 : d.b === "B" ? 3 : 4;
    d.L.forEach(function (l) { segment(l[1]).forEach(function (sg) { var e = D[sg.w]; if (e && sg.w.length > 1 && !seen[sg.w] && e.lv >= lo) { seen[sg.w] = 1; out.push(e); } }); });
    out.sort(function (a, b) { return b.lv - a.lv; });
    return out.slice(0, 24);
  }

  function renderPlayer(i) {
    stop();
    var d = DATA[i]; S.cur = i; S.li = -1;
    var spk = Object.keys(d.sp);
    var voc = vocabOf(d);
    root.innerHTML =
      '<div class="ko-top"><button type="button" class="btn-s" data-back>← Danh sách bài</button><span class="ko-crumb">' + ICON[d.cx] + " " + E(CTX[d.cx]) + ", Band " + d.b + "</span></div>" +
      '<div class="ko-player"><div class="ko-head"><h3 lang="zh-Hant-TW">' + E(d.t) + "</h3><p>" + E(d.vi) + "</p></div>" +
      '<div class="ko-ctrl">' +
        '<button type="button" class="btn ko-main" data-main>▶ Phát cả bài</button>' +
        '<button type="button" class="btn-s" data-stop disabled>■ Dừng</button>' +
        '<span class="ko-grp"><span>Tốc độ</span><span class="hc-seg">' + [[0.64, "x0,75"], [0.85, "x1"], [1.28, "x1,5"], [1.7, "x2"], [2.13, "x2,5"], [2.55, "x3"]].map(function (r) { return '<button type="button" data-rate="' + r[0] + '" aria-pressed="' + (S.rate === r[0]) + '">' + r[1] + "</button>"; }).join("") + "</span></span>" +
        '<span class="ko-grp"><span>Đóng vai</span><span class="hc-seg">' + ['<button type="button" data-role="" aria-pressed="' + (!S.role) + '">Chỉ nghe</button>'].concat(spk.map(function (n) { return '<button type="button" data-role="' + E(n) + '" aria-pressed="' + (S.role === n) + '" lang="zh-Hant-TW">' + E(n) + "</button>"; })).join("") + "</span></span>" +
        '<label class="ko-tg"><input type="checkbox" data-tg="py"' + (S.py ? " checked" : "") + "> Pinyin</label>" +
        '<label class="ko-tg"><input type="checkbox" data-tg="vi"' + (S.vi ? " checked" : "") + "> Tiếng Việt</label>" +
      "</div>" +
      '<p class="ko-hint" data-hint>' + (S.role ? "Bạn đóng vai <b lang=\"zh-Hant-TW\">" + E(S.role) + "</b>: đến câu của bạn, máy dừng lại, chữ sáng dần để bạn đọc to theo nhịp." : "Bấm vào một từ để xem nghĩa. Bấm ▶ bên trái để nghe riêng một câu.") + "</p>" +
      '<ol class="ko-lines' + (S.py ? "" : " nopy") + (S.vi ? "" : " novi") + '">' + d.L.map(function (l, k) { return lineHTML(l, k, d); }).join("") + "</ol>" +
      (voc.length ? '<div class="ko-voc"><h4>Từ vựng đáng chú ý trong bài</h4><div class="ko-vgrid">' + voc.map(function (e) { return '<button type="button" class="ko-vw" data-w="' + E(e.w) + '"><b lang="zh-Hant-TW">' + E(e.w) + "</b><span>" + E(e.p) + "</span><small>" + E(e.vi) + ", " + LVN[e.lv] + "</small></button>"; }).join("") + "</div></div>" : "") +
      (VO.list.length ? "" : '<p class="ko-warn">Trình duyệt này chưa có giọng đọc tiếng Trung (Đài Loan). Hãy mở bằng Chrome, Edge hoặc Safari; trên Android có thể cài thêm giọng “Tiếng Trung (Đài Loan)” trong phần Chuyển văn bản thành giọng nói.</p>') +
      "</div>";
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- karaoke ---------- */
  function lineEls(k) { return root.querySelectorAll('.ko-line[data-li="' + k + '"] .ko-c'); }
  function paint(k, upto) {
    var cs = lineEls(k);
    for (var j = 0; j < cs.length; j++) { var i = +cs[j].getAttribute("data-i"); cs[j].classList.toggle("on", i < upto); }
  }
  function setActive(k) {
    root.querySelectorAll(".ko-line").forEach(function (el) { el.classList.toggle("act", +el.getAttribute("data-li") === k); });
    var el = root.querySelector('.ko-line[data-li="' + k + '"]');
    if (el) { var r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 40) el.scrollIntoView({ behavior: "smooth", block: "center" }); }
  }
  function hanCount(t) { return t.replace(/[^㐀-鿿〇]/g, "").length; }
  function charPosAt(text, nHanDone) { /* vị trí ký tự sau nHanDone chữ Hán (tính cả dấu câu) */
    var c = 0; for (var i = 0; i < text.length; i++) { if (HAN.test(text[i])) { if (c >= nHanDone) return i; c++; } } return text.length;
  }

  function speakLine(k, done) {
    var d = DATA[S.cur], l = d.L[k], text = l[1], tok = S.token, n = hanCount(text);
    S.li = k; setActive(k); paint(k, 0);
    var mine = S.role && S.role === l[0];
    if (mine) { /* lượt người học: chữ sáng dần để đọc theo */
      var dur = (n / (2.6 * S.rate)) * 1000 + 1200, t0 = performance.now();
      setHint('Đến lượt bạn: đọc to câu này <b lang="zh-Hant-TW">' + E(l[0]) + "</b>…");
      (function tick() {
        if (tok !== S.token) return;
        var el = performance.now() - t0;
        paint(k, charPosAt(text, Math.floor(n * Math.min(1, el / (dur - 800)))));
        if (el >= dur) { paint(k, text.length); done && done(); return; }
        requestAnimationFrame(tick);
      })();
      return;
    }
    if (!("speechSynthesis" in window)) { done && setTimeout(done, 300); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-TW"; u.rate = S.rate;
    var g = d.sp[l[0]] || "f";
    var v = g === "m" ? (VO.m || VO.f) : VO.f;
    if (v) u.voice = v;
    u.pitch = (g === "m" && (!VO.m || VO.m === VO.f)) ? 0.72 : (g === "f" ? 1.08 : 1);
    var t0 = 0, gotB = false, bpos = 0, ended = false;
    u.onstart = function () {
      t0 = performance.now();
      (function tick() {
        if (tok !== S.token || ended) return;
        if (!gotB) { var el = (performance.now() - t0) / 1000; paint(k, charPosAt(text, Math.min(n - 1, Math.floor(el * S.cps * S.rate)))); }
        else paint(k, bpos);
        requestAnimationFrame(tick);
      })();
    };
    u.onboundary = function (e) {
      if (tok !== S.token) return;
      if (typeof e.charIndex === "number") { gotB = true; bpos = Math.max(bpos, e.charIndex + (e.charLength || 1)); }
    };
    u.onend = function () {
      ended = true;
      if (tok !== S.token) return;
      if (t0 && n > 2) { var sec = (performance.now() - t0) / 1000; var cps = n / sec / S.rate; if (cps > 1.5 && cps < 9) S.cps = S.cps * 0.5 + cps * 0.5; }
      paint(k, text.length);
      done && setTimeout(done, 380);
    };
    u.onerror = function () { ended = true; if (tok === S.token) { paint(k, text.length); done && setTimeout(done, 200); } };
    try { speechSynthesis.cancel(); } catch (e) {}
    /* iOS/Chrome: gọi speak sau một nhịp ngắn để không bị bỏ qua sau cancel */
    setTimeout(function () { if (tok === S.token) speechSynthesis.speak(u); }, 40);
  }

  function setHint(h) { var el = root.querySelector("[data-hint]"); if (el) el.innerHTML = h; }
  function setBtns() {
    var m = root.querySelector("[data-main]"), s = root.querySelector("[data-stop]");
    if (m) m.textContent = S.playing ? "⏸ Tạm dừng" : (S.li >= 0 && S.li < DATA[S.cur].L.length - 1 ? "▶ Phát tiếp" : "▶ Phát cả bài");
    if (s) s.disabled = !S.playing && S.li < 0;
  }
  function playFrom(k) {
    var d = DATA[S.cur];
    S.token++; S.playing = true; setBtns();
    var tok = S.token;
    (function step(j) {
      if (tok !== S.token) return;
      if (j >= d.L.length) {
        S.playing = false; S.li = -1; setActive(-1); setBtns();
        S.done[d.t] = 1; save();
        setHint("Xong bài! Thử bật <b>Đóng vai</b> để tự đọc một vai, hoặc tắt pinyin để luyện nhìn chữ.");
        try { if (window.XACC) XACC.done("karaoke-" + d.b + "-" + d.cx); } catch (e) {}
        return;
      }
      speakLine(j, function () { step(j + 1); });
    })(k);
  }
  function pause() { S.token++; S.playing = false; try { speechSynthesis.cancel(); } catch (e) {} setBtns(); }
  function stop() {
    S.token++; S.playing = false; try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {}
    if (S.cur != null && root.querySelector(".ko-lines")) { root.querySelectorAll(".ko-c.on").forEach(function (c) { c.classList.remove("on"); }); setActive(-1); }
    S.li = -1; setBtns();
  }
  function playOne(k) {
    S.token++; S.playing = false; setBtns();
    var tok = S.token, keepRole = S.role; S.role = ""; /* nghe riêng một câu thì luôn đọc mẫu */
    speakLine(k, function () { if (tok === S.token) { S.li = k; setActive(-1); setBtns(); } });
    S.role = keepRole;
  }

  /* ---------- tra từ ---------- */
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function showWord(w, anchor) {
    closePop();
    var e = dict()[w]; if (!e) return;
    pop = document.createElement("div"); pop.className = "ko-pop"; pop.setAttribute("role", "dialog");
    var inSrs = window.XSRS && XSRS.has && XSRS.has(e.w);
    pop.innerHTML = '<b lang="zh-Hant-TW">' + E(e.w) + "</b><span class=\"ko-pp\">" + E(e.p) + "</span><span>" + E(e.vi) + '</span><small>Cấp ' + LVN[e.lv] + ", 華語八千詞表</small><div class=\"ko-pb\"><button type=\"button\" class=\"btn-s\" data-say=\"" + E(e.w) + "\">🔊 Nghe</button>" + (window.XSRS ? '<button type="button" class="btn-s" data-srs="' + E(e.w) + '"' + (inSrs ? " disabled" : "") + ">" + (inSrs ? "✓ Đã thêm" : "＋ Thẻ ôn tập") + "</button>" : "") + '</div><button type="button" class="ko-px" aria-label="Đóng">×</button>';
    document.body.appendChild(pop);
    var r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), innerWidth - pw - 8);
    var y = r.bottom + 8; if (y + ph > innerHeight - 8) y = Math.max(8, r.top - ph - 8);
    pop.style.left = x + "px"; pop.style.top = y + "px"; popY = scrollY;
  }
  function say(t) {
    if (!("speechSynthesis" in window)) return;
    try { speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = 0.8; if (VO.f) u.voice = VO.f; speechSynthesis.speak(u);
  }
  document.addEventListener("click", function (ev) {
    if (!pop) return;
    var t = ev.target;
    if (t.closest(".ko-px")) { closePop(); return; }
    var sb = t.closest("[data-say]"); if (sb && pop.contains(sb)) { say(sb.getAttribute("data-say")); return; }
    var ab = t.closest("[data-srs]");
    if (ab && pop.contains(ab)) { var e = dict()[ab.getAttribute("data-srs")]; if (e && window.XSRS) { XSRS.add({ w: e.w, p: e.p, vi: e.vi, src: "Hội thoại karaoke" }); ab.textContent = "✓ Đã thêm"; ab.disabled = true; } return; }
    if (!pop.contains(t) && !t.closest(".ko-w,.ko-vw")) closePop();
  }, true);
  var popY = 0;
  addEventListener("scroll", function () { if (pop && Math.abs(scrollY - popY) > 60) closePop(); }, { passive: true });

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-kb]"))) { S.band = b.getAttribute("data-kb"); save(); renderList(); return; }
    if ((b = t.closest("[data-kc]"))) { S.cx = +b.getAttribute("data-kc"); renderList(); return; }
    if ((b = t.closest("[data-kd]"))) { renderPlayer(+b.getAttribute("data-kd")); return; }
    if (t.closest("[data-back]")) { renderList(); SEC.scrollIntoView({ behavior: "smooth" }); return; }
    if (t.closest("[data-main]")) { if (S.playing) pause(); else playFrom(S.li >= 0 && S.li < DATA[S.cur].L.length - 1 ? S.li + 1 : 0); return; }
    if (t.closest("[data-stop]")) { stop(); return; }
    if ((b = t.closest("[data-play]"))) { playOne(+b.getAttribute("data-play")); return; }
    if ((b = t.closest("[data-rate]"))) { S.rate = +b.getAttribute("data-rate"); save(); b.parentNode.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); return; }
    if ((b = t.closest("[data-role]"))) { stop(); S.role = b.getAttribute("data-role"); var cur = S.cur; renderPlayer(cur); return; }
    if ((b = t.closest(".ko-w,.ko-vw"))) { showWord(b.getAttribute("data-w"), b); if (b.classList.contains("ko-vw")) say(b.getAttribute("data-w")); return; }
  });
  root.addEventListener("change", function (ev) {
    var t = ev.target.closest("[data-tg]"); if (!t) return;
    S[t.getAttribute("data-tg")] = t.checked; save();
    var ol = root.querySelector(".ko-lines"); if (ol) { ol.classList.toggle("nopy", !S.py); ol.classList.toggle("novi", !S.vi); }
  });
  root.addEventListener("keydown", function (ev) {
    var w = ev.target.closest && ev.target.closest(".ko-w");
    if (w && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); showWord(w.getAttribute("data-w"), w); }
  });
  /* rời trang thì dừng đọc */
  addEventListener("hashchange", function () { if (S.playing) stop(); closePop(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && S.playing) pause(); });

  renderList();
  }
})();
