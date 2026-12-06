/* XING.G — Thi thử TOCFL tổng hợp: mỗi lần bấm là một đề mới, ghép từ toàn bộ ngân hàng câu hỏi của web.
   Nghe (máy đọc giọng zh-TW) + Đọc, bấm giờ, chấm điểm, quy đổi ước lượng sang thang 80 điểm mỗi phần. */
(function () {
  "use strict";
  var SEC = document.getElementById("thitong");
  if (!SEC) return;
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var loaded = {};
  function load(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src + "?v=tw"; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error(src)); }; document.head.appendChild(s); });
    return loaded[src];
  }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickN(a, n) { return shuf(a).slice(0, n); }
  function mkQ(o) { /* xáo đáp án, giữ đúng chỉ số */
    var idx = o.opts.map(function (_, i) { return i; }), sh = o.noShuffle ? idx : shuf(idx);
    o.opts = sh.map(function (i) { return o.opts[i]; }); o.a = sh.indexOf(o.a); return o;
  }

  /* ngưỡng cấp chứng chỉ (tổng và từng phần, thang 80 mỗi phần) theo quy định cấp chứng chỉ “聽讀能力” của 華測會 */
  var CUT = {
    A: [["基礎級 (A2)", 120, 51, 53], ["入門級 (A1)", 83, 37, 38]],
    B: [["高階級 (B2)", 125, 53, 56], ["進階級 (B1)", 94, 42, 44]],
    C: [["精通級 (C2)", 130, 54, 61], ["流利級 (C1)", 102, 46, 47]]
  };
  var NEED = {
    A: ["vlessons.js", "karaoke-data.js"],
    B: ["b1units.js", "b2units.js", "karaoke-data.js"],
    C: ["b2units.js", "dochieu-data.js", "chudec1-data.js", "vanhoa-data.js", "karaoke-data.js"]
  };
  var LENS = { mini: { L: 15, R: 20, tL: 20, tR: 25, name: "Đề rút gọn" }, full: { L: 50, R: 50, tL: 60, tR: 60, name: "Đề đầy đủ" } };

  /* ---------- ngân hàng câu hỏi ---------- */
  function v8() { return (window.VOCAB8K && VOCAB8K.rows) || []; }
  function clean(w) { return String(w).replace(/\(.*?\)/g, "").split("/")[0]; }
  function sameBand(d, b) { return d.b === b; }

  /* nghe câu, chọn câu đáp phù hợp (từ hội thoại karaoke) */
  function qNextLine(band, n) {
    var K = (window.KARAOKE || []).filter(function (d) { return sameBand(d, band); }), all = [], out = [];
    K.forEach(function (d) { d.L.forEach(function (l) { all.push(l[1]); }); });
    var pairs = [];
    K.forEach(function (d) { for (var i = 0; i < d.L.length - 1; i++) if (d.L[i][0] !== d.L[i + 1][0]) pairs.push([d, i]); });
    pickN(pairs, n).forEach(function (p) {
      var d = p[0], i = p[1], ans = d.L[i + 1][1];
      var wrong = pickN(all.filter(function (s) { return s !== ans && s !== d.L[i][1] && Math.abs(s.length - ans.length) < Math.max(8, ans.length * 0.6); }), 3);
      if (wrong.length < 3) return;
      out.push(mkQ({ sec: "L", type: "Hỏi đáp", lead: "Nghe câu nói, chọn câu đáp phù hợp nhất.", audio: [[d.sp[d.L[i][0]], d.L[i][1]]], opts: [ans].concat(wrong), a: 0, tr: d.L[i][0] + "：" + d.L[i][1], note: "Bài “" + d.t + "” (" + d.vi + ")." }));
    });
    return out;
  }
  /* nghe đoạn hội thoại, chọn chủ đề (karaoke) */
  function qGist(band, n) {
    var K = (window.KARAOKE || []).filter(function (d) { return sameBand(d, band); }), out = [];
    pickN(K, n).forEach(function (d) {
      var st = Math.floor(Math.random() * Math.max(1, d.L.length - 4)), seg = d.L.slice(st, st + 4);
      var wrong = pickN(K.filter(function (x) { return x !== d && x.cx !== d.cx; }), 3).map(function (x) { return x.t; });
      out.push(mkQ({ sec: "L", type: "Hội thoại", lead: "Nghe đoạn hội thoại. 這段對話最可能是在談什麼？", audio: seg.map(function (l) { return [d.sp[l[0]], l[1]]; }).concat([["q", "這段對話最可能是在談什麼？"]]), opts: [d.t].concat(wrong), a: 0, tr: seg.map(function (l) { return l[0] + "：" + l[1]; }).join("\n"), note: d.vi + "." }));
    });
    return out;
  }
  /* nghe từ, chọn chữ */
  function qHearWord(lvs, n) {
    var rows = v8().filter(function (r) { return lvs.indexOf(r[3]) >= 0 && clean(r[0]).length >= 2; }), out = [];
    pickN(rows, n).forEach(function (r) {
      var w = clean(r[0]), len = w.length;
      var wrong = pickN(rows.filter(function (x) { var c = clean(x[0]); return c !== w && c.length === len && (c[0] === w[0] || c[len - 1] === w[len - 1] || Math.random() < 0.08); }), 3).map(function (x) { return clean(x[0]); });
      if (wrong.length < 3) wrong = wrong.concat(pickN(rows.filter(function (x) { return clean(x[0]) !== w && wrong.indexOf(clean(x[0])) < 0; }), 3 - wrong.length).map(function (x) { return clean(x[0]); }));
      out.push(mkQ({ sec: "L", type: "Nghe từ", lead: "Nghe và chọn từ bạn nghe được.", audio: [["f", w]], opts: [w].concat(wrong), a: 0, tr: w + ", " + r[1], note: r[1] + ", " + (r[5] || "") }));
    });
    return out;
  }
  /* nghe câu, chọn nghĩa (câu ví dụ bài học từ vựng cấp A) */
  function sentsA() {
    var V = window.VLESSONS; if (!V) return [];
    var ids = {}, out = [];
    V.L.forEach(function (l) { if (l[0] <= 3) (l[6] || []).forEach(function (wi) { (V.EX[wi] || []).forEach(function (e) { ids[e[0]] = 1; }); }); });
    Object.keys(ids).forEach(function (i) { var s = V.S[+i]; if (s && s[0].length <= 22) out.push(s); });
    return out;
  }
  function qSentMeaning(sec, n) {
    var S = sentsA(), out = [];
    pickN(S, n).forEach(function (s) {
      var wrong = pickN(S.filter(function (x) { return x !== s; }), 3).map(function (x) { return x[2]; });
      var q = { sec: sec, type: sec === "L" ? "Nghe hiểu câu" : "Hiểu câu", opts: [s[2]].concat(wrong), a: 0, note: s[1] };
      if (sec === "L") { q.lead = "Nghe câu, chọn nghĩa đúng."; q.audio = [["f", s[0]]]; q.tr = s[0]; }
      else { q.lead = "Chọn nghĩa đúng của câu."; q.stem = s[0]; }
      out.push(mkQ(q));
    });
    return out;
  }
  /* nghe hội thoại có câu hỏi (ngân hàng luyện đề B1/B2) */
  function qUnitsListen(vars, n) {
    var pool = [];
    vars.forEach(function (v) { (window[v] || []).forEach(function (u) { (u.nghe || []).forEach(function (q) { pool.push([u, q]); }); }); });
    return pickN(pool, n).map(function (x) {
      var q = x[1];
      var aud = q.d.map(function (l) { var m = /^(男|女)[：:]\s*/.exec(l); return [m ? (m[1] === "男" ? "m" : "f") : "f", l.replace(/^(男|女)[：:]\s*/, "")]; }).concat([["q", q.q]]);
      return mkQ({ sec: "L", type: "Hội thoại", lead: "Nghe hội thoại và câu hỏi, chọn đáp án đúng.", audio: aud, qtext: q.q, opts: q.o.slice(), a: q.a, tr: q.d.join("\n") + "\n問：" + q.q, note: q.n || "" });
    });
  }
  /* đoạn văn ngắn đọc to (段落): lấy đoạn trong bài đọc luyện đề */
  function qMonologue(vars, n) {
    var pool = [];
    vars.forEach(function (v) { (window[v] || []).forEach(function (u) { (u.van || []).concat(u.doc || []).forEach(function (p) { (p.qs || []).forEach(function (q) { var txt = p.t.join(""); if (txt.length <= 260) pool.push([txt, q]); }); }); }); });
    return pickN(pool, n).map(function (x) {
      return mkQ({ sec: "L", type: "Đoạn văn", lead: "Nghe đoạn văn và câu hỏi, chọn đáp án đúng.", audio: [["f", x[0].replace(/【[^】]*】/g, "")], ["q", x[1].q]], qtext: x[1].q, opts: x[1].o.slice(), a: x[1].a, tr: x[0], note: x[1].n || "" });
    });
  }
  /* ---- đọc ---- */
  function qGrammar(lo, hi, n) {
    var G = window.GRAMMAR, pool = []; if (!G) return [];
    G.points.forEach(function (p) { var l = parseFloat(p.lv); if (l >= lo && l <= hi) (p.q || []).forEach(function (q) { pool.push([p, q]); }); });
    return pickN(pool, n).map(function (x) { var p = x[0], q = x[1]; return mkQ({ sec: "R", type: "Chọn từ điền", lead: "Chọn từ thích hợp điền vào chỗ trống.", stem: q.s, opts: q.o.slice(), a: q.a, note: p.vi + ", " + p.pt }); });
  }
  function qWordMeaning(lvs, n) {
    var rows = v8().filter(function (r) { return lvs.indexOf(r[3]) >= 0 && r[5]; }), out = [];
    pickN(rows, n).forEach(function (r) {
      var pos = String(r[2]).split("/")[0];
      var wrong = pickN(rows.filter(function (x) { return x !== r && String(x[2]).split("/")[0] === pos && x[5] !== r[5]; }), 3).map(function (x) { return x[5]; });
      if (wrong.length < 3) return;
      out.push(mkQ({ sec: "R", type: "Từ vựng", lead: "「" + clean(r[0]) + "」 nghĩa là gì?", stem: clean(r[0]), opts: [r[5]].concat(wrong), a: 0, note: clean(r[0]) + ", " + r[1] }));
    });
    return out;
  }
  function qUnitsCau(vars, n) {
    var pool = []; vars.forEach(function (v) { (window[v] || []).forEach(function (u) { (u.cau || []).forEach(function (q) { pool.push(q); }); }); });
    return pickN(pool, n).map(function (q) { return mkQ({ sec: "R", type: "Chọn từ điền", lead: "Chọn từ thích hợp điền vào chỗ trống.", stem: q.q, opts: q.o.slice(), a: q.a, note: q.n || "" }); });
  }
  function qUnitsDien(vars, n) { /* đoạn văn điền từ: mỗi chỗ trống là một câu */
    var pool = []; vars.forEach(function (v) { (window[v] || []).forEach(function (u) { (u.dien || []).forEach(function (d) { pool.push(d); }); }); });
    var out = [];
    shuf(pool).some(function (d) {
      var txt = d.t.join("\n");
      d.items.forEach(function (it, k) {
        var shown = txt.replace(/\[(\d+)\]/g, function (m, g) { return +g === k + 1 ? "【　" + (k + 1) + "　】" : "（" + g + "）"; });
        out.push(mkQ({ sec: "R", type: "Điền đoạn văn", lead: "Đọc đoạn văn, chọn từ điền vào chỗ 【" + (k + 1) + "】.", passage: shown, opts: it.o.slice(), a: it.a, note: it.n || "" }));
      });
      return out.length >= n;
    });
    return out.slice(0, n);
  }
  function qUnitsRead(vars, n) {
    var pool = []; vars.forEach(function (v) { (window[v] || []).forEach(function (u) { (u.doc || []).concat(u.van || []).forEach(function (p) { pool.push(p); }); }); });
    var out = [];
    shuf(pool).some(function (p) {
      p.qs.forEach(function (q) { out.push(mkQ({ sec: "R", type: "Đọc hiểu", lead: "Đọc văn bản và trả lời câu hỏi.", passage: p.t.join("\n"), qtext: q.q, opts: q.o.slice(), a: q.a, note: q.n || "" })); });
      return out.length >= n;
    });
    return out.slice(0, n);
  }
  function qDialogRead(band, n) { /* đọc hội thoại, chọn chủ đề / câu tiếp theo */
    var K = (window.KARAOKE || []).filter(function (d) { return sameBand(d, band); }), out = [];
    pickN(K, n).forEach(function (d) {
      var st = Math.floor(Math.random() * Math.max(1, d.L.length - 5)), seg = d.L.slice(st, st + 5), last = seg.pop();
      var all = []; K.forEach(function (x) { if (x !== d) x.L.forEach(function (l) { all.push(l[1]); }); });
      var wrong = pickN(all.filter(function (s) { return Math.abs(s.length - last[1].length) < Math.max(10, last[1].length * 0.6); }), 3);
      out.push(mkQ({ sec: "R", type: "Hoàn thành hội thoại", lead: "Đọc đoạn hội thoại, chọn câu tiếp theo phù hợp nhất.", passage: seg.map(function (l) { return l[0] + "：" + l[1]; }).join("\n") + "\n" + last[0] + "：＿＿＿＿", opts: [last[1]].concat(wrong), a: 0, note: "Bài “" + d.t + "”." }));
    });
    return out;
  }
  function qCourseCloze(vars, n) { /* chọn từ điền vào câu ví dụ của từ mới giáo trình Band C */
    var W = [];
    vars.forEach(function (v) { (window[v] || []).forEach(function (l) { (l.w || []).forEach(function (w) { if (w[4] && w[0].length >= 2 && w[0].length <= 4 && w[4].indexOf(w[0]) >= 0) W.push(w); }); }); });
    return pickN(W, n).map(function (w) {
      var pos = String(w[2]).split("/")[0];
      var wrong = pickN(W.filter(function (x) { return x[0] !== w[0] && String(x[2]).split("/")[0] === pos && x[0].length === w[0].length; }), 3).map(function (x) { return x[0]; });
      if (wrong.length < 3) wrong = wrong.concat(pickN(W.filter(function (x) { return x[0] !== w[0] && wrong.indexOf(x[0]) < 0; }), 3 - wrong.length).map(function (x) { return x[0]; }));
      return mkQ({ sec: "R", type: "Chọn từ điền", lead: "Chọn từ thích hợp điền vào chỗ trống.", stem: w[4].replace(w[0], "＿＿＿"), opts: [w[0]].concat(wrong), a: 0, note: w[0] + " (" + w[1] + "): " + w[3] });
    });
  }
  function qDochieu(n) {
    var out = [];
    shuf(window.DOCHIEU || []).some(function (l) {
      var para = shuf(l.p.map(function (p, i) { return i; })).slice(0, 1)[0];
      (l.q || []).forEach(function (q) { out.push(mkQ({ sec: "R", type: "Đọc hiểu", lead: "Đọc bài “" + l.t + "” và trả lời câu hỏi.", passage: l.p.join("\n"), qtext: q.q, opts: q.o.slice(), a: q.a, note: l.vi + "." })); });
      return out.length >= n;
    });
    return out.slice(0, n);
  }

  function buildTest(band, len) {
    var L = LENS[len], qs = [];
    if (band === "A") {
      var l1 = Math.round(L.L * 0.3), l2 = Math.round(L.L * 0.3), l3 = Math.round(L.L * 0.25);
      qs = qs.concat(qHearWord([2, 3], l1), qSentMeaning("L", l2), qNextLine("A", l3));
      qs = qs.concat(qGist("A", L.L - qs.length));
      var r = [];
      r = r.concat(qSentMeaning("R", Math.round(L.R * 0.2)), qWordMeaning([2, 3], Math.round(L.R * 0.2)), qGrammar(1, 3.5, Math.round(L.R * 0.35)));
      r = r.concat(qDialogRead("A", L.R - r.length));
      qs = qs.concat(r);
    } else if (band === "B") {
      var lb = qUnitsListen(["B1UNITS", "B2UNITS"], Math.round(L.L * 0.6));
      lb = lb.concat(qMonologue(["B1UNITS", "B2UNITS"], Math.round(L.L * 0.2)), qNextLine("B", Math.round(L.L * 0.1)));
      lb = lb.concat(qGist("B", L.L - lb.length));
      var rb = qUnitsCau(["B1UNITS", "B2UNITS"], Math.round(L.R * 0.3));
      rb = rb.concat(qGrammar(4, 5.5, Math.round(L.R * 0.15)), qUnitsDien(["B1UNITS", "B2UNITS"], Math.round(L.R * 0.2)));
      rb = rb.concat(qUnitsRead(["B1UNITS", "B2UNITS"], L.R - rb.length));
      qs = lb.concat(rb);
    } else {
      var lc = qUnitsListen(["B2UNITS"], Math.round(L.L * 0.35));
      lc = lc.concat(qMonologue(["B2UNITS"], Math.round(L.L * 0.25)), qNextLine("C", Math.round(L.L * 0.2)));
      lc = lc.concat(qGist("C", L.L - lc.length));
      var rc = qCourseCloze(["VANHOA", "DOCHIEU", "CHUDEC1"], Math.round(L.R * 0.4));
      rc = rc.concat(qDialogRead("C", Math.round(L.R * 0.15)), qUnitsDien(["B2UNITS"], Math.round(L.R * 0.1)));
      rc = rc.concat(qDochieu(L.R - rc.length));
      qs = lc.concat(rc);
    }
    /* bù cho đủ số câu nếu một nguồn không đủ */
    var nL = qs.filter(function (q) { return q.sec === "L"; }).length, nR = qs.length - nL, guard = 0;
    while (nL < L.L && guard++ < 5) { var add = band === "A" ? qSentMeaning("L", L.L - nL) : qUnitsListen(["B1UNITS", "B2UNITS"].filter(function (v) { return window[v]; }), L.L - nL); qs = qs.filter(function (q) { return q.sec === "L"; }).concat(add, qs.filter(function (q) { return q.sec === "R"; })); nL += add.length; }
    while (nR < L.R && guard++ < 10) { var add2 = band === "A" ? qGrammar(1, 3.5, L.R - nR) : band === "B" ? qUnitsCau(["B1UNITS", "B2UNITS"], L.R - nR) : qCourseCloze(["VANHOA", "DOCHIEU", "CHUDEC1"], L.R - nR); qs = qs.concat(add2); nR += add2.length; }
    return qs;
  }

  /* ---------- giọng đọc ---------- */
  var VO = { f: null, m: null };
  function pv() {
    if (!("speechSynthesis" in window)) return;
    var vs = speechSynthesis.getVoices(), tw = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); });
    if (!tw.length) tw = vs.filter(function (v) { return /^zh/i.test(v.lang); });
    var male = tw.filter(function (v) { return /yunjhe|zhiwei|male|男/i.test(v.name) && !/female/i.test(v.name); });
    VO.f = tw.filter(function (v) { return male.indexOf(v) < 0; })[0] || tw[0] || null; VO.m = male[0] || null;
  }
  if ("speechSynthesis" in window) { pv(); try { speechSynthesis.addEventListener("voiceschanged", pv); } catch (e) {} }
  var playTok = 0;
  function playAudio(lines, rate, done) {
    if (!("speechSynthesis" in window)) { done && done(); return; }
    var tok = ++playTok;
    try { speechSynthesis.cancel(); } catch (e) {}
    (function step(i) {
      if (tok !== playTok) return;
      if (i >= lines.length) { done && done(); return; }
      var g = lines[i][0], u = new SpeechSynthesisUtterance(lines[i][1]);
      u.lang = "zh-TW"; u.rate = rate;
      if (g === "m") { if (VO.m) u.voice = VO.m; else { if (VO.f) u.voice = VO.f; u.pitch = 0.72; } }
      else { if (VO.f) u.voice = VO.f; u.pitch = g === "q" ? 0.95 : 1.06; }
      u.onend = function () { setTimeout(function () { step(i + 1); }, g === "q" || (lines[i + 1] && lines[i + 1][0] === "q") ? 650 : 320); };
      u.onerror = function () { step(i + 1); };
      setTimeout(function () { if (tok === playTok) speechSynthesis.speak(u); }, 40);
    })(0);
  }
  function stopAudio() { playTok++; try { speechSynthesis.cancel(); } catch (e) {} }

  /* ---------- giao diện ---------- */
  var root = SEC.querySelector(".tt-root");
  var T = null; /* bài đang làm */
  var HIST_K = "xingg-thitong";
  var opt = LS("xingg-thitong-opt", { band: "A", len: "mini" });

  function renderSetup() {
    stopAudio(); T = null; clearInterval(timer);
    var hist = LS(HIST_K, []).slice(-6).reverse();
    root.innerHTML =
      '<div class="hc-box"><h3>1. Chọn cấp đề</h3><div class="hc-bands" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
      [["A", "Band A 入門基礎級", "A1–A2, từ, câu, hội thoại ngắn"], ["B", "Band B 進階高階級", "B1–B2, hội thoại, đoạn văn, đọc hiểu"], ["C", "Band C 流利精通級", "C1–C2, đoạn văn dài, từ ngữ học thuật"]].map(function (b) { return '<button type="button" class="hc-band" data-tb="' + b[0] + '" aria-pressed="' + (opt.band === b[0]) + '"><b>' + b[1] + "</b><span>" + b[2] + "</span></button>"; }).join("") + "</div></div>" +
      '<div class="hc-box"><h3>2. Chọn độ dài</h3><div class="hc-seg big">' + Object.keys(LENS).map(function (k) { var L = LENS[k]; return '<button type="button" data-tl="' + k + '" aria-pressed="' + (opt.len === k) + '">' + L.name + ": " + L.L + " nghe + " + L.R + " đọc, " + (L.tL + L.tR) + " phút</button>"; }).join("") + "</div>" +
      '<p class="hc-note" style="margin-top:12px">Mỗi lần bấm là một đề mới, câu hỏi được rút ngẫu nhiên từ toàn bộ dữ liệu trên web: 8000 từ, 496 điểm ngữ pháp, câu ví dụ, 33 hội thoại, ngân hàng luyện đề B1–B2 và giáo trình Band C. Phần Nghe do máy đọc bằng giọng tiếng Trung Đài Loan, mỗi câu được nghe tối đa 2 lần như khi luyện. Làm xong có điểm từng phần, ước lượng cấp độ và lời giải.</p>' +
      '<button type="button" class="btn hc-go" data-start>▶ Bắt đầu thi thử</button></div>' +
      (hist.length ? '<div class="hc-box"><h3>Lịch sử thi thử</h3><ul class="tt-hist">' + hist.map(function (h) { return "<li><b>Band " + h.b + "</b>, " + LENS[h.len].name + ", Nghe " + h.l + "/80, Đọc " + h.r + "/80 → <em>" + E(h.lv) + "</em><small>" + new Date(h.t).toLocaleDateString("vi-VN") + "</small></li>"; }).join("") + "</ul></div>" : "");
  }

  var timer = null;
  function start() {
    root.innerHTML = '<p class="vl-load">Đang soạn đề…</p>';
    Promise.all(NEED[opt.band].map(load)).then(function () {
      var qs = buildTest(opt.band, opt.len);
      var L = LENS[opt.len];
      T = { band: opt.band, len: opt.len, qs: qs, i: 0, ans: {}, plays: {}, sec: "L", left: L.tL * 60, t0: Date.now() };
      if (!qs.filter(function (q) { return q.sec === "L"; }).length) T.sec = "R";
      runTimer(); renderQ();
    }).catch(function () { root.innerHTML = '<p class="vl-load">Không tải được dữ liệu đề. Kiểm tra mạng rồi thử lại.</p>'; });
  }
  function runTimer() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!T) { clearInterval(timer); return; }
      T.left--;
      var el = root.querySelector("[data-clock]"); if (el) el.textContent = clock(T.left);
      if (T.left <= 0) { if (T.sec === "L") toReading(true); else finish(true); }
    }, 1000);
  }
  function clock(s) { s = Math.max(0, s); var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function secQs() { return T.qs.map(function (q, i) { return [q, i]; }).filter(function (x) { return x[0].sec === T.sec; }); }
  function toReading(auto) {
    stopAudio();
    T.sec = "R"; T.left = LENS[T.len].tR * 60;
    var first = T.qs.findIndex(function (q) { return q.sec === "R"; }); T.i = first < 0 ? 0 : first;
    if (auto) flashMsg("Hết giờ phần Nghe. Chuyển sang phần Đọc.");
    renderQ();
  }
  function renderQ() {
    var list = secQs(), pos = list.findIndex(function (x) { return x[1] === T.i; });
    if (pos < 0) { T.i = list[0][1]; pos = 0; }
    var q = T.qs[T.i], a = T.ans[T.i];
    var isL = q.sec === "L", plays = T.plays[T.i] || 0;
    var body = "";
    if (q.passage) body += '<div class="tt-pass" lang="zh-Hant-TW">' + E(q.passage) + "</div>";
    if (q.stem) body += '<p class="tt-stem" lang="zh-Hant-TW">' + E(q.stem) + "</p>";
    if (q.qtext && !isL) body += '<p class="tt-qt" lang="zh-Hant-TW">' + E(q.qtext) + "</p>";
    if (isL) body += '<div class="tt-aud"><button type="button" class="btn" data-play' + (plays >= 2 ? " disabled" : "") + ">🔊 " + (plays ? "Nghe lại" : "Nghe") + "</button><span>Đã nghe " + plays + "/2 lần</span></div>";
    root.innerHTML =
      '<div class="tt-top"><span class="tt-sec">' + (isL ? "Phần 1, Nghe 聽力" : "Phần 2, Đọc 閱讀") + '</span><span class="tt-clock">⏱ <b data-clock>' + clock(T.left) + '</b></span><button type="button" class="btn-s" data-quit>Thoát</button></div>' +
      '<div class="tt-nav">' + list.map(function (x, k) { return '<button type="button" data-go="' + x[1] + '" class="' + (x[1] === T.i ? "cur " : "") + (T.ans[x[1]] != null ? "done" : "") + '">' + (k + 1) + "</button>"; }).join("") + "</div>" +
      '<div class="tt-q"><div class="tt-type">Câu ' + (pos + 1) + "/" + list.length + ", " + E(q.type) + '</div><p class="tt-lead">' + E(q.lead) + "</p>" + body +
      '<div class="tt-opts">' + q.opts.map(function (o, k) { return '<button type="button" class="tt-o" data-a="' + k + '" aria-pressed="' + (a === k) + '"><span>' + "ABCD"[k] + '</span><b lang="zh-Hant-TW">' + E(o) + "</b></button>"; }).join("") + "</div></div>" +
      '<div class="tt-foot"><button type="button" class="btn-s" data-prev' + (pos === 0 ? " disabled" : "") + ">← Câu trước</button>" +
      (pos < list.length - 1 ? '<button type="button" class="btn" data-next>Câu sau →</button>' : (isL ? '<button type="button" class="btn" data-toR>Sang phần Đọc →</button>' : '<button type="button" class="btn" data-finish>Nộp bài</button>')) + "</div>";
    if (isL && plays === 0 && T.auto) doPlay();
  }
  function doPlay() {
    var q = T.qs[T.i]; var n = T.plays[T.i] || 0; if (n >= 2) return;
    T.plays[T.i] = n + 1;
    var b = root.querySelector("[data-play]"); if (b) { b.disabled = true; b.textContent = "🔊 Đang đọc…"; }
    var rate = T.band === "A" ? 0.85 : 0.95, idx = T.i;
    playAudio(q.audio, rate, function () { if (T && T.i === idx) renderQ(); });
  }
  function score() {
    var res = { L: [0, 0], R: [0, 0], types: {} };
    T.qs.forEach(function (q, i) {
      var ok = T.ans[i] === q.a; res[q.sec][1]++; if (ok) res[q.sec][0]++;
      var k = q.sec + "|" + q.type; res.types[k] = res.types[k] || [0, 0]; res.types[k][1]++; if (ok) res.types[k][0]++;
    });
    return res;
  }
  function finish(auto) {
    stopAudio(); clearInterval(timer);
    var r = score();
    var sL = r.L[1] ? Math.round(r.L[0] / r.L[1] * 80) : 0, sR = r.R[1] ? Math.round(r.R[0] / r.R[1] * 80) : 0, tot = sL + sR;
    var lv = "Chưa đạt ngưỡng " + (T.band === "A" ? "入門級" : T.band === "B" ? "進階級" : "流利級");
    CUT[T.band].some(function (c) { if (tot >= c[1] && sL >= c[2] && sR >= c[3]) { lv = c[0]; return true; } return false; });
    var hist = LS(HIST_K, []); hist.push({ b: T.band, len: T.len, l: sL, r: sR, lv: lv, t: Date.now() }); LSset(HIST_K, hist.slice(-30));
    try { if (window.XACC) { XACC.done("thitong-" + T.band); var nd = new Date(), ym = String(nd.getFullYear()).slice(2) + ("0" + (nd.getMonth() + 1)).slice(-2); if (XACC.score) XACC.score((T.len === "full" ? "tt-" : "tq-") + T.band + "-" + ym, Math.round(tot / 160 * 100)); } } catch (e) {}
    var cuts = CUT[T.band].slice().reverse().map(function (c) { return "<li><b>" + c[0] + "</b>: tổng ≥ " + c[1] + ", Nghe ≥ " + c[2] + ", Đọc ≥ " + c[3] + "</li>"; }).join("");
    var types = Object.keys(r.types).map(function (k) { var v = r.types[k], p = Math.round(v[0] / v[1] * 100); return '<li><span>' + (k[0] === "L" ? "Nghe, " : "Đọc, ") + E(k.slice(2)) + '</span><span class="bar2"><i style="width:' + p + '%"></i></span><b>' + v[0] + "/" + v[1] + "</b></li>"; }).join("");
    root.innerHTML =
      (auto ? '<p class="tt-warn">Hết giờ, bài đã được nộp tự động.</p>' : "") +
      '<div class="tt-res"><div class="tt-score"><div><span>Nghe</span><b>' + sL + '</b><small>/80, đúng ' + r.L[0] + "/" + r.L[1] + '</small></div><div><span>Đọc</span><b>' + sR + '</b><small>/80, đúng ' + r.R[0] + "/" + r.R[1] + '</small></div><div class="tot"><span>Tổng</span><b>' + tot + '</b><small>/160</small></div></div>' +
      '<p class="tt-lv">Ước lượng: <b>' + E(lv) + "</b></p>" +
      '<p class="hc-note">Điểm trên được quy đổi đơn giản (tỉ lệ đúng × 80) để so với ngưỡng cấp chứng chỉ của 華測會. Điểm thi thật được chấm theo mô hình thống kê nên có thể chênh lệch; hãy dùng kết quả này để biết phần nào cần luyện thêm.</p><ul class="tt-cut">' + cuts + "</ul>" +
      '<h4>Kết quả theo dạng câu</h4><ul class="tt-types">' + types + "</ul>" +
      '<div class="ot-bar"><button type="button" class="btn" data-again>↻ Làm đề mới</button><button type="button" class="btn-s" data-review>Xem lời giải</button></div></div><div class="tt-rev" hidden></div>';
  }
  function renderReview() {
    var box = root.querySelector(".tt-rev"); box.hidden = false;
    box.innerHTML = "<h4>Lời giải</h4>" + T.qs.map(function (q, i) {
      var u = T.ans[i], ok = u === q.a;
      return '<div class="tt-ri ' + (ok ? "ok" : "bad") + '"><div class="tt-type">' + (q.sec === "L" ? "Nghe" : "Đọc") + ", " + E(q.type) + ", " + (ok ? "✓ Đúng" : u == null ? "Chưa làm" : "✗ Sai") + "</div>" +
        (q.tr ? '<div class="tt-tr" lang="zh-Hant-TW">' + E(q.tr) + "</div>" : "") +
        (q.stem ? '<p class="tt-stem" lang="zh-Hant-TW">' + E(q.stem) + "</p>" : "") +
        (q.qtext && q.sec === "R" ? '<p class="tt-qt" lang="zh-Hant-TW">' + E(q.qtext) + "</p>" : "") +
        '<ol class="tt-ro" type="A">' + q.opts.map(function (o, k) { return '<li class="' + (k === q.a ? "a" : k === u ? "u" : "") + '" lang="zh-Hant-TW">' + E(o) + "</li>"; }).join("") + "</ol>" +
        (q.note ? '<p class="tt-note">' + E(q.note) + "</p>" : "") +
        (q.audio ? '<button type="button" class="btn-s" data-replay="' + i + '">🔊 Nghe lại</button>' : "") + "</div>";
    }).join("");
    box.scrollIntoView({ behavior: "smooth" });
  }
  var fT;
  function flashMsg(m) { var el = SEC.querySelector(".ot-flash"); if (!el) { el = document.createElement("div"); el.className = "ot-flash"; SEC.appendChild(el); } el.textContent = m; el.hidden = false; clearTimeout(fT); fT = setTimeout(function () { el.hidden = true; }, 3000); }

  root.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-tb]"))) { opt.band = b.getAttribute("data-tb"); LSset("xingg-thitong-opt", opt); renderSetup(); return; }
    if ((b = t.closest("[data-tl]"))) { opt.len = b.getAttribute("data-tl"); LSset("xingg-thitong-opt", opt); renderSetup(); return; }
    if (t.closest("[data-start]")) { start(); return; }
    if (!T) return;
    if ((b = t.closest("[data-a]"))) { T.ans[T.i] = +b.getAttribute("data-a"); root.querySelectorAll(".tt-o").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); var nb = root.querySelector('.tt-nav [data-go="' + T.i + '"]'); if (nb) nb.classList.add("done"); return; }
    if (t.closest("[data-play]")) { doPlay(); return; }
    if ((b = t.closest("[data-go]"))) { stopAudio(); T.i = +b.getAttribute("data-go"); renderQ(); return; }
    if (t.closest("[data-next]") || t.closest("[data-prev]")) {
      stopAudio();
      var list = secQs(), pos = list.findIndex(function (x) { return x[1] === T.i; }) + (t.closest("[data-next]") ? 1 : -1);
      if (list[pos]) { T.i = list[pos][1]; renderQ(); root.scrollIntoView({ block: "start" }); }
      return;
    }
    if (t.closest("[data-toR]")) { var miss = secQs().filter(function (x) { return T.ans[x[1]] == null; }).length; if (miss && !confirmInline("Còn " + miss + " câu Nghe chưa chọn. Bấm lần nữa để sang phần Đọc.", t)) return; toReading(false); return; }
    if (t.closest("[data-finish]")) { var m2 = secQs().filter(function (x) { return T.ans[x[1]] == null; }).length; if (m2 && !confirmInline("Còn " + m2 + " câu Đọc chưa chọn. Bấm lần nữa để nộp bài.", t)) return; finish(false); return; }
    if (t.closest("[data-quit]")) { if (!confirmInline("Bấm lần nữa để thoát (bài làm sẽ không được lưu).", t)) return; renderSetup(); return; }
    if (t.closest("[data-again]")) { renderSetup(); return; }
    if (t.closest("[data-review]")) { renderReview(); return; }
    if ((b = t.closest("[data-replay]"))) { playAudio(T.qs[+b.getAttribute("data-replay")].audio, 0.95); return; }
  });
  /* xác nhận bằng cách bấm 2 lần (tránh hộp thoại chặn trình duyệt) */
  function confirmInline(msg, el) {
    var btn = el.closest("button"); if (btn.dataset.armed) return true;
    btn.dataset.armed = "1"; flashMsg(msg); setTimeout(function () { delete btn.dataset.armed; }, 4000); return false;
  }
  addEventListener("hashchange", function () { stopAudio(); });
  renderSetup();
})();
