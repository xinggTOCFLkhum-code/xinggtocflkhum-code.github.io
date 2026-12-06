/* XING.G — Flashcard ôn tập (lặp lại ngắt quãng) từ toàn bộ dữ liệu của web,
   kèm “Từ vựng trên màn hình khoá”: hình nền điện thoại, cài web như ứng dụng, thông báo mỗi ngày.
   window.XSRS = { add, has } để các phần khác (hội thoại karaoke…) thêm thẻ. */
(function () {
  "use strict";
  var SEC = document.getElementById("ontap");
  var HAN = /[㐀-鿿豈-﫿]/;
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  var loaded = {};
  function load(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src + "?v=tw"; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error(src)); }; document.head.appendChild(s); });
    return loaded[src];
  }

  /* ---------- thẻ của tôi (API dùng chung) ---------- */
  var MINE_K = "xingg-srs-mine";
  window.XSRS = {
    add: function (c) { var m = LS(MINE_K, []); if (!c || !c.w || m.some(function (x) { return x.w === c.w; })) return false; m.push({ w: c.w, p: c.p || "", vi: c.vi || "", ex: c.ex || "", src: c.src || "" }); LSset(MINE_K, m); if (SEC && S && S.view === "home") renderHome(); return true; },
    has: function (w) { return LS(MINE_K, []).some(function (x) { return x.w === w; }); }
  };
  if (!SEC) return;

  /* ---------- nguồn thẻ ---------- */
  var LVN = ["Chuẩn bị 1", "Chuẩn bị 2", "A1", "A2", "B1", "B2", "C1"];
  var LVZ = ["準備一級", "準備二級", "入門級", "基礎級", "進階級", "高階級", "流利級"];
  var CTX = ["Thông tin cá nhân", "Giáo dục", "Du lịch", "Nhà cửa, gia đình, môi trường", "Mua sắm", "Khác", "Ăn uống", "Thời gian rảnh, giải trí", "Quan hệ với người khác", "Sức khỏe, chăm sóc cơ thể", "Công việc", "Sinh hoạt hằng ngày"];
  function v8rows() { return (window.VOCAB8K && VOCAB8K.rows) || []; }
  function v8card(r) { var w = String(r[0]).replace(/\(.*?\)/g, ""); return { k: r[0] + "|" + r[3], f: w, p: r[1], vi: r[5] || "", tag: LVN[r[3]] }; }
  var DECKS = [];
  function deck(id, g, name, sub, need, build) { DECKS.push({ id: id, g: g, name: name, sub: sub, need: need || [], build: build }); }
  LVN.forEach(function (n, lv) {
    deck("v8L" + lv, "8000 từ theo cấp", LVZ[lv], n, [], function () { return v8rows().filter(function (r) { return r[3] === lv; }).map(v8card); });
  });
  [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11].forEach(function (cx) {
    deck("v8C" + cx, "11 chủ đề (Chuẩn bị đến A2)", CTX[cx], "Chuẩn bị – A2", [], function () { return v8rows().filter(function (r) { return r[4] === cx; }).map(v8card); });
  });
  deck("chuhan", "Chữ Hán và câu", "Câu chuyện chữ Hán", "223 chữ, âm Hán Việt", ["chuhan-data.js"], function () {
    var out = []; (window.CHUHAN || []).forEach(function (b) { b.ls.forEach(function (l) { l.cs.forEach(function (c) { out.push({ k: c.c, f: c.c, p: c.py, vi: c.hv + " · " + c.m, ex: c.ex && c.ex[0], exp: c.ex && c.ex[1], exvi: c.ex && c.ex[2], tag: "Quyển " + b.b }); }); }); }); return out;
  });
  deck("phr", "Chữ Hán và câu", "Câu nói đời sống Đài Loan", "3.443 câu", ["phr-data.js"], function () {
    var P = window.PHR2; if (!P) return []; return P.r.map(function (r, i) { return { k: "p" + i + "|" + r[1].slice(0, 12), f: r[1], p: r[2], vi: r[3], tag: P.t[r[0]] ? P.t[r[0]][1] : "", sent: 1 }; });
  });
  deck("vls", "Chữ Hán và câu", "Câu ví dụ bài học từ vựng", "2.353 câu", ["vlessons.js"], function () {
    var V = window.VLESSONS; if (!V) return []; return V.S.map(function (s, i) { return { k: "s" + i + "|" + s[0].slice(0, 12), f: s[0], p: s[1], vi: s[2], sent: 1 }; });
  });
  deck("kara", "Chữ Hán và câu", "Câu trong hội thoại karaoke", "33 bài, 11 chủ đề", ["karaoke-data.js"], function () {
    var out = []; (window.KARAOKE || []).forEach(function (d) { d.L.forEach(function (l, i) { out.push({ k: d.t + "|" + i, f: l[1], p: l[3].split("|").filter(Boolean).join(" "), vi: l[2], tag: "Band " + d.b + " · " + d.t, sent: 1 }); }); }); return out;
  });
  function gramCards(lo, hi) {
    var G = window.GRAMMAR; if (!G) return [];
    return G.points.filter(function (p) { var n = parseFloat(p.lv); return n >= lo && n <= hi; }).map(function (p) {
      var ex = p.ex && p.ex[0] || ["", "", ""];
      return { k: "g" + p.n, f: p.pt, p: "", vi: p.vi, ex: ex[0], exp: ex[1], exvi: ex[2], note: (p.use && p.use[0]) || "", tag: "Cấp " + p.lv, gram: 1 };
    });
  }
  deck("gA", "Ngữ pháp", "Ngữ pháp Band A", "基礎 · cấp 1–3", [], function () { return gramCards(1, 3.5); });
  deck("gB", "Ngữ pháp", "Ngữ pháp Band B", "進階 · cấp 4–5", [], function () { return gramCards(4, 5.5); });
  deck("gC", "Ngữ pháp", "Ngữ pháp Band C", "Cấu trúc trong giáo trình C1–C2", ["dochieu-data.js", "chudec1-data.js"], function () {
    var out = [];
    [["DOCHIEU", "Đọc hiểu nâng cao"], ["CHUDEC1", "Chủ đề C1"]].forEach(function (src) {
      (window[src[0]] || []).forEach(function (l) { (l.g || []).forEach(function (g, j) { var x = g.x && g.x[0] || ["", ""]; out.push({ k: src[0] + l.n + "-" + j, f: g.p, p: "", vi: g.e, ex: x[0], exvi: x[1] || "", tag: src[1] + " · bài " + l.n, gram: 1 }); }); });
    });
    return out;
  });
  function courseWords(v, name) {
    return (window[v] || []).reduce(function (a, l) { (l.w || []).forEach(function (w) { a.push({ k: w[0], f: w[0], p: w[1], vi: w[3], ex: w[4] || "", tag: name + " · bài " + l.n }); }); return a; }, []);
  }
  deck("bc", "Giáo trình Band C", "Từ mới giáo trình Band C", "Văn hóa Đài Loan, Đọc hiểu nâng cao, Chủ đề C1", ["vanhoa-data.js", "dochieu-data.js", "chudec1-data.js"], function () {
    var seen = {}; return courseWords("VANHOA", "Văn hóa").concat(courseWords("DOCHIEU", "Đọc hiểu"), courseWords("CHUDEC1", "Chủ đề C1")).filter(function (c) { if (seen[c.k]) return false; seen[c.k] = 1; return true; });
  });
  deck("b1v", "Giáo trình Band C", "Từ vựng luyện đề B1", "30 chủ đề", ["b1units.js"], function () { var out = []; (window.B1UNITS || []).forEach(function (u) { (u.vocab || []).forEach(function (w) { out.push({ k: w[0], f: w[0], p: w[1], vi: w[2], tag: "B1 · " + u.vi }); }); }); return out; });
  deck("b2v", "Giáo trình Band C", "Từ vựng luyện đề B2", "30 chủ đề", ["b2units.js"], function () { var out = []; (window.B2UNITS || []).forEach(function (u) { (u.vocab || []).forEach(function (w) { out.push({ k: w[0], f: w[0], p: w[1], vi: w[2], tag: "B2 · " + u.vi }); }); }); return out; });
  deck("mine", "Thẻ của tôi", "Thẻ của tôi", "Từ bạn bấm “＋ Thẻ ôn tập”", [], function () { return LS(MINE_K, []).map(function (c) { return { k: c.w, f: c.w, p: c.p, vi: c.vi, ex: c.ex, tag: c.src }; }); });
  // Ghi chú: phần “Giáo trình Band C” gồm cả B1/B2 là các bộ từ luyện đề; tên nhóm hiển thị bên dưới.
  var GROUP_NAME = { "Giáo trình Band C": "Giáo trình và luyện đề" };
  var BYID = {}; DECKS.forEach(function (d) { BYID[d.id] = d; });
  var CACHE = {};
  function cards(id) {
    var d = BYID[id]; if (!d) return Promise.resolve([]);
    if (CACHE[id] && id !== "mine") return Promise.resolve(CACHE[id]);
    return Promise.all(d.need.map(load)).then(function () { var c = d.build() || []; CACHE[id] = c; return c; });
  }

  /* ---------- lịch ôn (giống Anki rút gọn) ---------- */
  var SRS_K = "xingg-srs";
  var DB = LS(SRS_K, {});           /* "deck|key" -> [due, interval, ease*100, reps, lapses] */
  var META = LS("xingg-srs-meta", { day: 0, newc: {}, streak: 0, last: 0, rev: 0, newLimit: 15, mode: "zh", auto: true, decks: ["v8L2"] });
  function saveDB() { LSset(SRS_K, DB); }
  function saveMeta() { LSset("xingg-srs-meta", META); }
  function rollDay() {
    var t = today();
    if (META.day !== t) { META.day = t; META.newc = {}; META.rev = 0; saveMeta(); }
  }
  rollDay();
  function rec(id, k) { return DB[id + "|" + k]; }
  function nextIvl(r, q) {
    var i = r ? r[1] : 0, e = r ? r[2] / 100 : 2.5, n = r ? r[3] : 0;
    if (q === 0) return 0;
    if (q === 1) return n === 0 ? 1 : Math.max(1, Math.round(i * 1.2));
    if (q === 2) return n === 0 ? 1 : n === 1 ? 3 : Math.max(i + 1, Math.round(i * e));
    return n === 0 ? 3 : Math.max(i + 2, Math.round(i * e * 1.3));
  }
  function grade(id, k, q) {
    var key = id + "|" + k, r = DB[key] || [0, 0, 250, 0, 0];
    var iv = nextIvl(r, q), e = r[2];
    if (q === 0) { e = Math.max(130, e - 20); r = [today(), 0, e, 0, r[4] + 1]; }
    else { if (q === 1) e = Math.max(130, e - 15); if (q === 3) e = Math.min(320, e + 15); r = [today() + iv, iv, e, r[3] + 1, r[4]]; }
    DB[key] = r; saveDB();
    var t = today(); if (META.last !== t) { META.streak = (META.last === t - 1) ? META.streak + 1 : 1; META.last = t; }
    META.rev++; saveMeta();
  }
  function ivlLabel(d) { if (d <= 0) return "<1 phút"; if (d === 1) return "1 ngày"; if (d < 30) return d + " ngày"; if (d < 365) return Math.round(d / 30) + " tháng"; return (d / 365).toFixed(1) + " năm"; }
  function deckStats(id, cs) {
    var t = today(), due = 0, learned = 0, seen = 0;
    cs.forEach(function (c) { var r = DB[id + "|" + c.k]; if (r) { seen++; if (r[3] > 0) learned++; if (r[0] <= t) due++; } });
    return { total: cs.length, due: due, learned: learned, fresh: cs.length - seen };
  }

  /* ---------- giọng đọc ---------- */
  var VOICE = null;
  function pv() { if (!("speechSynthesis" in window)) return; var vs = speechSynthesis.getVoices(); VOICE = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
  if ("speechSynthesis" in window) { pv(); try { speechSynthesis.addEventListener("voiceschanged", pv); } catch (e) {} }
  function say(t, rate) {
    if (!("speechSynthesis" in window) || !t) return;
    try { speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(String(t).replace(/[…⋯]+|＿+|\.\.\./g, "，")); u.lang = "zh-TW"; u.rate = rate || 0.85; if (VOICE) u.voice = VOICE;
    setTimeout(function () { speechSynthesis.speak(u); }, 30);
  }

  /* ---------- giao diện ---------- */
  var S = { view: "home", tab: "study", q: [], cur: null, flip: false, did: 0, id: null, again: 0 };
  var root = SEC.querySelector(".ot-root");

  function tabs() {
    return '<div class="ot-tabs" role="tablist"><button type="button" role="tab" data-tab="study" aria-selected="' + (S.tab === "study") + '">🃏 Ôn tập thẻ</button><button type="button" role="tab" data-tab="lock" aria-selected="' + (S.tab === "lock") + '">📱 Từ vựng trên màn hình khoá</button></div>';
  }

  function renderHome() {
    S.view = "home";
    if (S.tab === "lock") { renderLock(); return; }
    var groups = [];
    DECKS.forEach(function (d) { var g = groups.filter(function (x) { return x.g === d.g; })[0]; if (!g) groups.push(g = { g: d.g, ds: [] }); g.ds.push(d); });
    var sel = META.decks || [];
    root.innerHTML = tabs() +
      '<div class="ot-stat"><div><b data-st="due">…</b><span>thẻ đến hạn ôn</span></div><div><b data-st="new">…</b><span>thẻ mới hôm nay</span></div><div><b>' + (META.last >= today() - 1 ? META.streak : 0) + '</b><span>ngày học liên tiếp</span></div><div><b>' + META.rev + '</b><span>lượt ôn hôm nay</span></div></div>' +
      '<div class="ot-bar"><button type="button" class="btn ot-go" data-go>▶ Bắt đầu ôn</button>' +
      '<span class="ko-grp"><span>Mặt trước</span><span class="hc-seg">' + [["zh", "Chữ Hán"], ["vi", "Nghĩa Việt"], ["au", "Nghe"]].map(function (m) { return '<button type="button" data-mode="' + m[0] + '" aria-pressed="' + (META.mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</span></span>" +
      '<span class="ko-grp"><span>Thẻ mới mỗi ngày</span><span class="hc-seg">' + [5, 15, 30, 50].map(function (n) { return '<button type="button" data-nl="' + n + '" aria-pressed="' + (META.newLimit === n) + '">' + n + "</button>"; }).join("") + "</span></span>" +
      '<label class="ko-tg"><input type="checkbox" data-auto' + (META.auto ? " checked" : "") + "> Tự đọc</label></div>" +
      '<p class="ot-note">Chọn một hoặc nhiều bộ thẻ rồi bấm <b>Bắt đầu ôn</b>. Mỗi lần lật thẻ, bạn tự chấm <b>Quên / Khó / Nhớ / Dễ</b>; thẻ nhớ tốt sẽ quay lại sau vài ngày, vài tuần, thẻ hay quên sẽ gặp lại sớm hơn. Tiến độ lưu trong trình duyệt của bạn.</p>' +
      groups.map(function (g) {
        return '<div class="ot-grp"><h4>' + E(GROUP_NAME[g.g] || g.g) + '</h4><div class="ot-decks">' + g.ds.map(function (d) {
          return '<button type="button" class="ot-deck" data-deck="' + d.id + '" aria-pressed="' + (sel.indexOf(d.id) >= 0) + '"><b lang="zh-Hant-TW">' + E(d.name) + "</b><span>" + E(d.sub) + '</span><small data-ds="' + d.id + '">' + (d.need.length && !CACHE[d.id] ? "Bấm để chọn" : "…") + "</small></button>";
        }).join("") + "</div></div>";
      }).join("");
    refreshStats();
  }
  function refreshStats() {
    var sel = META.decks || [], tDue = 0, tNew = 0, pend = [];
    DECKS.forEach(function (d) {
      if (d.need.length && !CACHE[d.id] && sel.indexOf(d.id) < 0) return;
      pend.push(cards(d.id).then(function (cs) {
        var s = deckStats(d.id, cs), el = root.querySelector('[data-ds="' + d.id + '"]');
        if (el) el.innerHTML = s.total.toLocaleString("vi-VN") + " thẻ · đã thuộc " + s.learned + (s.due ? ' · <em>' + s.due + " cần ôn</em>" : "");
        if (sel.indexOf(d.id) >= 0) { tDue += s.due; tNew += Math.min(s.fresh, Math.max(0, META.newLimit - (META.newc[d.id] || 0))); }
      }).catch(function () { var el = root.querySelector('[data-ds="' + d.id + '"]'); if (el) el.textContent = "Không tải được dữ liệu"; }));
    });
    Promise.all(pend).then(function () {
      var a = root.querySelector('[data-st="due"]'), b = root.querySelector('[data-st="new"]');
      if (a) a.textContent = tDue; if (b) b.textContent = tNew;
    });
  }

  function buildQueue() {
    var sel = META.decks || [], t = today();
    return Promise.all(sel.map(function (id) { return cards(id).then(function (cs) { return { id: id, cs: cs }; }); })).then(function (arr) {
      var due = [], fresh = [];
      arr.forEach(function (x) {
        var left = Math.max(0, META.newLimit - (META.newc[x.id] || 0)), nn = 0;
        x.cs.forEach(function (c) {
          var r = DB[x.id + "|" + c.k];
          if (r) { if (r[0] <= t) due.push({ id: x.id, c: c, r: r }); }
          else if (nn < left) { fresh.push({ id: x.id, c: c, isNew: 1 }); nn++; }
        });
      });
      due.sort(function (a, b) { return a.r[0] - b.r[0]; });
      /* xen kẽ: cứ 3 thẻ ôn thì chèn 1 thẻ mới */
      var q = [], i = 0, j = 0;
      while (i < due.length || j < fresh.length) { for (var k = 0; k < 3 && i < due.length; k++) q.push(due[i++]); if (j < fresh.length) q.push(fresh[j++]); }
      return q;
    });
  }

  function startStudy() {
    if (!(META.decks || []).length) { flash("Hãy chọn ít nhất một bộ thẻ."); return; }
    root.innerHTML = '<p class="vl-load">Đang chuẩn bị thẻ…</p>';
    buildQueue().then(function (q) {
      S.q = q; S.did = 0; S.again = 0; S.view = "study";
      if (!q.length) { renderDone(true); return; }
      nextCard();
    });
  }
  function nextCard() {
    if (!S.q.length) { renderDone(false); return; }
    S.cur = S.q.shift(); S.flip = false; renderCard();
  }
  function frontHTML(c) {
    var m = META.mode;
    if (c.gram) return '<div class="ot-f gram" lang="zh-Hant-TW">' + E(c.f) + '</div><div class="ot-tag">Cấu trúc ngữ pháp · nhớ nghĩa và cách dùng</div>';
    if (m === "vi") return '<div class="ot-f vi">' + E(c.vi) + '</div><div class="ot-tag">Nói hoặc viết ra tiếng Trung, rồi lật thẻ</div>';
    if (m === "au") return '<button type="button" class="ot-au" data-say-front aria-label="Nghe lại">🔊</button><div class="ot-tag">Nghe rồi đoán chữ và nghĩa</div>';
    return '<div class="ot-f' + (c.sent ? " sent" : "") + '" lang="zh-Hant-TW">' + E(c.f) + "</div>";
  }
  function backHTML(c) {
    var h = '<div class="ot-f' + (c.sent || c.gram ? " sent" : "") + '" lang="zh-Hant-TW">' + E(c.f) + "</div>";
    if (c.p) h += '<div class="ot-py">' + E(c.p) + "</div>";
    h += '<div class="ot-vi">' + E(c.vi) + "</div>";
    if (c.note) h += '<div class="ot-note2">' + E(c.note) + "</div>";
    if (c.ex) h += '<div class="ot-ex"><span lang="zh-Hant-TW">' + E(c.ex) + "</span>" + (c.exp ? "<i>" + E(c.exp) + "</i>" : "") + (c.exvi ? "<small>" + E(c.exvi) + "</small>" : "") + "</div>";
    return h;
  }
  function renderCard() {
    var it = S.cur, c = it.c, r = DB[it.id + "|" + c.k];
    var left = S.q.length + 1;
    root.innerHTML =
      '<div class="ko-top"><button type="button" class="btn-s" data-home>← Bộ thẻ</button><span class="ko-crumb">' + E(BYID[it.id].name) + (c.tag ? " · " + E(c.tag) : "") + (it.isNew ? ' · <em class="ot-new">mới</em>' : "") + '</span><span class="ot-left">còn ' + left + " thẻ</span></div>" +
      '<div class="ot-card' + (S.flip ? " flip" : "") + '" tabindex="0" data-flip role="button" aria-label="Lật thẻ">' +
        '<div class="ot-face">' + (S.flip ? backHTML(c) : frontHTML(c)) + '</div>' +
        '<button type="button" class="ot-spk" data-say aria-label="Nghe">🔊</button>' +
      "</div>" +
      (S.flip
        ? '<div class="ot-grade">' + [[0, "Quên", "q0"], [1, "Khó", "q1"], [2, "Nhớ", "q2"], [3, "Dễ", "q3"]].map(function (g) { return '<button type="button" class="ot-g ' + g[2] + '" data-q="' + g[0] + '"><b>' + g[1] + "</b><small>" + ivlLabel(nextIvl(r, g[0])) + "</small><kbd>" + (g[0] + 1) + "</kbd></button>"; }).join("") + "</div>"
        : '<div class="ot-grade one"><button type="button" class="btn" data-flip>Lật thẻ <kbd>Space</kbd></button></div>') +
      '<div class="ot-prog"><i style="width:' + Math.round(S.did / (S.did + left) * 100) + '%"></i></div>';
    if (!S.flip && META.mode === "au") say(c.ex && c.gram ? c.ex : c.f);
    if (S.flip && META.auto && META.mode !== "au") say(c.gram ? c.ex : c.f);
  }
  function doGrade(q) {
    var it = S.cur; if (!it) return;
    grade(it.id, it.c.k, q);
    if (it.isNew) { META.newc[it.id] = (META.newc[it.id] || 0) + 1; saveMeta(); it.isNew = 0; }
    S.did++;
    if (q === 0) { S.again++; S.q.splice(Math.min(3, S.q.length), 0, it); }
    try { if (window.XACC && S.did % 20 === 0) XACC.done("ontap-" + today()); } catch (e) {}
    nextCard();
  }
  function renderDone(empty) {
    S.view = "done";
    root.innerHTML = '<div class="ot-done"><div class="ot-big">' + (empty ? "🎉" : "✅") + "</div><h3>" + (empty ? "Hôm nay không còn thẻ nào cần ôn" : "Xong lượt ôn hôm nay!") + "</h3><p>" +
      (empty ? "Bạn có thể chọn thêm bộ thẻ, tăng số thẻ mới mỗi ngày, hoặc quay lại vào ngày mai." : "Bạn đã ôn " + S.did + " lượt" + (S.again ? ", trong đó " + S.again + " lần bấm Quên" : "") + ". Thẻ sẽ tự quay lại đúng lúc bạn sắp quên.") +
      '</p><div class="ot-bar" style="justify-content:center"><button type="button" class="btn" data-home>← Về bộ thẻ</button><button type="button" class="btn-s" data-tab="lock">📱 Đưa từ lên màn hình khoá</button></div></div>';
  }
  var flashT;
  function flash(msg) { var el = SEC.querySelector(".ot-flash"); if (!el) { el = document.createElement("div"); el.className = "ot-flash"; SEC.appendChild(el); } el.textContent = msg; el.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { el.hidden = true; }, 2600); }

  /* ---------- Từ vựng trên màn hình khoá ---------- */
  var WP = LS("xingg-wp", { src: "learn", lv: 2, n: 3, theme: "red", size: "auto" });
  function saveWP() { LSset("xingg-wp", WP); }
  /* danh sách từ cho hôm nay: ưu tiên thẻ đang học, sau đó tới cấp đã chọn */
  function wordsForDay(n, dayNo) {
    var rows = v8rows(), out = [], t = dayNo || today();
    if (WP.src === "learn") {
      var keys = Object.keys(DB).filter(function (k) { return /^v8|^mine|^bc|^b1v|^b2v|^chuhan/.test(k); });
      keys.sort(function (a, b) { return DB[a][0] - DB[b][0]; });
      var map = {}; rows.forEach(function (r) { map[r[0] + "|" + r[3]] = r; });
      var mine = {}; LS(MINE_K, []).forEach(function (c) { mine[c.w] = c; });
      keys.forEach(function (k) {
        if (out.length >= n * 7) return;
        var id = k.split("|")[0], key = k.slice(id.length + 1);
        if (/^v8/.test(id) && map[key]) { var c = v8card(map[key]); out.push({ w: c.f.split("/")[0], p: c.p, vi: c.vi }); }
        else if (id === "mine" && mine[key]) out.push({ w: mine[key].w, p: mine[key].p, vi: mine[key].vi });
        else if (CACHE[id]) { var cc = CACHE[id].filter(function (x) { return x.k === key; })[0]; if (cc && cc.f.length <= 6) out.push({ w: cc.f, p: cc.p, vi: cc.vi }); }
      });
    }
    if (out.length < n) {
      var pool = rows.filter(function (r) { return r[3] === WP.lv; });
      for (var i = 0; out.length < Math.max(n * 7, n) && i < pool.length; i++) {
        var r = pool[(t * 7 + i * 131) % pool.length]; var c2 = v8card(r);
        if (!out.some(function (x) { return x.w === c2.f.split("/")[0]; })) out.push({ w: c2.f.split("/")[0], p: c2.p, vi: c2.vi });
      }
    }
    /* xoay vòng theo ngày để mỗi ngày một nhóm khác */
    var start = (t * n) % Math.max(1, out.length), res = [];
    for (var j = 0; j < n && j < out.length; j++) res.push(out[(start + j) % out.length]);
    return res;
  }
  var THEMES = {
    red: { bg1: "#7A1E20", bg2: "#2B0B0C", ink: "#FFF6F3", sub: "#F5C9C4", acc: "#FFD27A", card: "rgba(255,255,255,.08)" },
    light: { bg1: "#FBF7F2", bg2: "#EADBD6", ink: "#1E1715", sub: "#7A5F5B", acc: "#982A2B", card: "rgba(152,42,43,.07)" },
    dark: { bg1: "#16181D", bg2: "#050607", ink: "#F2EFEA", sub: "#A7A29B", acc: "#E3716F", card: "rgba(255,255,255,.06)" },
    jade: { bg1: "#1F4D3F", bg2: "#0B1F19", ink: "#F1FAF5", sub: "#BFE3D3", acc: "#FFE29A", card: "rgba(255,255,255,.08)" }
  };
  var SIZES = { auto: null, iphone: [1179, 2556], iphonemax: [1290, 2796], android: [1080, 2400], tablet: [1640, 2360] };
  function wpSize() {
    var s = SIZES[WP.size];
    if (s) return s;
    if (!navigator.maxTouchPoints) return SIZES.iphone; /* máy tính: mặc định khổ iPhone */
    var dpr = Math.min(3, window.devicePixelRatio || 2), w = Math.round(screen.width * dpr), h = Math.round(screen.height * dpr);
    if (w > h) { var t = w; w = h; h = t; }
    if (w < 900) { var k = 1179 / w; w = 1179; h = Math.round(h * k); }
    return [w, h];
  }
  function wrapText(ctx, text, maxW) {
    var words = String(text).split(/(\s+)/), lines = [], cur = "";
    words.forEach(function (w) { var t = cur + w; if (ctx.measureText(t).width > maxW && cur.trim()) { lines.push(cur.trim()); cur = w.trim() ? w : ""; } else cur = t; });
    if (cur.trim()) lines.push(cur.trim());
    return lines.slice(0, 2);
  }
  function drawWallpaper(cv, words) {
    var sz = wpSize(), W = sz[0], H = sz[1], th = THEMES[WP.theme] || THEMES.red;
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d"), u = W / 1179;
    var g = x.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, th.bg1); g.addColorStop(1, th.bg2);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    /* hoa văn chữ 學 mờ phía sau */
    x.save(); x.globalAlpha = 0.06; x.fillStyle = th.ink; x.font = "900 " + Math.round(900 * u) + 'px "Noto Serif TC", serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("學", W * 0.78, H * 0.3); x.restore();
    /* phần trên để trống cho đồng hồ màn hình khoá (~34%) */
    var top = H * 0.36, bottom = H * 0.86, n = words.length, slot = (bottom - top) / Math.max(1, n);
    var big = Math.min(n === 1 ? 260 : n <= 3 ? 170 : 120, slot * 0.42 / u) * u;
    x.textAlign = "center";
    words.forEach(function (w, i) {
      var cy = top + slot * i + slot * 0.5;
      x.fillStyle = th.card; var bw = W * 0.86, bh = slot * 0.88; roundRect(x, (W - bw) / 2, cy - bh / 2, bw, bh, 48 * u); x.fill();
      x.fillStyle = th.ink; x.textBaseline = "alphabetic";
      var hz = w.w.length > 4 ? big * 4.4 / w.w.length : big;
      x.font = "700 " + Math.round(hz) + 'px "Noto Serif TC", "PMingLiU", serif';
      x.fillText(w.w, W / 2, cy - bh * 0.06);
      x.fillStyle = th.acc; x.font = "600 " + Math.round(big * 0.3) + 'px "Be Vietnam Pro", system-ui, sans-serif';
      x.fillText(w.p, W / 2, cy + big * 0.3);
      x.fillStyle = th.sub; x.font = "500 " + Math.round(big * 0.26) + 'px "Be Vietnam Pro", system-ui, sans-serif';
      wrapText(x, w.vi, bw * 0.86).forEach(function (ln, j) { x.fillText(ln, W / 2, cy + big * 0.68 + j * big * 0.34); });
    });
    x.fillStyle = th.sub; x.globalAlpha = 0.75; x.font = "600 " + Math.round(30 * u) + 'px "Be Vietnam Pro", system-ui, sans-serif';
    var d = new Date();
    x.fillText("XING.G TOCFL · từ vựng ngày " + d.getDate() + "/" + (d.getMonth() + 1), W / 2, H * 0.93);
    x.globalAlpha = 1;
  }
  function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

  var deferredPrompt = null;
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; var b = root && root.querySelector("[data-install]"); if (b) b.hidden = false; });
  function isStandalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function renderLock() {
    S.view = "home";
    var wod = wordsForDay(1)[0];
    var ws = wordsForDay(WP.n);
    root.innerHTML = tabs() +
      '<div class="ot-lock">' +
        '<div class="ot-wod"><span class="ot-wl">Từ của hôm nay</span>' + (wod ? '<b lang="zh-Hant-TW">' + E(wod.w) + "</b><i>" + E(wod.p) + "</i><span>" + E(wod.vi) + '</span><button type="button" class="btn-s" data-sayw="' + E(wod.w) + '">🔊 Nghe</button>' : "<span>Chưa có dữ liệu.</span>") + "</div>" +
        '<div class="ot-wpbox"><h4>① Hình nền màn hình khoá có từ vựng</h4><p class="ot-note">Web tạo một hình nền đúng kích thước điện thoại, phần trên để trống cho đồng hồ. Tải về rồi đặt làm hình nền màn hình khoá: mỗi lần mở máy là thấy từ. Mỗi ngày bấm tạo lại sẽ có nhóm từ mới.</p>' +
          '<div class="ot-opts">' +
            '<label>Lấy từ<select data-wp="src"><option value="learn"' + (WP.src === "learn" ? " selected" : "") + '>Thẻ tôi đang ôn</option><option value="lv"' + (WP.src === "lv" ? " selected" : "") + ">Theo cấp độ</option></select></label>" +
            '<label>Cấp<select data-wp="lv">' + LVN.map(function (n, i) { return '<option value="' + i + '"' + (WP.lv === i ? " selected" : "") + ">" + LVZ[i] + " · " + n + "</option>"; }).join("") + "</select></label>" +
            '<label>Số từ<select data-wp="n">' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (WP.n === n ? " selected" : "") + ">" + n + " từ</option>"; }).join("") + "</select></label>" +
            '<label>Màu<select data-wp="theme">' + [["red", "Đỏ XING.G"], ["light", "Sáng"], ["dark", "Tối"], ["jade", "Xanh ngọc"]].map(function (t) { return '<option value="' + t[0] + '"' + (WP.theme === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>" +
            '<label>Kích thước<select data-wp="size">' + [["auto", "Theo máy này"], ["iphone", "iPhone (1179×2556)"], ["iphonemax", "iPhone Pro Max"], ["android", "Android (1080×2400)"], ["tablet", "Máy tính bảng"]].map(function (t) { return '<option value="' + t[0] + '"' + (WP.size === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>" +
          "</div>" +
          '<div class="ot-wpwrap"><canvas class="ot-cv" aria-label="Xem trước hình nền"></canvas><div class="ot-wpside"><ul class="ot-wlist">' + ws.map(function (w) { return '<li><b lang="zh-Hant-TW">' + E(w.w) + "</b> " + E(w.p) + " · " + E(w.vi) + "</li>"; }).join("") + '</ul><div class="ot-bar"><button type="button" class="btn" data-dl>⬇ Tải hình nền</button><button type="button" class="btn-s" data-shuffle>↻ Đổi nhóm từ</button></div>' +
          '<details class="ot-how"><summary>Cách đặt làm hình nền màn hình khoá</summary><p><b>iPhone:</b> mở ảnh vừa tải trong Ảnh → nút Chia sẻ → <i>Dùng làm hình nền</i> → chọn <i>Đặt làm màn hình khoá</i>. Có thể kéo ảnh để đồng hồ nằm ở vùng trống phía trên.</p><p><b>Android:</b> mở ảnh trong Thư viện/Google Photos → ⋮ → <i>Đặt làm hình nền</i> → <i>Màn hình khoá</i> (hoặc cả hai).</p><p><b>Máy tính:</b> chuột phải vào ảnh → Đặt làm hình nền.</p></details></div></div>' +
        "</div>" +
        '<div class="ot-wpbox"><h4>② Cài XING.G như một ứng dụng trên màn hình chờ</h4><p class="ot-note">Cài xong, biểu tượng con vịt XING.G nằm trên màn hình chờ như một ứng dụng, chạm vào là mở ngay phần ôn tập, không cần gõ địa chỉ web.</p>' +
          (isStandalone() ? '<p class="ot-ok">✓ Bạn đang mở XING.G dưới dạng ứng dụng.</p>' :
            '<div class="ot-bar"><button type="button" class="btn" data-install' + (deferredPrompt ? "" : " hidden") + ">＋ Cài ứng dụng</button></div>" +
            (isIOS ? '<p class="ot-note"><b>iPhone/iPad (Safari):</b> bấm nút Chia sẻ <span aria-hidden="true">⬆︎</span> ở thanh dưới → <i>Thêm vào MH chính</i> → <i>Thêm</i>.</p>' : '<p class="ot-note"><b>Android (Chrome):</b> nếu không thấy nút Cài, bấm ⋮ ở góc trên → <i>Thêm vào màn hình chính</i> → <i>Cài đặt</i>. <b>Máy tính (Chrome/Edge):</b> bấm biểu tượng cài đặt ở cuối thanh địa chỉ.</p>')) +
        "</div>" +
        '<div class="ot-wpbox"><h4>③ Nhắc từ vựng mỗi ngày bằng thông báo</h4><p class="ot-note">Bật thông báo để điện thoại hiện một từ mới mỗi ngày trên màn hình khoá. Thông báo tự động hằng ngày chạy được trên Android (Chrome) khi đã cài ứng dụng ở bước ②; trên iPhone, Apple chỉ cho web gửi thông báo qua máy chủ đẩy nên hiện chưa hỗ trợ. Bạn vẫn có thể bấm “Gửi thử” để xem.</p>' +
          '<div class="ot-bar"><button type="button" class="btn" data-notify>🔔 Bật nhắc từ mỗi ngày</button><button type="button" class="btn-s" data-test>Gửi thử một thông báo</button></div><p class="ot-note" data-nstate></p></div>' +
        '<p class="ot-fine">Widget thật sự trên màn hình chờ (ô vuông tự đổi từ) chỉ ứng dụng cài từ App Store/CH Play mới làm được. Trên web, ba cách trên là gần nhất: hình nền màn hình khoá, biểu tượng ứng dụng và thông báo hằng ngày.</p>' +
      "</div>";
    var cv = root.querySelector(".ot-cv");
    var draw = function () { drawWallpaper(cv, ws); };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 80px "Noto Serif TC"', ws.map(function (w) { return w.w; }).join("")), document.fonts.load('600 40px "Be Vietnam Pro"')]).then(draw, draw); else draw();
    nstate();
  }
  var shuffleN = 0;
  function nstate() {
    var el = root.querySelector("[data-nstate]"); if (!el) return;
    if (!("Notification" in window)) { el.textContent = "Trình duyệt này không hỗ trợ thông báo."; return; }
    var p = Notification.permission, on = LS("xingg-notify", false);
    el.textContent = p === "granted" ? (on ? "Đã bật nhắc hằng ngày." + (isStandalone() ? "" : " Hãy cài ứng dụng (bước ②) để thông báo tự đến cả khi không mở web.") : "Đã cho phép thông báo.") : p === "denied" ? "Bạn đã chặn thông báo cho trang này. Mở cài đặt trang trong trình duyệt để cho phép lại." : "";
  }
  /* lưu 30 ngày “từ của hôm nay” vào bộ nhớ đệm để service worker đọc khi gửi thông báo */
  function storeWod() {
    if (!("caches" in window)) return Promise.resolve();
    var t = today(), list = [];
    for (var i = 0; i < 30; i++) { var w = wordsForDay(1, t + i)[0]; if (w) list.push({ d: t + i, w: w.w, p: w.p, vi: w.vi }); }
    return caches.open("xingg-wod").then(function (c) { return c.put("wod.json", new Response(JSON.stringify(list), { headers: { "Content-Type": "application/json" } })); }).catch(function () {});
  }
  function swReg() { return ("serviceWorker" in navigator) ? navigator.serviceWorker.getRegistration().then(function (r) { return r || navigator.serviceWorker.register("sw.js"); }).then(function () { return navigator.serviceWorker.ready; }) : Promise.reject(new Error("no-sw")); }
  function showTest() {
    var w = wordsForDay(1)[0]; if (!w) return;
    var title = "📚 " + w.w + "  " + w.p, body = w.vi + " · Chạm để ôn tập trên XING.G";
    swReg().then(function (reg) { return reg.showNotification(title, { body: body, icon: "icon-192.png", badge: "icon-192.png", tag: "xingg-wod", data: { url: "./#ontap" } }); })
      .catch(function () { try { new Notification(title, { body: body, icon: "icon-192.png" }); } catch (e) { flash("Không gửi được thông báo trên trình duyệt này."); } });
  }
  function enableNotify() {
    if (!("Notification" in window)) { flash("Trình duyệt này không hỗ trợ thông báo."); return; }
    Notification.requestPermission().then(function (p) {
      if (p !== "granted") { nstate(); return; }
      LSset("xingg-notify", true);
      storeWod().then(swReg).then(function (reg) {
        if (reg.periodicSync) {
          return navigator.permissions.query({ name: "periodic-background-sync" }).then(function (st) {
            if (st.state === "granted") return reg.periodicSync.register("xingg-wod", { minInterval: 20 * 60 * 60 * 1000 });
          }).catch(function () {});
        }
      }).then(function () { showTest(); nstate(); }, function () { showTest(); nstate(); });
    });
  }
  /* mở web mỗi ngày: làm mới danh sách từ cho service worker */
  if (LS("xingg-notify", false)) setTimeout(storeWod, 4000);

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-tab]"))) { S.tab = b.getAttribute("data-tab"); renderHome(); return; }
    if ((b = t.closest("[data-deck]"))) {
      var id = b.getAttribute("data-deck"), sel = META.decks || [], i = sel.indexOf(id);
      if (i >= 0) sel.splice(i, 1); else sel.push(id);
      META.decks = sel; saveMeta(); b.setAttribute("aria-pressed", i < 0); refreshStats(); return;
    }
    if ((b = t.closest("[data-mode]"))) { META.mode = b.getAttribute("data-mode"); saveMeta(); b.parentNode.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); return; }
    if ((b = t.closest("[data-nl]"))) { META.newLimit = +b.getAttribute("data-nl"); saveMeta(); renderHome(); return; }
    if (t.closest("[data-go]")) { startStudy(); return; }
    if (t.closest("[data-home]")) { try { speechSynthesis.cancel(); } catch (e) {} renderHome(); return; }
    if (t.closest("[data-say]") || t.closest("[data-say-front]")) { ev.stopPropagation(); var c = S.cur && S.cur.c; if (c) say(c.gram ? c.ex : c.f); return; }
    if ((b = t.closest("[data-q]"))) { doGrade(+b.getAttribute("data-q")); return; }
    if (t.closest("[data-flip]") && S.view === "study" && !S.flip) { S.flip = true; renderCard(); return; }
    if ((b = t.closest("[data-sayw]"))) { say(b.getAttribute("data-sayw")); return; }
    if (t.closest("[data-dl]")) {
      var cv = root.querySelector(".ot-cv");
      cv.toBlob(function (blob) {
        var a = document.createElement("a"), d = new Date();
        a.href = URL.createObjectURL(blob); a.download = "xingg-hinh-nen-" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() + ".png";
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }, "image/png");
      try { if (window.XACC) XACC.done("hinhnen-" + today()); } catch (e) {}
      return;
    }
    if (t.closest("[data-shuffle]")) { shuffleN++; var ws = wordsForDay(WP.n, today() + shuffleN * 17); var cv2 = root.querySelector(".ot-cv"); drawWallpaper(cv2, ws); root.querySelector(".ot-wlist").innerHTML = ws.map(function (w) { return '<li><b lang="zh-Hant-TW">' + E(w.w) + "</b> " + E(w.p) + " · " + E(w.vi) + "</li>"; }).join(""); return; }
    if (t.closest("[data-install]")) { if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(function () { deferredPrompt = null; renderLock(); }); } return; }
    if (t.closest("[data-notify]")) { enableNotify(); return; }
    if (t.closest("[data-test]")) { if ("Notification" in window && Notification.permission === "granted") showTest(); else enableNotify(); return; }
  });
  root.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.matches("[data-auto]")) { META.auto = t.checked; saveMeta(); return; }
    if (t.matches("[data-wp]")) { var k = t.getAttribute("data-wp"); WP[k] = /^(lv|n)$/.test(k) ? +t.value : t.value; saveWP(); renderLock(); }
  });
  document.addEventListener("keydown", function (ev) {
    if (S.view !== "study" || !SEC.offsetParent) return;
    if (/INPUT|TEXTAREA|SELECT/.test((ev.target.tagName || ""))) return;
    if (ev.key === " " || ev.key === "Enter") { if (!S.flip) { ev.preventDefault(); S.flip = true; renderCard(); } return; }
    if (S.flip && /^[1-4]$/.test(ev.key)) { ev.preventDefault(); doGrade(+ev.key - 1); }
  });
  /* mở từ biểu tượng ứng dụng: #ontap?lock */
  if (/^#ontap-lock/.test(location.hash)) S.tab = "lock";
  renderHome();
  /* đăng ký service worker (không lưu đệm trang) để có thể cài web như ứng dụng */
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
