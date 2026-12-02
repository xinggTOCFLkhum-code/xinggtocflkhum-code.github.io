/* XING.G — Câu chuyện chữ Hán: học chữ, xem thứ tự nét, tập viết, thẻ ghi nhớ, kiểm tra */
(function () {
  "use strict";
  var root = document.getElementById("chuhan");
  if (!root) return;
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var st = { b: 1, l: 0, i: 0, mode: "hoc", fc: 0, flip: false, order: null, quiz: null };
  var firstVisit = true;
  try { var sv = JSON.parse(localStorage.getItem("xingg-chuhan") || "null"); if (sv) { firstVisit = false; st.b = sv.b == null ? 1 : sv.b; st.l = sv.l || 0; } } catch (e) {}
  if (firstVisit) st.b = 0;
  var loaded = {}, writers = [];

  function load(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src + "?v=1"; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error("Không tải được " + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  function book() { return window.CHUHAN[st.b - 1]; }
  function lesson() { return book().ls[st.l]; }
  function cur() { return lesson().cs[st.i]; }
  function save() { try { localStorage.setItem("xingg-chuhan", JSON.stringify({ b: st.b, l: st.l })); } catch (e) {} }
  function doneKey(b, l) { return "ch" + b + "-" + (l + 1); }
  function isDone(b, l) { try { return (JSON.parse(localStorage.getItem("xingg-done") || "[]")).indexOf(doneKey(b, l)) >= 0; } catch (e) { return false; } }

  /* ---------- phát âm ---------- */
  var voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    var vs = speechSynthesis.getVoices();
    voice = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(t) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = 0.85; if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  }
  var SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
  function spk(t, label) { return '<button type="button" class="ch-say" data-say="' + esc(t) + '" aria-label="Nghe ' + esc(label || t) + '">' + SPK + "</button>"; }

  /* ---------- khung chính ---------- */
  function renderBooks() {
    $("#chBooks").innerHTML = '<button type="button" class="ch-book rule" data-book="0" aria-pressed="' + (st.b === 0) + '"><b>Quy tắc viết</b><span>8 nét cơ bản, 18 nét biến thể, 7 quy tắc</span></button>' + window.CHUHAN.map(function (bk) {
      var n = bk.ls.reduce(function (a, l) { return a + l.cs.length; }, 0);
      var d = bk.ls.filter(function (l, i) { return isDone(bk.b, i); }).length;
      return '<button type="button" class="ch-book" data-book="' + bk.b + '" aria-pressed="' + (bk.b === st.b) + '"><b>Tập ' + bk.b + '</b><span>' + n + " chữ, 12 bài" + (d ? ", ✓ " + d : "") + "</span></button>";
    }).join("");
  }
  function renderLessons() {
    $("#chLessons").innerHTML = book().ls.map(function (l, i) {
      var chars = l.cs.map(function (c) { return c.c; }).join(" ");
      return '<button type="button" class="ch-les' + (isDone(st.b, i) ? " done" : "") + '" data-les="' + i + '" aria-pressed="' + (i === st.l) + '"><small>Bài ' + l.n + (isDone(st.b, i) ? " ✓" : "") + '</small><b lang="zh-Hant">' + esc(chars) + "</b><span>" + esc(l.t) + "</span></button>";
    }).join("");
    var a = $("#chLessons [aria-pressed=true]");
    if (a && a.scrollIntoView && root.offsetParent) { try { a.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }
  }
  function renderHead() {
    var l = lesson();
    $("#chHead").innerHTML = '<div><small>Tập ' + st.b + ", Bài " + l.n + '</small><h3>' + esc(l.t) + '</h3></div><div class="ch-modes" role="tablist">' +
      [["hoc", "Học chữ"], ["the", "Thẻ ghi nhớ"], ["kt", "Kiểm tra"]].map(function (m) { return '<button type="button" role="tab" class="chip" data-mode="' + m[0] + '" aria-selected="' + (st.mode === m[0]) + '" aria-pressed="' + (st.mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div>";
  }
  function render() {
    stopWriters();
    renderBooks();
    var rulesOn = st.b === 0;
    $("#chRules").hidden = !rulesOn;
    ["#chLessons", "#chHead", "#chBody"].forEach(function (q) { $(q).hidden = rulesOn; });
    if (rulesOn) return;
    renderLessons(); renderHead();
    var box = $("#chBody");
    if (st.mode === "hoc") renderLearn(box);
    else if (st.mode === "the") renderCards(box);
    else renderQuiz(box);
  }

  /* ---------- học chữ ---------- */
  function renderLearn(box) {
    var l = lesson(), c = cur();
    var multi = c.c.length > 1;
    box.innerHTML =
      '<div class="ch-picks" role="tablist" aria-label="Chọn chữ">' + l.cs.map(function (x, i) { return '<button type="button" role="tab" class="ch-pick" data-i="' + i + '" aria-selected="' + (i === st.i) + '" lang="zh-Hant">' + esc(x.c) + "</button>"; }).join("") + "</div>" +
      '<article class="ch-card">' +
      '<div class="ch-write" data-hz-keep>' +
      '<div class="ch-grids' + (multi ? " two" : "") + '">' + c.c.split("").map(function (ch, k) { return '<div class="ch-grid" id="chW' + k + '"><span class="ch-fallback" lang="zh-Hant">' + esc(ch) + "</span></div>"; }).join("") + "</div>" +
      '<div class="ch-wbtn"><button type="button" class="sx-btn pri" data-w="play">▶ Xem cách viết</button><button type="button" class="sx-btn" data-w="quiz">✍ Tự viết thử</button></div>' +
      '<p class="ch-wmsg" id="chWmsg" role="status">Màu đỏ là bộ thủ. Bấm "Tự viết thử" rồi dùng ngón tay hoặc chuột viết từng nét vào ô.</p>' +
      (/[草華花苗苞莫暮幕墓慕摸]/.test(c.c) ? '<p class="ch-twnote">Chuẩn Đài Loan viết bộ 艹 thành <b>4 nét</b> (hai chữ 十 nhỏ), nên số nét bên cạnh tính theo cách này. Hình động đang vẽ 艹 bằng 3 nét.</p>' : "") +
      "</div>" +
      '<div class="ch-info">' +
      '<div class="ch-top"><span class="ch-big" lang="zh-Hant">' + esc(c.c) + '</span><div><div class="ch-py">' + esc(c.py) + spk(c.c, c.c) + '</div><div class="ch-hv">Hán Việt: <b>' + esc(c.hv) + "</b></div></div></div>" +
      '<div class="ch-tags"><span><small>Loại từ</small>' + esc(c.pos) + "</span>" + (c.rad ? '<span><small>Bộ thủ</small><b lang="zh-Hant">' + esc(c.rad) + "</b></span>" : "") + (c.n ? "<span><small>Số nét</small>" + esc(c.n) + "</span>" : "") + "</div>" +
      '<p class="ch-mean"><small>Nghĩa</small>' + esc(c.m) + "</p>" +
      (c.xc ? '<p class="ch-xc"><small>Chữ ví dụ</small><span lang="zh-Hant">' + esc(c.xc) + "</span></p>" : "") +
      '<div class="ch-tip"><b>💡 Mẹo nhớ</b><p>' + esc(c.tip) + "</p></div>" +
      '<div class="ch-words"><small>Từ thường dùng</small><ul>' + c.w.map(function (w) { return '<li><b lang="zh-Hant">' + esc(w[0]) + "</b>" + spk(w[0]) + "<span>" + esc(w[1]) + "</span><em>" + esc(w[2]) + "</em></li>"; }).join("") + "</ul></div>" +
      (c.ex && c.ex[0] ? '<div class="ch-ex"><small>Câu ví dụ</small><p class="zh" lang="zh-Hant">' + esc(c.ex[0]) + spk(c.ex[0], "câu ví dụ") + '</p><p class="py">' + esc(c.ex[1] || "") + '</p><p class="vi">' + esc(c.ex[2] || "") + "</p></div>" : "") +
      "</div>" +
      "</article>" +
      '<div class="ch-nav"><button type="button" class="sx-btn" data-step="-1">← Chữ trước</button><span>' + (st.i + 1) + " / " + l.cs.length + '</span><button type="button" class="sx-btn" data-step="1">Chữ sau →</button></div>';
    makeWriters(c.c, multi);
  }
  function stopWriters() { writers.forEach(function (w) { try { w.cancelQuiz(); } catch (e) {} }); writers = []; }
  function makeWriters(text, multi) {
    Promise.all([load("hanzi-writer.min.js"), load("chuhan-net-" + st.b + ".js")]).then(function () {
      if (!window.HanziWriter) return;
      var css = getComputedStyle(document.documentElement);
      var ink = (css.getPropertyValue("--ink") || "#161313").trim(), jade = (css.getPropertyValue("--jade") || "#982A2B").trim();
      text.split("").forEach(function (ch, k) {
        var el = document.getElementById("chW" + k); if (!el) return;
        var size = el.clientWidth || (multi ? 150 : 260);
        el.querySelector(".ch-fallback") && el.querySelector(".ch-fallback").remove();
        var w = window.HanziWriter.create(el, ch, {
          width: size, height: size, padding: Math.round(size * 0.06),
          strokeColor: ink, radicalColor: jade, outlineColor: "rgba(150,140,140,.28)", drawingColor: jade, highlightColor: "#E3716F",
          strokeAnimationSpeed: 1, delayBetweenStrokes: 260, showCharacter: true, showOutline: true,
          charDataLoader: function (c, onLoad, onErr) { var d = window.CHN && window.CHN[c]; if (d) onLoad(d); else onErr(new Error("no data")); },
          onLoadCharDataError: function () { el.innerHTML = '<span class="ch-fallback" lang="zh-Hant">' + esc(ch) + "</span>"; }
        });
        writers.push(w);
      });
    }).catch(function () {});
  }
  function playAll() {
    var i = 0;
    (function next() { if (i >= writers.length) return; var w = writers[i++]; w.showCharacter(); w.animateCharacter({ onComplete: function () { setTimeout(next, 300); } }); })();
  }
  function quizAll() {
    var msg = $("#chWmsg"), i = 0, total = 0;
    (function next() {
      if (i >= writers.length) { msg.textContent = total === 0 ? "Tuyệt vời! Bạn viết đúng hết các nét 🎉" : "Xong rồi! Bạn viết sai " + total + " lần. Thử lại để nhớ chắc hơn nhé."; return; }
      var w = writers[i++];
      msg.textContent = "Viết từng nét theo đúng thứ tự. Viết sai 3 lần, nét đúng sẽ hiện gợi ý.";
      w.quiz({
        showHintAfterMisses: 3, leniency: 1.2,
        onMistake: function () { total++; },
        onComplete: function (r) { setTimeout(next, 500); }
      });
    })();
  }

  /* ---------- thẻ ghi nhớ ---------- */
  function deck() { var cs = lesson().cs; return st.order ? st.order.map(function (k) { return cs[k]; }) : cs; }
  function renderCards(box) {
    var d = deck(), c = d[st.fc] || d[0];
    box.innerHTML = '<div class="ch-fcw"><button type="button" class="ch-fc' + (st.flip ? " flip" : "") + '" id="chFc" aria-label="Lật thẻ">' +
      '<span class="f" lang="zh-Hant">' + esc(c.c) + '<small>Bấm để lật thẻ</small></span>' +
      '<span class="b"><b>' + esc(c.py) + "</b><i>" + esc(c.hv) + "</i><span>" + esc(c.m) + "</span><small>" + esc(c.pos) + "</small></span>" +
      "</button>" +
      '<div class="ch-nav"><button type="button" class="sx-btn" data-fcs="-1">← Trước</button><span>' + (st.fc + 1) + " / " + d.length + '</span><button type="button" class="sx-btn" data-fcs="1">Sau →</button></div>' +
      '<div class="ch-nav"><button type="button" class="sx-btn" data-shuffle>🔀 Trộn thẻ</button>' + spk(c.c, c.c) + "</div></div>";
  }

  /* ---------- kiểm tra ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pool() {
    // lấy thêm chữ trong cùng tập để có đủ phương án nhiễu
    var all = []; book().ls.forEach(function (l) { l.cs.forEach(function (c) { all.push(c); }); });
    return all;
  }
  function newQuiz() {
    var cs = lesson().cs, all = pool(), qs = [];
    shuffle(cs).forEach(function (c, k) {
      var type = ["c2m", "m2c", "p2c"][k % 3];
      var others = shuffle(all.filter(function (x) { return x.c !== c.c && x.m !== c.m; })).slice(0, 3);
      qs.push({ c: c, type: type, opts: shuffle([c].concat(others)) });
    });
    st.quiz = { qs: qs, k: 0, right: 0, picked: null };
  }
  function renderQuiz(box) {
    if (!st.quiz) newQuiz();
    var z = st.quiz;
    if (z.k >= z.qs.length) {
      var pct = Math.round(z.right * 100 / z.qs.length);
      if (pct >= 80) { try { window.XACC && XACC.done(doneKey(st.b, st.l)); } catch (e) {} try { var dn = JSON.parse(localStorage.getItem("xingg-done") || "[]"); if (dn.indexOf(doneKey(st.b, st.l)) < 0) { dn.push(doneKey(st.b, st.l)); localStorage.setItem("xingg-done", JSON.stringify(dn)); } } catch (e) {} }
      box.innerHTML = '<div class="ch-res"><b>' + z.right + " / " + z.qs.length + "</b><p>" + (pct >= 80 ? "Xuất sắc! Bạn đã hoàn thành bài này ✓" : "Cố thêm chút nữa nhé! Đạt từ 80% để hoàn thành bài.") + '</p><div class="ch-nav"><button type="button" class="sx-btn pri" data-again>Làm lại</button>' + (st.l < book().ls.length - 1 ? '<button type="button" class="sx-btn" data-nextles>Bài tiếp theo →</button>' : "") + "</div></div>";
      renderBooks(); renderLessons();
      return;
    }
    var q = z.qs[z.k], c = q.c;
    var prompt = q.type === "c2m" ? '<span class="qz-c" lang="zh-Hant">' + esc(c.c) + '</span><p>Chữ này nghĩa là gì?</p>'
      : q.type === "m2c" ? '<span class="qz-m">' + esc(c.m) + "</span><p>Chữ nào mang nghĩa này?</p>"
      : '<span class="qz-p">' + esc(c.py) + spk(c.c, "phát âm") + "</span><p>Nghe và chọn chữ đúng</p>";
    box.innerHTML = '<div class="ch-quiz"><div class="qz-bar"><span style="width:' + Math.round(z.k * 100 / z.qs.length) + '%"></span></div><small>Câu ' + (z.k + 1) + " / " + z.qs.length + "</small>" +
      '<div class="qz-q">' + prompt + "</div>" +
      '<div class="qz-opts' + (q.type === "c2m" ? " txt" : "") + '">' + q.opts.map(function (o, i) {
        var label = q.type === "c2m" ? esc(o.m) : '<span lang="zh-Hant">' + esc(o.c) + "</span>";
        var cls = z.picked == null ? "" : o === c ? " ok" : i === z.picked ? " no" : "";
        return '<button type="button" class="qz-o' + cls + '" data-opt="' + i + '"' + (z.picked != null ? " disabled" : "") + ">" + label + "</button>";
      }).join("") + "</div>" +
      (z.picked != null ? '<div class="qz-fb"><p>' + (q.opts[z.picked] === c ? "✓ Chính xác!" : "✗ Chưa đúng.") + ' <b lang="zh-Hant">' + esc(c.c) + "</b> " + esc(c.py) + ": " + esc(c.m) + '</p><button type="button" class="sx-btn pri" data-qnext>Câu tiếp →</button></div>' : "") +
      "</div>";
    if (q.type === "p2c" && z.picked == null) setTimeout(function () { say(c.c); }, 250);
  }

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || !root.contains(t)) return;
    if (t.dataset.say) { say(t.dataset.say); return; }
    if (t.dataset.book != null) { st.b = +t.dataset.book; st.l = 0; st.i = 0; st.fc = 0; st.order = null; st.quiz = null; st.flip = false; save(); render(); return; }
    if (t.dataset.les != null) { st.l = +t.dataset.les; st.i = 0; st.fc = 0; st.order = null; st.quiz = null; st.flip = false; save(); render(); return; }
    if (t.dataset.mode) { st.mode = t.dataset.mode; st.quiz = null; st.flip = false; render(); return; }
    if (t.dataset.i != null) { st.i = +t.dataset.i; render(); return; }
    if (t.dataset.step) {
      var n = lesson().cs.length; st.i = st.i + (+t.dataset.step);
      if (st.i >= n) { if (st.l < book().ls.length - 1) { st.l++; st.i = 0; save(); } else st.i = n - 1; }
      if (st.i < 0) { if (st.l > 0) { st.l--; st.i = lesson().cs.length - 1; save(); } else st.i = 0; }
      render(); return;
    }
    if (t.dataset.w === "play") { writers.forEach(function (w) { try { w.cancelQuiz(); } catch (x) {} }); playAll(); return; }
    if (t.dataset.w === "quiz") { quizAll(); return; }
    if (t.id === "chFc") { st.flip = !st.flip; t.classList.toggle("flip", st.flip); return; }
    if (t.dataset.fcs) { var len = lesson().cs.length; st.fc = (st.fc + (+t.dataset.fcs) + len) % len; st.flip = false; render(); return; }
    if (t.hasAttribute("data-shuffle")) { st.order = shuffle(lesson().cs.map(function (x, i) { return i; })); st.fc = 0; st.flip = false; render(); return; }
    if (t.dataset.opt != null) { st.quiz.picked = +t.dataset.opt; var q = st.quiz.qs[st.quiz.k]; if (q.opts[st.quiz.picked] === q.c) st.quiz.right++; render(); return; }
    if (t.hasAttribute("data-qnext")) { st.quiz.k++; st.quiz.picked = null; render(); return; }
    if (t.hasAttribute("data-again")) { st.quiz = null; render(); return; }
    if (t.hasAttribute("data-nextles")) { st.l++; st.i = 0; st.quiz = null; save(); render(); return; }
  });
  root.addEventListener("keydown", function (e) {
    if (st.mode === "hoc" && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !/INPUT|TEXTAREA/.test(e.target.tagName)) {
      var b = root.querySelector('[data-step="' + (e.key === "ArrowRight" ? 1 : -1) + '"]'); if (b) { e.preventDefault(); b.click(); }
    }
  });

  var started = false;
  function start() {
    if (started) return; started = true;
    $("#chBody").innerHTML = '<p class="sx-note">Đang tải bài học…</p>';
    load("chuhan-data.js").then(function () {
      if (st.b > window.CHUHAN.length) st.b = 1;
      if (st.b && st.l >= book().ls.length) st.l = 0;
      render();
    }).catch(function () { started = false; $("#chBody").innerHTML = '<p class="sx-note">Không tải được bài học. Kiểm tra mạng rồi tải lại trang nhé.</p>'; });
  }
  function onShow() { if (location.hash === "#chuhan") start(); }
  window.addEventListener("hashchange", onShow);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); }).observe(root);
  onShow();
})();
