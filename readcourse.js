/* XING.G — Giáo trình đọc Band C: bài khóa tra từ, từ mới, ngữ pháp, đọc hiểu, luyện tập.
   Dùng chung cho mọi <section class="rc" data-src data-var data-key>. */
(function () {
  "use strict";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
  function spk(t, label) { return '<button type="button" class="ch-say" data-say="' + esc(t) + '" aria-label="Nghe ' + esc(label || t) + '">' + SPK + "</button>"; }
  function boldIn(ex, w) { var s = esc(ex), parts = String(w).split("…").filter(Boolean); parts.forEach(function (p) { var e = esc(p); s = s.split(e).join("<mark>" + e + "</mark>"); }); return s; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fold(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }

  /* ---------- phát âm (dùng chung) ---------- */
  var voice = null, speakingBtn = null;
  function pickVoice() { if (!("speechSynthesis" in window)) return; var vs = speechSynthesis.getVoices(); voice = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
  if ("speechSynthesis" in window) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  function SPD() { try { return +localStorage.getItem("xingg-rc-spd") || 1; } catch (e) { return 1; } }
  function say(t, btn) {
    if (!("speechSynthesis" in window)) return;
    var again = btn && speakingBtn === btn && speechSynthesis.speaking;
    speechSynthesis.cancel(); if (speakingBtn) speakingBtn.classList.remove("on"); speakingBtn = null;
    if (again) return;
    var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = Math.min(3, 0.9 * SPD()); if (voice) u.voice = voice;
    if (btn) { speakingBtn = btn; btn.classList.add("on"); u.onend = u.onerror = function () { btn.classList.remove("on"); if (speakingBtn === btn) speakingBtn = null; }; }
    speechSynthesis.speak(u);
  }

  /* ---------- thẻ tra từ (dùng chung) ---------- */
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  document.addEventListener("click", function (e) { if (pop && !pop.contains(e.target) && !e.target.closest(".vh-w")) closePop(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });
  window.addEventListener("hashchange", closePop);

  function Course(root) {
    var C = { src: root.dataset.src, v: root.dataset.var, key: root.dataset.key };
    var LS = "xingg-rc-" + C.key;
    var $ = function (s) { return root.querySelector(s); };
    var st = { l: 0, tab: "doc", hl: true, ruby: false, fs: 1, q: "", onlyNew: false, quiz: null, known: {}, ans: {} };
    try { var sv = JSON.parse(localStorage.getItem(LS) || "null"); if (sv) { st.l = sv.l || 0; st.hl = sv.hl !== false; st.ruby = !!sv.ruby; st.fs = sv.fs || 1; st.known = sv.known || {}; } } catch (e) {}
    // giữ dữ liệu "đã thuộc" của bản Văn hóa cũ
    if (C.key === "vh") { try { var old = JSON.parse(localStorage.getItem("xingg-vanhoa") || "null"); if (old && old.known && !Object.keys(st.known).length) st.known = old.known; } catch (e) {} }
    function save() { try { localStorage.setItem(LS, JSON.stringify({ l: st.l, hl: st.hl, ruby: st.ruby, fs: st.fs, known: st.known })); } catch (e) {} }
    function data() { return window[C.v]; }
    function L() { return data()[st.l]; }
    function kkey(w) { return L().n + ":" + w; }
    function isKnown(w) { return !!st.known[kkey(w)]; }
    function doneKey(n) { return C.key + n; }
    function isDone(n) { try { return JSON.parse(localStorage.getItem("xingg-done") || "[]").indexOf(doneKey(n)) >= 0; } catch (e) { return false; } }
    function markDone(n) {
      try { window.XACC && XACC.done(doneKey(n)); } catch (e) {}
      try { var dn = JSON.parse(localStorage.getItem("xingg-done") || "[]"); if (dn.indexOf(doneKey(n)) < 0) { dn.push(doneKey(n)); localStorage.setItem("xingg-done", JSON.stringify(dn)); } } catch (e) {}
    }
    function inText(w) { return w[5] !== "x"; }

    function renderList() {
      $(".rc-list").innerHTML = data().map(function (x, i) {
        return '<button type="button" class="vh-les' + (isDone(x.n) ? " done" : "") + '" data-les="' + i + '" aria-pressed="' + (i === st.l) + '"><small>Bài ' + x.n + (isDone(x.n) ? " ✓" : "") + '</small><b lang="zh-Hant">' + esc(x.t) + "</b><span>" + esc(x.vi) + "</span></button>";
      }).join("");
      var a = root.querySelector(".rc-list [aria-pressed=true]");
      if (a && root.offsetParent) { var box = a.parentNode; var left = a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2; box.scrollLeft = Math.max(0, left); }
    }
    function tabs() {
      var x = L(), t = [["doc", "Bài khóa"], ["tu", "Từ mới (" + x.w.length + ")"]];
      if (x.g && x.g.length) t.push(["ng", "Ngữ pháp (" + x.g.length + ")"]);
      if (x.q && x.q.length) t.push(["dh", "Đọc hiểu"]);
      t.push(["lt", "Luyện tập"]);
      return t;
    }
    function renderHead() {
      var x = L(), known = x.w.filter(function (w) { return isKnown(w[0]); }).length;
      $(".rc-head").innerHTML = '<div class="vh-ttl"><small>Bài ' + x.n + " / " + data().length + (x.theme ? ", chủ đề: " + esc(x.theme) : "") + '</small><h3 lang="zh-Hant">' + esc(x.t) + "</h3><p>" + esc(x.vi) + "</p></div>" +
        '<div class="ch-modes" role="tablist">' + tabs().map(function (m) {
          return '<button type="button" role="tab" class="chip" data-tab="' + m[0] + '" aria-selected="' + (st.tab === m[0]) + '" aria-pressed="' + (st.tab === m[0]) + '">' + m[1] + "</button>";
        }).join("") + '</div><div class="vh-prog" title="Số từ đã đánh dấu thuộc"><span style="width:' + Math.round(known * 100 / x.w.length) + '%"></span><small>Đã thuộc ' + known + "/" + x.w.length + " từ</small></div>";
    }
    function render() {
      closePop();
      if (!tabs().some(function (t) { return t[0] === st.tab; })) st.tab = "doc";
      renderList(); renderHead();
      var b = $(".rc-body");
      if (st.tab === "doc") renderRead(b);
      else if (st.tab === "tu") renderWords(b);
      else if (st.tab === "ng") renderGrammar(b);
      else if (st.tab === "dh") renderQs(b);
      else renderPractice(b);
    }

    /* bài khóa */
    function markup(text, words) {
      var list = words.map(function (w, i) { return [w[0], i]; }).filter(function (o) { return o[0] && o[0].indexOf("…") < 0 && inText(words[o[1]]); }).sort(function (a, b) { return b[0].length - a[0].length; });
      var out = "", i = 0;
      while (i < text.length) {
        var hit = null;
        for (var k = 0; k < list.length; k++) { var w = list[k][0]; if (text.substr(i, w.length) === w) { hit = list[k]; break; } }
        if (hit) {
          var W = words[hit[1]];
          out += '<button type="button" class="vh-w' + (isKnown(W[0]) ? " kn" : "") + (W[5] === "n" ? " nw" : "") + '" data-wi="' + hit[1] + '">' + (st.ruby ? "<ruby>" + esc(W[0]) + "<rt>" + esc(W[1]) + "</rt></ruby>" : esc(W[0])) + "</button>";
          i += hit[0].length;
        } else { out += esc(text.charAt(i)); i++; }
      }
      return out;
    }
    function renderRead(b) {
      var x = L(), hasNew = x.w.some(function (w) { return w[5] === "n"; });
      b.innerHTML = '<div class="vh-tools">' +
        '<label class="vh-tg"><input type="checkbox" data-ctl="hl"' + (st.hl ? " checked" : "") + '> Tô sáng từ mới</label>' +
        '<label class="vh-tg"><input type="checkbox" data-ctl="ruby"' + (st.ruby ? " checked" : "") + '> Hiện pinyin trên từ mới</label>' +
        '<span class="vh-fs"><button type="button" class="sx-btn" data-fs="-1" aria-label="Chữ nhỏ hơn">A−</button><button type="button" class="sx-btn" data-fs="1" aria-label="Chữ to hơn">A+</button></span>' +
        '<span class="vh-spd" role="group" aria-label="Tốc độ đọc"><span>Tốc độ</span>' + [0.75, 1, 1.5, 2, 2.5, 3].map(function (v) { return '<button type="button" class="sx-btn' + (SPD() === v ? " pri" : "") + '" data-spd="' + v + '">x' + String(v).replace(".", ",") + "</button>"; }).join("") + "</span>" +
        '<button type="button" class="sx-btn pri" data-readall>▶ Nghe cả bài</button></div>' +
        '<article class="vh-text' + (st.hl ? " hl" : "") + (st.ruby ? " rb" : "") + '" lang="zh-Hant" style="--vfs:' + st.fs + '">' +
        x.p.map(function (p, i) { return '<div class="vh-p"><button type="button" class="ch-say vh-psay" data-pi="' + i + '" aria-label="Nghe đoạn ' + (i + 1) + '">' + SPK + '</button><p>' + markup(p, x.w) + "</p></div>"; }).join("") +
        '</article><p class="vh-hint">Bấm vào từ được tô màu để xem pinyin, nghĩa và câu ví dụ.' + (hasNew ? ' Từ gạch chân màu cam là <b>từ nâng cao</b>.' : "") + ' Bấm 🔊 đầu đoạn để nghe từng đoạn.</p>' +
        '<div class="ch-nav">' + (st.l > 0 ? '<button type="button" class="sx-btn" data-go="-1">← Bài trước</button>' : "") + '<button type="button" class="sx-btn pri" data-tab="tu">Học từ mới →</button></div>';
    }
    function openPop(btn) {
      closePop();
      var W = L().w[+btn.dataset.wi];
      pop = document.createElement("div"); pop.className = "vh-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Nghĩa của từ " + W[0]);
      pop.innerHTML = '<button type="button" class="x" aria-label="Đóng">×</button><div class="vh-pw"><b lang="zh-Hant">' + esc(W[0]) + "</b>" + spk(W[0]) + (W[5] === "n" ? '<span class="vh-badge">Nâng cao</span>' : "") + '</div><div class="vh-pp">' + esc(W[1]) + ' <em>' + esc(W[2]) + "</em></div><p class=\"vh-pm\">" + esc(W[3]) + '</p><p class="vh-pe" lang="zh-Hant"><span>' + boldIn(W[4], W[0]) + "</span>" + spk(W[4], "câu ví dụ") + '</p><button type="button" class="sx-btn vh-kn' + (isKnown(W[0]) ? " on" : "") + '" data-kn="' + esc(W[0]) + '">' + (isKnown(W[0]) ? "✓ Đã thuộc" : "＋ Đánh dấu đã thuộc") + "</button>";
      document.body.appendChild(pop);
      if (innerWidth > 640) {
        var r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
        var left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), innerWidth - pw - 8);
        var top = r.bottom + 8; if (top + ph > innerHeight - 8) top = r.top - ph - 8;
        pop.style.left = left + "px"; pop.style.top = Math.max(8, top) + "px";
      } else pop.classList.add("sheet");
      try { pop.querySelector(".x").focus({ preventScroll: true }); } catch (e) {}
      pop.addEventListener("click", function (e) {
        var t = e.target.closest("button"); if (!t) return;
        if (t.classList.contains("x")) { closePop(); btn.focus(); return; }
        if (t.dataset.say) { say(t.dataset.say, t); return; }
        if (t.dataset.kn) { toggleKnown(t.dataset.kn); var k = isKnown(t.dataset.kn); t.classList.toggle("on", k); t.textContent = k ? "✓ Đã thuộc" : "＋ Đánh dấu đã thuộc"; btn.classList.toggle("kn", k); renderHead(); }
      });
    }
    function toggleKnown(w) { var k = kkey(w); if (st.known[k]) delete st.known[k]; else st.known[k] = 1; save(); }

    /* từ mới */
    function wordRow(w, i) {
      var kn = isKnown(w[0]);
      return '<li class="' + (kn ? "kn" : "") + '"><div class="hd"><b lang="zh-Hant">' + esc(w[0]) + "</b>" + spk(w[0]) + '<span class="py">' + esc(w[1]) + '</span><em>' + esc(w[2]) + "</em>" + (w[5] === "n" ? '<span class="vh-badge">Nâng cao</span>' : "") + '</div><p class="mn">' + esc(w[3]) + '</p><p class="ex" lang="zh-Hant"><span>' + boldIn(w[4], w[0]) + "</span>" + spk(w[4], "câu ví dụ") + '</p><button type="button" class="vh-ck" data-kn="' + esc(w[0]) + '" aria-pressed="' + kn + '" aria-label="' + (kn ? "Bỏ đánh dấu đã thuộc" : "Đánh dấu đã thuộc") + " " + esc(w[0]) + '">' + (kn ? "✓" : "＋") + "</button></li>";
    }
    function renderWords(b) {
      var x = L(), q = fold(st.q.trim());
      var rows = x.w.filter(function (w) {
        if (st.onlyNew && isKnown(w[0])) return false;
        if (!q) return true;
        return fold(w.slice(0, 4).join(" ")).indexOf(q) >= 0 || fold(w[1]).replace(/\s/g, "").indexOf(q.replace(/\s/g, "")) >= 0;
      });
      var a = rows.filter(inText), ext = rows.filter(function (w) { return !inText(w); });
      b.innerHTML = '<div class="vh-tools"><input type="search" data-ctl="q" placeholder="Tìm chữ Hán, pinyin hoặc nghĩa tiếng Việt" value="' + esc(st.q) + '" aria-label="Tìm từ">' +
        '<label class="vh-tg"><input type="checkbox" data-ctl="onlynew"' + (st.onlyNew ? " checked" : "") + "> Chỉ hiện từ chưa thuộc</label></div>" +
        (a.length ? (ext.length || x.w.some(function (w) { return !inText(w); }) ? '<h4 class="vh-sub">Từ trong bài (' + a.length + ")</h4>" : "") + '<ol class="vh-words">' + a.map(wordRow).join("") + "</ol>" : "") +
        (ext.length ? '<h4 class="vh-sub">Từ mở rộng (' + ext.length + ')<small>Từ cùng chủ đề, không xuất hiện trong bài khóa</small></h4><ol class="vh-words">' + ext.map(wordRow).join("") + "</ol>" : "") +
        (!rows.length ? '<p class="sx-note">Không có từ nào khớp.</p>' : "") +
        '<div class="ch-nav"><button type="button" class="sx-btn" data-tab="doc">← Đọc bài khóa</button><button type="button" class="sx-btn pri" data-tab="' + (L().g && L().g.length ? "ng" : "lt") + '">' + (L().g && L().g.length ? "Ngữ pháp →" : "Luyện tập →") + "</button></div>";
    }

    /* ngữ pháp */
    function renderGrammar(b) {
      var x = L();
      b.innerHTML = '<ol class="rc-gram">' + x.g.map(function (g, i) {
        return '<li><div class="gh"><span class="gn">' + (i + 1) + '</span><b lang="zh-Hant">' + esc(g.p) + '</b></div><p class="ge">' + esc(g.e) + '</p><ul>' + g.x.map(function (e) {
          return '<li><p class="zh" lang="zh-Hant"><span>' + (e[2] ? '<em class="gtag">' + esc(e[2]) + "</em>" : "") + esc(e[0]) + "</span>" + spk(e[0], "ví dụ") + "</p>" + (e[1] ? '<p class="vi">' + esc(e[1]) + "</p>" : "") + "</li>";
        }).join("") + "</ul></li>";
      }).join("") + "</ol>" +
        '<div class="ch-nav"><button type="button" class="sx-btn" data-tab="tu">← Từ mới</button><button type="button" class="sx-btn pri" data-tab="' + (x.q && x.q.length ? "dh" : "lt") + '">' + (x.q && x.q.length ? "Đọc hiểu →" : "Luyện tập →") + "</button></div>";
    }

    /* đọc hiểu */
    function renderQs(b) {
      var x = L(), a = st.ans[x.n] || (st.ans[x.n] = {});
      var done = Object.keys(a).length, right = x.q.filter(function (q, i) { return a[i] === q.a; }).length;
      b.innerHTML = '<p class="vh-hint" style="margin-top:20px">Đọc kỹ bài khóa rồi chọn đáp án đúng nhất. Có thể quay lại thẻ Bài khóa bất cứ lúc nào.</p><ol class="rc-qs">' + x.q.map(function (q, i) {
        var pick = a[i];
        return '<li><p class="qq" lang="zh-Hant">' + esc(q.q) + '</p><div class="qo">' + q.o.map(function (o, k) {
          var cls = pick == null ? "" : k === q.a ? " ok" : k === pick ? " no" : "";
          return '<button type="button" class="qz-o' + cls + '" data-qi="' + i + '" data-qk="' + k + '"' + (pick != null ? " disabled" : "") + ' lang="zh-Hant"><span class="ql">' + "ABCD".charAt(k) + "</span>" + esc(o) + "</button>";
        }).join("") + "</div>" + (pick != null ? '<p class="qf ' + (pick === q.a ? "ok" : "no") + '">' + (pick === q.a ? "✓ Chính xác!" : "✗ Chưa đúng. Đáp án đúng là " + "ABCD".charAt(q.a) + ".") + "</p>" : "") + "</li>";
      }).join("") + "</ol>" +
        (done === x.q.length ? '<div class="ch-res"><b>' + right + " / " + x.q.length + '</b><p>' + (right === x.q.length ? "Bạn hiểu bài rất tốt!" : "Đọc lại bài khóa để tìm chỗ chưa nắm chắc nhé.") + '</p><div class="ch-nav"><button type="button" class="sx-btn" data-qreset>Làm lại</button><button type="button" class="sx-btn pri" data-tab="lt">Luyện tập từ vựng →</button></div></div>' : "");
    }

    /* luyện tập */
    function newQuiz(kind) {
      var ws = L().w, qs = [];
      shuffle(ws.map(function (w, i) { return i; })).slice(0, 12).forEach(function (i, k) {
        var w = ws[i], type = kind === "mix" ? ["mean", "cloze", "rev"][k % 3] : kind;
        if (type === "cloze" && (w[0].indexOf("…") >= 0 || w[4].indexOf(w[0]) < 0)) type = "mean";
        var same = ws.filter(function (o) { return o[0] !== w[0] && o[2] === w[2]; });
        var pool = shuffle(same.length >= 3 ? same : ws.filter(function (o) { return o[0] !== w[0]; })).slice(0, 3);
        qs.push({ w: w, type: type, opts: shuffle([w].concat(pool)) });
      });
      st.quiz = { qs: qs, k: 0, right: 0, picked: null, kind: kind, wrong: [] };
    }
    function renderPractice(b) {
      if (!st.quiz) {
        b.innerHTML = '<div class="vh-pick"><p>Mỗi lượt 12 câu lấy ngẫu nhiên từ ' + L().w.length + ' từ của bài. Đúng từ 80% trở lên là hoàn thành bài.</p><div class="vh-kinds">' +
          [["mix", "Tổng hợp", "Trộn cả ba dạng bên dưới"], ["mean", "Chọn nghĩa", "Nhìn từ, chọn nghĩa tiếng Việt"], ["rev", "Chọn từ", "Nhìn nghĩa, chọn từ tiếng Trung"], ["cloze", "Điền từ vào câu", "Chọn từ đúng cho chỗ trống"]].map(function (k) {
            return '<button type="button" class="vh-kind" data-kind="' + k[0] + '"><b>' + k[1] + "</b><span>" + k[2] + "</span></button>";
          }).join("") + "</div></div>";
        return;
      }
      var z = st.quiz;
      if (z.k >= z.qs.length) {
        var pct = Math.round(z.right * 100 / z.qs.length), n = L().n;
        if (pct >= 80) markDone(n);
        b.innerHTML = '<div class="ch-res"><b>' + z.right + " / " + z.qs.length + "</b><p>" + (pct >= 80 ? "Xuất sắc! Bạn đã hoàn thành bài " + n + " ✓" : "Cố thêm chút nữa nhé! Đạt từ 80% để hoàn thành bài.") + "</p>" +
          (z.wrong.length ? '<div class="vh-wrong"><small>Từ cần ôn lại</small><ul>' + z.wrong.map(function (w) { return '<li><b lang="zh-Hant">' + esc(w[0]) + "</b> " + esc(w[1]) + ": " + esc(w[3]) + "</li>"; }).join("") + "</ul></div>" : "") +
          '<div class="ch-nav"><button type="button" class="sx-btn pri" data-again>Làm lượt mới</button><button type="button" class="sx-btn" data-kindmenu>Đổi dạng bài</button>' + (st.l < data().length - 1 ? '<button type="button" class="sx-btn" data-go="1">Bài tiếp theo →</button>' : "") + "</div></div>";
        renderList();
        return;
      }
      var q = z.qs[z.k], w = q.w, prompt, optText;
      if (q.type === "mean") { prompt = '<span class="qz-c vh-qw" lang="zh-Hant">' + esc(w[0]) + '</span><p class="vh-qpy">' + esc(w[1]) + "</p><p>Từ này nghĩa là gì?</p>"; optText = function (o) { return esc(o[3]); }; }
      else if (q.type === "rev") { prompt = '<span class="qz-m">' + esc(w[3]) + '</span><p>Từ nào mang nghĩa này? <em>(' + esc(w[2]) + ")</em></p>"; optText = function (o) { return '<span lang="zh-Hant">' + esc(o[0]) + "</span>"; }; }
      else { prompt = '<p class="vh-cl" lang="zh-Hant">' + esc(w[4]).split(esc(w[0])).join('<span class="gap">' + (z.picked != null ? esc(w[0]) : "＿＿＿") + "</span>") + "</p><p>Chọn từ thích hợp điền vào chỗ trống</p>"; optText = function (o) { return '<span lang="zh-Hant">' + esc(o[0]) + "</span>"; }; }
      b.innerHTML = '<div class="ch-quiz"><div class="qz-bar"><span style="width:' + Math.round(z.k * 100 / z.qs.length) + '%"></span></div><small>Câu ' + (z.k + 1) + " / " + z.qs.length + "</small>" +
        '<div class="qz-q">' + prompt + "</div>" +
        '<div class="qz-opts vh-opts' + (q.type === "mean" ? " txt" : "") + '">' + q.opts.map(function (o, i) {
          var cls = z.picked == null ? "" : o === w ? " ok" : i === z.picked ? " no" : "";
          return '<button type="button" class="qz-o' + cls + '" data-opt="' + i + '"' + (z.picked != null ? " disabled" : "") + ">" + optText(o) + "</button>";
        }).join("") + "</div>" +
        (z.picked != null ? '<div class="qz-fb"><p>' + (q.opts[z.picked] === w ? "✓ Chính xác!" : "✗ Chưa đúng.") + ' <b lang="zh-Hant">' + esc(w[0]) + "</b> " + esc(w[1]) + ": " + esc(w[3]) + '</p><button type="button" class="sx-btn pri" data-qnext>' + (z.k + 1 < z.qs.length ? "Câu tiếp →" : "Xem kết quả") + "</button></div>" : "") + "</div>";
      var nb = b.querySelector("[data-qnext]"); if (nb) try { nb.focus({ preventScroll: true }); } catch (e) {}
    }

    function scrollHead() { var h = $(".rc-head"); if (h && h.getBoundingClientRect().top < 60) h.scrollIntoView({ block: "start", behavior: "smooth" }); }
    root.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t || !root.contains(t)) return;
      if (t.classList.contains("vh-w")) { e.stopPropagation(); openPop(t); return; }
      if (t.dataset.say) { say(t.dataset.say, t); return; }
      if (t.dataset.pi != null) { say(L().p[+t.dataset.pi], t); return; }
      if (t.dataset.spd != null) { try { localStorage.setItem("xingg-rc-spd", t.dataset.spd); } catch (e) {} t.parentNode.querySelectorAll("[data-spd]").forEach(function (x) { x.classList.toggle("pri", x === t); }); return; }
      if (t.hasAttribute("data-readall")) { say(L().p.join("\n"), t); return; }
      if (t.dataset.les != null) { st.l = +t.dataset.les; st.tab = "doc"; st.quiz = null; st.q = ""; save(); render(); scrollHead(); return; }
      if (t.dataset.go) { st.l = Math.max(0, Math.min(data().length - 1, st.l + (+t.dataset.go))); st.tab = "doc"; st.quiz = null; st.q = ""; save(); render(); scrollHead(); return; }
      if (t.dataset.tab) { st.tab = t.dataset.tab; if (st.tab !== "lt") st.quiz = null; render(); if (!t.closest(".ch-modes")) scrollHead(); return; }
      if (t.dataset.fs) { st.fs = Math.max(0.85, Math.min(1.6, Math.round((st.fs + (+t.dataset.fs) * 0.15) * 100) / 100)); save(); var a = root.querySelector(".vh-text"); if (a) a.style.setProperty("--vfs", st.fs); return; }
      if (t.dataset.kn) { toggleKnown(t.dataset.kn); if (st.tab === "tu") { var y = scrollY; renderHead(); renderWords($(".rc-body")); scrollTo(0, y); } return; }
      if (t.dataset.qi != null) { st.ans[L().n][+t.dataset.qi] = +t.dataset.qk; var y2 = scrollY; renderQs($(".rc-body")); scrollTo(0, y2); return; }
      if (t.hasAttribute("data-qreset")) { st.ans[L().n] = {}; render(); return; }
      if (t.dataset.kind) { newQuiz(t.dataset.kind); render(); return; }
      if (t.dataset.opt != null) { var z = st.quiz, q = z.qs[z.k]; z.picked = +t.dataset.opt; if (q.opts[z.picked] === q.w) z.right++; else z.wrong.push(q.w); render(); return; }
      if (t.hasAttribute("data-qnext")) { st.quiz.k++; st.quiz.picked = null; render(); return; }
      if (t.hasAttribute("data-again")) { newQuiz(st.quiz.kind); render(); return; }
      if (t.hasAttribute("data-kindmenu")) { st.quiz = null; render(); return; }
    });
    root.addEventListener("change", function (e) {
      var c = e.target.dataset.ctl;
      if (c === "hl") { st.hl = e.target.checked; save(); root.querySelector(".vh-text").classList.toggle("hl", st.hl); }
      if (c === "ruby") { st.ruby = e.target.checked; save(); renderRead($(".rc-body")); }
      if (c === "onlynew") { st.onlyNew = e.target.checked; renderWords($(".rc-body")); }
    });
    var qt = null;
    root.addEventListener("input", function (e) {
      if (e.target.dataset.ctl !== "q") return;
      st.q = e.target.value; clearTimeout(qt);
      qt = setTimeout(function () { var pos = e.target.selectionStart; renderWords($(".rc-body")); var i = root.querySelector('[data-ctl="q"]'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} }, 200);
    });

    var started = false;
    function start() {
      if (started) return; started = true;
      (window[C.v] ? Promise.resolve() : new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = C.src + "?v=1"; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }))
        .then(function () { if (st.l >= data().length) st.l = 0; render(); })
        .catch(function () { started = false; $(".rc-body").innerHTML = '<p class="sx-note">Không tải được bài học. Kiểm tra mạng rồi tải lại trang nhé.</p>'; });
    }
    function onShow() { if (location.hash === "#" + root.id) start(); }
    window.addEventListener("hashchange", onShow);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); }).observe(root);
    onShow();
  }
  Array.prototype.forEach.call(document.querySelectorAll("section.rc[data-src]"), Course);
})();
