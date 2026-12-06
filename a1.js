/* XING.G — Nhập môn A1: bảng pinyin (thanh mẫu × vận mẫu), luyện thanh điệu, âm dễ nhầm,
   đọc từ A1 có máy chấm, và luyện viết chữ Hán A1 bằng Hanzi Writer. Cách đọc theo chuẩn Đài Loan. */
(function () {
  "use strict";
  var SEC = document.getElementById("nhapmon");
  if (!SEC) return;
  var root = SEC.querySelector(".a1-root");
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var loaded = {};
  function load(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src + "?v=1"; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error(src)); }; document.head.appendChild(s); });
    return loaded[src];
  }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- pinyin ---------- */
  var MARK = { a: "āáǎà", o: "ōóǒò", e: "ēéěè", i: "īíǐì", u: "ūúǔù", "ü": "ǖǘǚǜ" };
  function tm(s, t) { /* đặt dấu thanh */
    if (!t || t > 4) return s;
    var v = /a/.test(s) ? "a" : /o/.test(s) ? "o" : /e/.test(s) ? "e" : /iu/.test(s) ? "u" : /ui/.test(s) ? "i" : null;
    if (!v) { for (var k = s.length - 1; k >= 0; k--) if (MARK[s[k]]) { v = s[k]; break; } }
    if (!v) return s;
    var i = v === "u" && /iu/.test(s) ? s.lastIndexOf("u") : s.indexOf(v);
    return s.slice(0, i) + MARK[v][t - 1] + s.slice(i + 1);
  }
  var TONE_MARKED = "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ";
  function toneOf(p) { for (var i = 0; i < p.length; i++) { var k = TONE_MARKED.indexOf(p[i]); if (k >= 0) return k % 4 + 1; } return 5; }
  function bare(p) { return p.normalize("NFD").replace(/[̀-̄̌]/g, "").normalize("NFC").replace(/v/g, "ü").toLowerCase(); }

  var INI = ["b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "zh", "ch", "sh", "r", "z", "c", "s", ""];
  var GROUPS = [
    ["Vần đơn, vần a·o·e", ["-i", "a", "o", "e", "er", "ai", "ei", "ao", "ou", "an", "en", "ang", "eng", "ong"]],
    ["Vần bắt đầu bằng i", ["i", "ia", "iao", "ie", "iu", "ian", "in", "iang", "ing", "iong"]],
    ["Vần bắt đầu bằng u", ["u", "ua", "uo", "uai", "ui", "uan", "un", "uang", "ueng"]],
    ["Vần bắt đầu bằng ü", ["ü", "üe", "üan", "ün"]]
  ];
  var Y = { i: "yi", ia: "ya", iao: "yao", ie: "ye", iu: "you", ian: "yan", "in": "yin", iang: "yang", ing: "ying", iong: "yong", u: "wu", ua: "wa", uo: "wo", uai: "wai", ui: "wei", uan: "wan", un: "wen", uang: "wang", ueng: "weng", "ü": "yu", "üe": "yue", "üan": "yuan", "ün": "yun" };
  function spell(ini, fin) {
    if (fin === "-i") return /^(zh|ch|sh|r|z|c|s)$/.test(ini) ? ini + "i" : null;
    if (!ini) return Y[fin] || fin;
    if (fin === "ueng") return null;
    if (/^[jqx]$/.test(ini) && fin[0] === "u") return null;
    if (/^(zh|ch|sh|r|z|c|s)$/.test(ini) && fin[0] === "i") return null;
    if (/^[jqx]$/.test(ini) && fin[0] === "ü") return ini + "u" + fin.slice(1);
    return ini + fin;
  }
  var TIPS = {
    b: "Như “p” tiếng Việt nhưng không bật hơi (gần “b” nhẹ).", p: "“p” bật hơi mạnh: để tờ giấy trước miệng sẽ thấy giấy rung.", m: "Như “m”.", f: "Như “ph”.",
    d: "Như “t” tiếng Việt, không bật hơi.", t: "Như “th”, bật hơi mạnh.", n: "Như “n”.", l: "Như “l”.",
    g: "Như “c/k”, không bật hơi.", k: "“k” bật hơi mạnh (không phải “kh” tiếng Việt).", h: "Gần “h”, hơi ma sát ở cuống họng như “kh” nhẹ.",
    j: "Gần “ch” nhưng mặt lưỡi áp lên ngạc, không bật hơi.", q: "Như j nhưng bật hơi mạnh.", x: "Gần “x” tiếng Việt, mặt lưỡi sát ngạc trên.",
    zh: "Gần “tr”, uốn đầu lưỡi lên, không bật hơi. Người Đài Loan thường uốn lưỡi nhẹ hơn người Bắc Kinh.", ch: "Như zh nhưng bật hơi.", sh: "Gần “s” uốn lưỡi.", r: "Uốn lưỡi như sh nhưng rung dây thanh, gần “r/gi” nhẹ.",
    z: "Như “ch” đầu lưỡi (ts), không bật hơi.", c: "Như z nhưng bật hơi mạnh (ts‘).", s: "Như “x” tiếng Việt."
  };
  var FTIPS = { "-i": "Sau zh ch sh r và z c s, “i” đọc gần “ư”, không đọc là “i”.", e: "Gần “ưa/ơ” đọc liền, miệng hơi dẹt.", o: "Gần “ô” rồi lướt nhẹ, thường đi với b p m f.", er: "“ơ” rồi cong lưỡi lên.", ian: "Đọc gần “iên”, không đọc “ian”.", ie: "Gần “iê”.", "ü": "Tròn môi như “u” nhưng lưỡi đặt như “i”.", "üe": "Gần “uê” với môi tròn.", un: "Viết un, đọc gần “uân”.", ui: "Viết ui, đọc gần “uây”.", iu: "Viết iu, đọc gần “iêu/iâu”.", ong: "Gần “ung”.", eng: "Gần “âng”.", en: "Gần “ân”.", ou: "Gần “âu”.", ao: "Gần “ao”.", ei: "Gần “ây”." };

  /* ---------- giọng đọc ---------- */
  var VOICE = null;
  function pv() { if (!("speechSynthesis" in window)) return; var vs = speechSynthesis.getVoices(); VOICE = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
  if ("speechSynthesis" in window) { pv(); try { speechSynthesis.addEventListener("voiceschanged", pv); } catch (e) {} }
  function say(t, rate, done) {
    if (!("speechSynthesis" in window)) { done && done(); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = rate || 0.75; if (VOICE) u.voice = VOICE;
    if (done) { u.onend = function () { done(); }; u.onerror = function () { done(); }; }
    setTimeout(function () { speechSynthesis.speak(u); }, 30);
  }
  function sayList(list, i) { i = i || 0; if (i >= list.length) return; say(list[i], 0.7, function () { setTimeout(function () { sayList(list, i + 1); }, 350); }); }

  var D = null; /* A1DATA */
  var S = LS("xingg-a1", { tab: "bang", grp: 0, lv: 2, wi: 0 });
  function save() { LSset("xingg-a1", { tab: S.tab, grp: S.grp, lv: S.lv, wi: S.wi }); }

  function tabs() {
    return '<div class="ot-tabs a1-tabs" role="tablist">' + [["bang", "🔤 Bảng pinyin"], ["thanh", "🎵 Luyện thanh điệu"], ["nham", "👂 Âm dễ nhầm"], ["doc", "🎙 Đọc từ A1"], ["viet", "✍️ Luyện viết chữ A1"]].map(function (t) { return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>";
  }
  function render() {
    stopRec();
    if (S.tab === "bang") renderTable();
    else if (S.tab === "thanh") renderTone();
    else if (S.tab === "nham") renderPairs();
    else if (S.tab === "doc") renderRead();
    else renderWrite();
  }

  /* ---------- 1. Bảng pinyin ---------- */
  function toneSvg() {
    /* biểu đồ 5 mức cao độ: thanh 1 = 55, thanh 2 = 35, thanh 3 = 214 (Đài Loan hay đọc nửa thanh 21), thanh 4 = 51 */
    var y = function (lv) { return 10 + (5 - lv) * 18; };
    var path = [["M30 " + y(5) + " L130 " + y(5), "1"], ["M30 " + y(3) + " L130 " + y(5), "2"], ["M30 " + y(2) + " Q65 " + (y(1) + 8) + " 85 " + y(1) + " T130 " + y(4), "3"], ["M30 " + y(5) + " L130 " + y(1), "4"]];
    return '<div class="a1-tones">' + path.map(function (p, k) {
      return '<figure><svg viewBox="0 0 150 110" aria-hidden="true"><g stroke="currentColor" stroke-opacity=".18">' + [1, 2, 3, 4, 5].map(function (l) { return '<line x1="20" x2="140" y1="' + y(l) + '" y2="' + y(l) + '"/>'; }).join("") + '</g><path d="' + p[0] + '" fill="none" stroke="var(--jade)" stroke-width="6" stroke-linecap="round"/></svg><figcaption><b>Thanh ' + p[1] + "</b> " + ["mā 媽 · cao, bằng", "má 麻 · từ giữa lên cao", "mǎ 馬 · xuống thấp rồi lên", "mà 罵 · từ cao xuống thấp"][k] + "</figcaption></figure>";
    }).join("") + '</div><p class="hc-note">Ở Đài Loan, thanh 3 khi không đứng cuối câu thường chỉ đọc nửa đầu (thấp xuống, không lên lại). Hai thanh 3 đi liền nhau thì thanh 3 đầu đọc thành thanh 2: 你好 ní hǎo. Thanh nhẹ (khinh thanh) cũng ít dùng hơn tiếng phổ thông Đại lục, ví dụ 早上 zǎoshàng.</p>';
  }
  function renderTable() {
    var g = GROUPS[S.grp], fins = g[1];
    var head = "<tr><th></th>" + fins.map(function (f) { return '<th title="' + E(FTIPS[f] || "") + '">' + (f === "-i" ? "-i" : f) + "</th>"; }).join("") + "</tr>";
    var body = INI.map(function (ini) {
      var cells = fins.map(function (f) {
        var s = spell(ini, f), ok = s && D.syl[s];
        return ok ? '<td><button type="button" class="a1-cell" data-syl="' + s + '">' + s + "</button></td>" : '<td class="na">' + "</td>";
      }).join("");
      if (!/a1-cell/.test(cells)) return "";
      return '<tr><th title="' + E(TIPS[ini] || "Không có thanh mẫu") + '">' + (ini || "Ø") + "</th>" + cells + "</tr>";
    }).join("");
    root.innerHTML = tabs() +
      '<p class="hc-note">Mỗi âm tiết tiếng Trung = <b>thanh mẫu</b> (phụ âm đầu, cột trái) + <b>vận mẫu</b> (phần vần, hàng trên) + <b>thanh điệu</b>. Bấm vào một ô để nghe 4 thanh, kèm chữ Hán và từ ví dụ trong 華語八千詞表. Ô trống là tổ hợp không có trong tiếng Trung.</p>' +
      toneSvg() +
      '<div class="ko-chips" role="group" aria-label="Nhóm vần">' + GROUPS.map(function (x, k) { return '<button type="button" class="ko-chip" data-grp="' + k + '" aria-pressed="' + (S.grp === k) + '">' + x[0] + "</button>"; }).join("") + "</div>" +
      '<div class="a1-tblwrap"><table class="a1-tbl"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
      '<div class="a1-det" hidden></div>' +
      '<details class="ot-how"><summary>Mẹo phát âm thanh mẫu và vận mẫu cho người Việt</summary><div class="a1-tips"><div><h5>Thanh mẫu</h5><ul>' + INI.filter(Boolean).map(function (i) { return "<li><b>" + i + "</b> " + E(TIPS[i]) + "</li>"; }).join("") + "</ul></div><div><h5>Vận mẫu dễ đọc sai</h5><ul>" + Object.keys(FTIPS).map(function (f) { return "<li><b>" + f + "</b> " + E(FTIPS[f]) + "</li>"; }).join("") + "</ul><p class=\"hc-note\">Quy tắc viết: j q x đi với ü thì bỏ hai chấm (ju, que, xuan); đứng đầu âm tiết thì i → y, u → w, ü → yu (yi, wu, yu).</p></div></div></details>";
  }
  function showSyl(s, anchor) {
    var box = root.querySelector(".a1-det"), d = D.syl[s] || {};
    root.querySelectorAll(".a1-cell").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-syl") === s); });
    var parts = s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]?)(.*)$/), ini = parts[1], fin = parts[2];
    box.hidden = false;
    box.innerHTML = '<div class="a1-dh"><b>' + s + '</b><button type="button" class="btn-s" data-all="' + s + '">🔊 Nghe cả 4 thanh</button><button type="button" class="ko-px" data-close aria-label="Đóng">×</button></div>' +
      '<div class="a1-four">' + [1, 2, 3, 4].map(function (t) {
        var x = d[t];
        if (!x) return '<div class="a1-t na"><span class="a1-tp">' + tm(s, t) + "</span><small>Không có chữ thông dụng</small></div>";
        return '<button type="button" class="a1-t" data-say="' + E(x[4] ? x[1] : x[0]) + '"><span class="a1-tp">' + tm(s, t) + '</span><b lang="zh-Hant-TW">' + E(x[0]) + '</b><small lang="zh-Hant-TW">' + E(x[1]) + " · " + E(x[2]) + "</small><small>" + E(x[3]) + "</small></button>";
      }).join("") + "</div>" +
      ((TIPS[ini] || FTIPS[fin]) ? '<p class="hc-note">' + (TIPS[ini] ? "<b>" + ini + "</b>: " + E(TIPS[ini]) + " " : "") + (FTIPS[fin] ? "<b>" + fin + "</b>: " + E(FTIPS[fin]) : "") + "</p>" : "");
    if (innerWidth < 760) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- 2. Luyện thanh điệu ---------- */
  var TQ = null;
  function a1chars() { var set = {}; D.w.forEach(function (w) { if (w[3] <= 2) for (var i = 0; i < w[0].length; i++) set[w[0][i]] = 1; }); return set; }
  function toneItems() {
    var set = a1chars(), out = [];
    Object.keys(D.syl).forEach(function (s) { var d = D.syl[s]; Object.keys(d).forEach(function (t) { var x = d[t]; if (!x[4] && set[x[0]]) out.push({ s: s, t: +t, c: x[0], w: x[1], p: x[2], vi: x[3] }); }); });
    return out;
  }
  function renderTone() {
    if (!TQ) TQ = { mode: "one", n: 0, ok: 0, cur: null, ans: null, streak: 0 };
    root.innerHTML = tabs() +
      '<div class="ot-bar"><span class="ko-grp"><span>Dạng bài</span><span class="hc-seg">' + [["one", "Một âm tiết"], ["two", "Từ hai âm tiết"]].map(function (m) { return '<button type="button" data-tm="' + m[0] + '" aria-pressed="' + (TQ.mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + '</span></span><span class="a1-score">Đúng <b>' + TQ.ok + "</b>/" + TQ.n + (TQ.streak > 2 ? " · 🔥 " + TQ.streak + " câu liên tiếp" : "") + "</span></div>" +
      '<div class="a1-quiz"></div>';
    nextTone();
  }
  function nextTone() {
    var box = root.querySelector(".a1-quiz"); TQ.ans = null;
    if (TQ.mode === "one") {
      var it = shuf(toneItems())[0]; TQ.cur = it;
      box.innerHTML = '<p class="tt-lead">Nghe và chọn thanh điệu đúng.</p><div class="tt-aud"><button type="button" class="btn" data-tsay>🔊 Nghe</button></div><div class="a1-opts four">' + [1, 2, 3, 4].map(function (t) { return '<button type="button" class="tt-o" data-ta="' + t + '"><span>' + t + "</span><b>" + tm(it.s, t) + "</b></button>"; }).join("") + '</div><div class="a1-fb"></div>';
      say(it.c);
    } else {
      var ws = D.w.filter(function (w) { return w[3] <= 2 && w[0].length === 2 && w[5] && w[5].split(" ").every(function (p) { return toneOf(p) < 5; }); });
      var w = shuf(ws)[0], ps = w[5].split(" "), right = ps.map(toneOf).join("-");
      var opts = [right], pool = ["1-1", "1-2", "1-3", "1-4", "2-1", "2-2", "2-3", "2-4", "3-1", "3-2", "3-3", "3-4", "4-1", "4-2", "4-3", "4-4"];
      shuf(pool).forEach(function (o) { if (opts.length < 4 && opts.indexOf(o) < 0) opts.push(o); });
      opts = shuf(opts);
      TQ.cur = { w: w, right: right, opts: opts };
      box.innerHTML = '<p class="tt-lead">Nghe từ và chọn cặp thanh điệu (thanh gốc, chưa biến điệu).</p><div class="tt-aud"><button type="button" class="btn" data-tsay>🔊 Nghe</button></div><div class="a1-opts four">' + opts.map(function (o, k) { return '<button type="button" class="tt-o" data-ta="' + o + '"><span>' + "ABCD"[k] + "</span><b>Thanh " + o.replace("-", " + ") + "</b></button>"; }).join("") + '</div><div class="a1-fb"></div>';
      say(w[0]);
    }
  }
  function answerTone(v, btn) {
    if (TQ.ans != null) return;
    TQ.ans = v; TQ.n++;
    var right = TQ.mode === "one" ? String(TQ.cur.t) : TQ.cur.right, ok = String(v) === right;
    if (ok) { TQ.ok++; TQ.streak++; } else TQ.streak = 0;
    root.querySelectorAll("[data-ta]").forEach(function (b) { var val = b.getAttribute("data-ta"); b.classList.toggle("right", val === right); b.classList.toggle("wrong", b === btn && !ok); b.disabled = true; });
    var fb = root.querySelector(".a1-fb");
    if (TQ.mode === "one") { var c = TQ.cur; fb.innerHTML = (ok ? "✓ Chính xác! " : "✗ Đáp án: thanh " + c.t + ". ") + '<b lang="zh-Hant-TW">' + E(c.c) + "</b> " + tm(c.s, c.t) + ' · từ ví dụ <span lang="zh-Hant-TW">' + E(c.w) + "</span> " + E(c.p) + " (" + E(c.vi) + ')<div class="ot-bar"><button type="button" class="btn" data-tnext>Câu tiếp →</button><button type="button" class="btn-s" data-say="' + E(c.w) + '">🔊 Nghe từ ví dụ</button></div>'; }
    else { var w = TQ.cur.w; fb.innerHTML = (ok ? "✓ Chính xác! " : "✗ Đáp án: thanh " + right.replace("-", " + ") + ". ") + '<b lang="zh-Hant-TW">' + E(w[0]) + "</b> " + E(w[1]) + " · " + E(w[2]) + '<div class="ot-bar"><button type="button" class="btn" data-tnext>Câu tiếp →</button></div>'; }
    var sc = root.querySelector(".a1-score"); if (sc) sc.innerHTML = "Đúng <b>" + TQ.ok + "</b>/" + TQ.n + (TQ.streak > 2 ? " · 🔥 " + TQ.streak + " câu liên tiếp" : "");
    if (TQ.n % 10 === 0 && TQ.ok / TQ.n >= 0.8) { try { if (window.XACC) XACC.done("a1-thanh"); } catch (e) {} }
  }

  /* ---------- 3. Âm dễ nhầm ---------- */
  var PAIRS = [["zh", "z", "ini"], ["ch", "c", "ini"], ["sh", "s", "ini"], ["zh", "j", "ini"], ["ch", "q", "ini"], ["sh", "x", "ini"], ["b", "p", "ini"], ["d", "t", "ini"], ["g", "k", "ini"], ["r", "l", "ini"], ["f", "h", "ini"], ["an", "ang", "fin"], ["en", "eng", "fin"], ["in", "ing", "fin"], ["ian", "iang", "fin"], ["uan", "uang", "fin"], ["u", "ü", "set", [["lu", "lü"], ["nu", "nü"], ["wu", "yu"], ["wan", "yuan"], ["wen", "yun"], ["ye", "yue"], ["lie", "lüe"], ["zhu", "ju"], ["chu", "qu"], ["shu", "xu"]]], ["ou", "uo", "fin"]];
  var PQ = null;
  function splitSyl(s) { var m = s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs]?)(.*)$/); return [m[1], m[2]]; }
  var JQX = { i: "i", u: "u", a: "ia", an: "ian", ang: "iang", ao: "iao", ou: "iu", e: "ie", en: "in", eng: "ing", ong: "iong", uan: "uan", un: "un" };
  function pairItems(pi) {
    var p = PAIRS[pi], out = [];
    if (p[2] === "set") { p[3].forEach(function (x) { var a = D.syl[x[0]], b = D.syl[x[1]]; if (a && b) Object.keys(a).forEach(function (t) { if (b[t] && !a[t][4] && !b[t][4]) out.push([x[0], x[1], +t]); }); }); return out; }
    Object.keys(D.syl).forEach(function (s) {
      var sp = splitSyl(s), alt = null;
      if (p[2] === "ini" && sp[0] === p[0]) {
        if (/^[jqx]$/.test(p[1])) { var f2 = JQX[sp[1]]; if (f2) alt = p[1] + f2; }
        else alt = p[1] + sp[1];
      }
      if (p[2] === "fin" && sp[1] === p[0]) alt = sp[0] + p[1];
      if (!alt || alt === s || !D.syl[alt]) return;
      Object.keys(D.syl[s]).forEach(function (t) { if (D.syl[alt][t] && !D.syl[s][t][4] && !D.syl[alt][t][4]) out.push([s, alt, +t]); });
    });
    return out;
  }
  function renderPairs() {
    if (!PQ) PQ = { pi: 0, n: 0, ok: 0 };
    root.innerHTML = tabs() + '<p class="hc-note">Những cặp âm người Việt hay nghe nhầm. Chọn một cặp, nghe máy đọc rồi chọn âm đúng. Bấm vào từng phương án để nghe so sánh.</p>' +
      '<div class="ko-chips" role="group" aria-label="Cặp âm">' + PAIRS.map(function (p, k) { return '<button type="button" class="ko-chip" data-pi="' + k + '" aria-pressed="' + (PQ.pi === k) + '">' + p[0] + " / " + p[1] + "</button>"; }).join("") + '</div><div class="a1-quiz"></div>';
    nextPair();
  }
  function nextPair() {
    var items = pairItems(PQ.pi), box = root.querySelector(".a1-quiz");
    if (!items.length) { box.innerHTML = '<p class="hc-note">Chưa đủ dữ liệu cho cặp này, hãy chọn cặp khác.</p>'; return; }
    var it = shuf(items)[0], pick = Math.random() < 0.5 ? 0 : 1, sylR = it[pick], t = it[2];
    var cR = D.syl[sylR][t][0];
    PQ.cur = { it: it, right: sylR, t: t, ans: null };
    box.innerHTML = '<p class="tt-lead">Bạn nghe thấy âm nào?</p><div class="tt-aud"><button type="button" class="btn" data-psay="' + E(cR) + '">🔊 Nghe</button></div><div class="a1-opts">' + [it[0], it[1]].map(function (s) { var x = D.syl[s][t]; return '<button type="button" class="tt-o" data-pa="' + s + '"><span>' + tm(s, t) + '</span><b lang="zh-Hant-TW">?</b><small data-c="' + E(x[0]) + '"></small></button>'; }).join("") + '</div><div class="a1-fb"></div><p class="a1-score">Đúng <b>' + PQ.ok + "</b>/" + PQ.n + "</p>";
    say(cR);
  }
  function answerPair(s, btn) {
    var c = PQ.cur; if (c.ans != null) { var x = D.syl[s][c.t]; say(x[0]); return; }
    c.ans = s; PQ.n++; var ok = s === c.right; if (ok) PQ.ok++;
    root.querySelectorAll("[data-pa]").forEach(function (b) { var v = b.getAttribute("data-pa"), x = D.syl[v][c.t]; b.classList.toggle("right", v === c.right); b.classList.toggle("wrong", b === btn && !ok); b.querySelector("b").textContent = x[0]; b.querySelector("small").textContent = x[1] + " · " + x[3]; });
    root.querySelector(".a1-fb").innerHTML = (ok ? "✓ Đúng rồi!" : "✗ Máy đọc " + tm(c.right, c.t) + ".") + ' Bấm từng phương án để nghe so sánh.<div class="ot-bar"><button type="button" class="btn" data-pnext>Câu tiếp →</button></div>';
    var sc = root.querySelector(".a1-score"); if (sc) sc.innerHTML = "Đúng <b>" + PQ.ok + "</b>/" + PQ.n;
  }

  /* ---------- 4. Đọc từ A1 có máy chấm ---------- */
  var LVN = ["準備一級", "準備二級", "入門級 A1"];
  var RD = null, REC = null, recTimer = null;
  function wordsLv() { return D.w.filter(function (w) { return w[3] === S.lv; }); }
  function renderRead() {
    var ws = wordsLv(); if (S.wi >= ws.length) S.wi = 0;
    var w = ws[S.wi], SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var best = LS("xingg-a1-read", {});
    root.innerHTML = tabs() +
      '<div class="ko-chips" role="group" aria-label="Cấp">' + LVN.map(function (n, k) { return '<button type="button" class="ko-chip" data-lv="' + k + '" aria-pressed="' + (S.lv === k) + '">' + n + " · " + D.w.filter(function (x) { return x[3] === k; }).length + " từ</button>"; }).join("") + "</div>" +
      '<div class="a1-read"><div class="a1-wcard"><span class="a1-wn">Từ ' + (S.wi + 1) + "/" + ws.length + (best[w[0]] != null ? " · điểm cao nhất " + best[w[0]] : "") + '</span><b lang="zh-Hant-TW">' + E(w[0]) + '</b><div class="a1-syls">' + sylsHTML(w, null) + '</div><span class="a1-vi">' + E(w[2]) + "</span></div>" +
      '<div class="ot-bar" style="justify-content:center"><button type="button" class="btn-s" data-say="' + E(w[0]) + '">🔊 Nghe mẫu</button><button type="button" class="btn a1-mic" data-rec' + (SR ? "" : " disabled") + '>🎙 Bấm rồi đọc to</button><button type="button" class="btn-s" data-wprev>←</button><button type="button" class="btn-s" data-wnext>Từ tiếp →</button></div>' +
      '<div class="a1-res" aria-live="polite">' + (SR ? "" : "Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome, Edge hoặc Safari.") + "</div></div>" +
      '<p class="dt-fine">Máy chấm từng âm tiết: <span class="a1-k ok">xanh</span> đúng cả âm và thanh, <span class="a1-k tone">cam</span> đúng âm sai thanh, <span class="a1-k bad">đỏ</span> sai âm. Chức năng dùng nhận dạng giọng nói của trình duyệt nên chỉ để tham khảo.</p>';
  }
  function sylsHTML(w, res) {
    var ps = (w[5] || w[1]).split(" ");
    if (!w[5]) return '<span class="a1-s">' + E(w[1]) + "</span>";
    return ps.map(function (p, i) { var r = res ? res[i] : null; return '<span class="a1-s' + (r ? " " + r : "") + '"><i lang="zh-Hant-TW">' + E(w[0][i] || "") + "</i>" + E(p) + "</span>"; }).join("");
  }
  function stopRec() { if (REC) { try { REC.abort(); } catch (e) {} REC = null; } clearTimeout(recTimer); var b = root && root.querySelector("[data-rec]"); if (b) { b.classList.remove("on"); b.textContent = "🎙 Bấm rồi đọc to"; } }
  function startRec() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    var w = wordsLv()[S.wi];
    stopRec(); try { speechSynthesis.cancel(); } catch (e) {}
    var r = new SR(); REC = r; r.lang = "zh-TW"; r.interimResults = false; r.continuous = false; r.maxAlternatives = 5;
    var b = root.querySelector("[data-rec]"); b.classList.add("on"); b.textContent = "● Đang nghe… đọc to từ trên";
    var got = false;
    r.onresult = function (e) { got = true; var alts = []; for (var i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript); gradeRead(w, alts); };
    r.onerror = function (e) { if (e.error === "not-allowed") showRes("Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ web để cho phép."); else if (e.error === "no-speech") showRes("Máy chưa nghe thấy gì, hãy thử lại và đọc to hơn."); };
    r.onend = function () { stopRec(); if (!got && REC === null) {} };
    try { r.start(); } catch (e) { stopRec(); }
    recTimer = setTimeout(stopRec, 7000);
    load("pinyin-pro.min.js").catch(function () {});
  }
  function showRes(h) { var el = root.querySelector(".a1-res"); if (el) el.innerHTML = h; }
  function gradeRead(w, alts) {
    load("pinyin-pro.min.js").then(go, go);
    function go() {
      var target = (w[5] || "").split(" ").filter(Boolean), clean = function (s) { return s.replace(/[^㐀-鿿]/g, ""); };
      var best = null;
      alts.forEach(function (a) {
        var t = clean(a), res, sc;
        if (t === w[0] || (t.length > w[0].length && t.indexOf(w[0]) >= 0)) { res = target.map(function () { return "ok"; }); sc = 100; }
        else {
          var py = [];
          try { py = window.pinyinPro ? pinyinPro.pinyin(t, { type: "array" }) : []; } catch (e) {}
          res = target.map(function (p, i) { var q = py[i]; if (!q) return "bad"; if (bare(q) !== bare(p)) return "bad"; var a1 = toneOf(q), b1 = toneOf(p); return (a1 === b1 || a1 === 5 || b1 === 5) ? "ok" : "tone"; });
          sc = target.length ? Math.round(res.reduce(function (s, r) { return s + (r === "ok" ? 1 : r === "tone" ? 0.5 : 0); }, 0) / target.length * 100) : 0;
        }
        if (!best || sc > best.sc) best = { sc: sc, res: res, heard: a };
      });
      if (!best) return;
      root.querySelector(".a1-syls").innerHTML = sylsHTML(w, best.res);
      var rec = LS("xingg-a1-read", {}); rec[w[0]] = Math.max(rec[w[0]] || 0, best.sc); LSset("xingg-a1-read", rec);
      showRes('<div class="a1-big ' + (best.sc >= 80 ? "ok" : best.sc >= 50 ? "tone" : "bad") + '">' + best.sc + "<small>/100</small></div><p>Máy nghe được: <b lang=\"zh-Hant-TW\">" + E(best.heard) + "</b></p>" + (best.sc >= 80 ? "<p>Tốt lắm! Bấm “Từ tiếp”.</p>" : "<p>Nghe mẫu rồi thử lại, chú ý những âm tiết màu cam/đỏ.</p>"));
      var done = Object.keys(rec).filter(function (k) { return rec[k] >= 80; }).length;
      if (done && done % 20 === 0) { try { if (window.XACC) XACC.done("a1-doc-" + done); } catch (e) {} }
    }
  }

  /* ---------- 5. Luyện viết chữ ---------- */
  var WR = { c: null, writer: null, mode: "anim", mist: 0 };
  var TW4 = /[花苦英茶草菜華萬著蕉藥蘋]/;
  function charsLv() { var seen = {}, out = []; D.w.forEach(function (w) { if (w[3] === S.lv) for (var i = 0; i < w[0].length; i++) { var c = w[0][i]; if (/[一-鿿]/.test(c) && !seen[c]) { seen[c] = 1; out.push(c); } } }); return out; }
  function renderWrite() {
    var cs = charsLv(); if (!WR.c || cs.indexOf(WR.c) < 0) WR.c = cs[0];
    var words = D.w.filter(function (w) { return w[0].indexOf(WR.c) >= 0; }).slice(0, 4);
    root.innerHTML = tabs() +
      '<div class="ko-chips" role="group" aria-label="Cấp">' + LVN.map(function (n, k) { return '<button type="button" class="ko-chip" data-lv="' + k + '" aria-pressed="' + (S.lv === k) + '">' + n + "</button>"; }).join("") + "</div>" +
      '<div class="a1-write"><div class="a1-pad"><div class="a1-grid"><div class="a1-hw" aria-label="Khung viết chữ"></div></div>' +
        '<div class="ot-bar" style="justify-content:center"><button type="button" class="btn-s" data-wa>▶ Xem cách viết</button><button type="button" class="btn" data-wq>✍️ Tự viết</button><button type="button" class="btn-s" data-wh>💡 Gợi ý nét</button></div><p class="a1-wst" aria-live="polite"></p></div>' +
        '<div class="a1-winfo"><b class="a1-big-c" lang="zh-Hant-TW">' + E(WR.c) + '</b><span class="a1-sc"></span>' + (TW4.test(WR.c) ? '<p class="ch-twnote">Chuẩn Đài Loan viết bộ 艹 thành <b>4 nét</b> (hai chữ 十 nhỏ). Khung viết đang dùng 艹 3 nét, khi tự viết hãy theo hình động.</p>' : "") +
        '<ul class="a1-wl">' + words.map(function (w) { return '<li><button type="button" class="ko-vw" data-say="' + E(w[0]) + '"><b lang="zh-Hant-TW">' + E(w[0]) + "</b><span>" + E(w[1]) + "</span><small>" + E(w[2]) + "</small></button></li>"; }).join("") + "</ul></div></div>" +
      '<div class="a1-chars" role="group" aria-label="Chọn chữ">' + cs.map(function (c) { return '<button type="button" data-ch="' + c + '" class="' + (c === WR.c ? "on" : "") + (LS("xingg-a1-write", {})[c] ? " done" : "") + '" lang="zh-Hant-TW">' + c + "</button>"; }).join("") + "</div>" +
      '<p class="dt-fine">Thứ tự nét lấy từ dữ liệu Make Me a Hanzi (giấy phép Arphic). Một số chữ theo chuẩn của Bộ Giáo dục Đài Loan có thứ tự nét khác; khi cần, đối chiếu thêm với trang 常用國字標準字體筆順學習網 của Bộ Giáo dục Đài Loan.</p>';
    mountWriter();
  }
  function mountWriter() {
    var el = root.querySelector(".a1-hw"); if (!el) return;
    var c = WR.c, lv = S.lv, files = ["hanzi-writer.min.js"]; for (var i = 0; i <= lv; i++) files.push("a1-net-" + i + ".js");
    Promise.all(files.map(load)).then(function () {
      if (!root.querySelector(".a1-hw") || WR.c !== c) return;
      el.innerHTML = "";
      var size = Math.min(300, Math.max(220, el.parentNode.clientWidth - 8));
      WR.writer = HanziWriter.create(el, c, {
        width: size, height: size, padding: 14, showOutline: true, strokeAnimationSpeed: 0.9, delayBetweenStrokes: 220,
        strokeColor: getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#222",
        radicalColor: "#982A2B", outlineColor: "rgba(150,140,140,.28)", drawingColor: "#982A2B", highlightColor: "#E9A23B",
        charDataLoader: function (ch, ok, bad) { var d = window.CHN && window.CHN[ch]; if (d) ok(d); else bad(new Error("no data")); }
      });
      var d = window.CHN && window.CHN[c]; var sc = root.querySelector(".a1-sc"); if (sc && d) sc.textContent = d.strokes.length + " nét" + (TW4.test(c) ? " (chuẩn Đài Loan: " + (d.strokes.length + 1) + " nét)" : "");
      WR.writer.animateCharacter();
    }).catch(function () { el.innerHTML = '<p class="hc-note">Không tải được dữ liệu nét chữ.</p>'; });
  }
  function quiz() {
    if (!WR.writer) return; WR.mist = 0;
    var st = root.querySelector(".a1-wst"); st.textContent = "Viết từng nét lên khung, theo đúng thứ tự.";
    WR.writer.quiz({
      showHintAfterMisses: 3, highlightOnComplete: true,
      onMistake: function () { WR.mist++; st.textContent = "Chưa đúng nét, thử lại (" + WR.mist + " lần sai)."; },
      onCorrectStroke: function (d) { st.textContent = "Đúng nét " + (d.strokeNum + 1) + "/" + (d.strokeNum + 1 + d.strokesRemaining) + "."; },
      onComplete: function (d) {
        var m = d.totalMistakes; st.innerHTML = m === 0 ? "🎉 Tuyệt! Viết đúng hết, không sai nét nào." : "✓ Hoàn thành, sai " + m + " lần. Viết lại để nhớ hơn nhé.";
        var rec = LS("xingg-a1-write", {}); rec[WR.c] = Math.max(rec[WR.c] || 0, m === 0 ? 2 : 1); LSset("xingg-a1-write", rec);
        var b = root.querySelector('[data-ch="' + WR.c + '"]'); if (b) b.classList.add("done");
        var n = Object.keys(rec).length; if (n % 20 === 0) { try { if (window.XACC) XACC.done("a1-viet-" + n); } catch (e) {} }
      }
    });
  }

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-t]"))) { S.tab = b.getAttribute("data-t"); save(); render(); return; }
    if ((b = t.closest("[data-grp]"))) { S.grp = +b.getAttribute("data-grp"); save(); renderTable(); return; }
    if ((b = t.closest("[data-syl]"))) { showSyl(b.getAttribute("data-syl"), b); var d = D.syl[b.getAttribute("data-syl")]; var first = [1, 2, 3, 4].map(function (k) { return d[k]; }).filter(Boolean)[0]; if (first) say(first[4] ? first[1] : first[0]); return; }
    if ((b = t.closest("[data-all]"))) { var dd = D.syl[b.getAttribute("data-all")]; sayList([1, 2, 3, 4].map(function (k) { return dd[k] && (dd[k][4] ? dd[k][1] : dd[k][0]); }).filter(Boolean)); return; }
    if (t.closest("[data-close]")) { var box = root.querySelector(".a1-det"); if (box) box.hidden = true; return; }
    if ((b = t.closest("[data-say]"))) { say(b.getAttribute("data-say")); return; }
    if ((b = t.closest("[data-tm]"))) { TQ.mode = b.getAttribute("data-tm"); renderTone(); return; }
    if (t.closest("[data-tsay]")) { if (TQ.mode === "one") say(TQ.cur.c); else say(TQ.cur.w[0]); return; }
    if ((b = t.closest("[data-ta]"))) { answerTone(b.getAttribute("data-ta"), b); return; }
    if (t.closest("[data-tnext]")) { nextTone(); return; }
    if ((b = t.closest("[data-pi]"))) { PQ.pi = +b.getAttribute("data-pi"); root.querySelectorAll("[data-pi]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); nextPair(); return; }
    if ((b = t.closest("[data-psay]"))) { say(b.getAttribute("data-psay")); return; }
    if ((b = t.closest("[data-pa]"))) { answerPair(b.getAttribute("data-pa"), b); return; }
    if (t.closest("[data-pnext]")) { nextPair(); return; }
    if ((b = t.closest("[data-lv]"))) { S.lv = +b.getAttribute("data-lv"); S.wi = 0; WR.c = null; save(); render(); return; }
    if (t.closest("[data-wnext]")) { S.wi = (S.wi + 1) % wordsLv().length; save(); renderRead(); return; }
    if (t.closest("[data-wprev]")) { var n = wordsLv().length; S.wi = (S.wi - 1 + n) % n; save(); renderRead(); return; }
    if (t.closest("[data-rec]")) { if (REC) stopRec(); else startRec(); return; }
    if ((b = t.closest("[data-ch]"))) { WR.c = b.getAttribute("data-ch"); renderWrite(); return; }
    if (t.closest("[data-wa]")) { if (WR.writer) { WR.writer.cancelQuiz && WR.writer.cancelQuiz(); WR.writer.showCharacter(); WR.writer.animateCharacter(); } return; }
    if (t.closest("[data-wq]")) { quiz(); return; }
    if (t.closest("[data-wh]")) { if (WR.writer) { WR.writer.cancelQuiz && WR.writer.cancelQuiz(); WR.writer.loopCharacterAnimation(); } return; }
  });
  addEventListener("hashchange", function () { stopRec(); });

  root.innerHTML = '<p class="vl-load">Đang tải dữ liệu…</p>';
  function boot() { load("a1-data.js").then(function () { D = window.A1DATA; render(); }).catch(function () { root.innerHTML = '<p class="vl-load">Không tải được dữ liệu.</p>'; }); }
  /* chỉ tải dữ liệu khi người học mở phần này */
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }); io.observe(SEC); } else boot();
})();
