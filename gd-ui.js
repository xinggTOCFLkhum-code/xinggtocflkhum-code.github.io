/* Thanh công cụ mới, chú âm (注音), giãn chữ, cỡ chữ và tự thu gọn trang cho vừa khung */
(function () {
  "use strict";
  var B = document.body, st = document.getElementById("stage"), main = document.getElementById("main"), bot = document.querySelector("#bot .tools");
  if (!st || !main || !bot) return;
  var mem = {};
  function get(k, d) { try { var v = localStorage.getItem("xg-" + k); return v == null ? d : v; } catch (e) { return k in mem ? mem[k] : d; } }
  function set(k, v) { mem[k] = v; try { localStorage.setItem("xg-" + k, v); } catch (e) {} }

  /* ---------- pinyin sang chú âm ---------- */
  var EX = {"huángù": "huán gù", "guānguāng": "guān guāng", "xūnǐ": "xū nǐ", "yǎnguāng": "yǎn guāng", "hánguó": "hán guó", "yīnguǒ": "yīn guǒ", "zhúnián": "zhú nián", "fǎnguān": "fǎn guān", "guānguāngyè": "guān guāng yè", "quánguó": "quán guó", "jǐnguǎn": "jǐn guǎn", "xīnguān": "xīn guān", "xīnguānfèiyán": "xīn guān fèi yán", "guānguāngkè": "guān guāng kè", "biàngù": "biàn gù", "quánguóxìng": "quán guó xìng", "cóngwèijiànguò": "cóng wèi jiàn guò", "qùnián": "qù nián", "jiāngù": "jiān gù", "cānguān": "cān guān", "zhēnguì": "zhēn guì", "mízúzhēnguì": "mí zú zhēn guì", "gǎnguān": "gǎn guān", "jiānguǒ": "jiān guǒ", "dǎngùchún": "dǎn gù chún", "fùnǚ": "fù nǚ", "nániē": "ná niē", "shùnián": "shù nián", "mǔniú": "mǔ niú", "yìniàn": "yì niàn", "sìnüè": "sì nüè", "piànguò": "piàn guò", "hēniúnǎi": "hē niú nǎi", "dǐní": "dǐ ní", "shíyúnián": "shí yú nián", "shùshínián": "shù shí nián", "xìnì": "xì nì", "xǐnù": "xǐ nù", "sīniàn": "sī niàn", "yǒushēngzhīnián": "yǒu shēng zhī nián", "zhíniàn": "zhí niàn", "yànménguān": "yàn mén guān", "wénguān": "wén guān", "yīnguǒguānxì": "yīn guǒ guān xì", "tānguān": "tān guān", "huìyuánguó": "huì yuán guó", "nánguān": "nán guān", "kuānguǎng": "kuān guǎng", "lìnián": "lì nián", "nániēfēncùn": "ná niē fēn cùn", "zhǎnlǎnguǎn": "zhǎn lǎn guǎn", "dàniánchūwǔ": "dà nián chū wǔ", "dàniánchūyī": "dà nián chū yī", "nánguài": "nán guài", "dànián": "dà nián", "kuànián": "kuà nián", "nánguò": "nán guò", "zhùnǐmen": "zhù nǐ men", "hǎojǐnián": "hǎo jǐ nián", "jiànguòmiàn": "jiàn guò miàn", "zǎochūwǎnguī": "zǎo chū wǎn guī", "jiànguó": "jiàn guó", "kànguò": "kàn guò", "yǎoqiánguī": "yǎo qián guī", "wúkéguāniú": "wú ké guā niú", "zhēnguài": "zhēn guài", "éryùnǚ": "ér yù nǚ", "zǐnǚ": "zǐ nǚ", "běnguó": "běn guó", "jìnjǐnián": "jìn jǐ nián", "shíjǐnián": "shí jǐ nián", "jīnù": "jī nù", "jǐshínián": "jǐ shí nián", "chénguāngmíng": "chén guāng míng", "chēnuòbǐ": "chē nuò bǐ", "yìnányìnǚ": "yì nán yì nǚ", "jìniànpǐn": "jì niàn pǐn", "mínguó": "mín guó", "cānguānzhě": "cān guān zhě", "cháyánguānsè": "chá yán guān sè", "sìniányídù": "sì nián yí dù", "bǐjīní": "bǐ jī ní", "lǐniàn": "lǐ niàn", "jìniàn": "jì niàn"};
  var TM = {}, i;
  ["āēīōūǖ", "áéíóúǘńḿ", "ǎěǐǒǔǚň", "àèìòùǜǹ"].forEach(function (s, t) { s.split("").forEach(function (c, j) { TM[c] = ["aeiouünm"[j], t + 1]; }); });
  var INI = { b: "ㄅ", p: "ㄆ", m: "ㄇ", f: "ㄈ", d: "ㄉ", t: "ㄊ", n: "ㄋ", l: "ㄌ", g: "ㄍ", k: "ㄎ", h: "ㄏ", j: "ㄐ", q: "ㄑ", x: "ㄒ", zh: "ㄓ", ch: "ㄔ", sh: "ㄕ", r: "ㄖ", z: "ㄗ", c: "ㄘ", s: "ㄙ" };
  var FIN = { a: "ㄚ", o: "ㄛ", e: "ㄜ", ai: "ㄞ", ei: "ㄟ", ao: "ㄠ", ou: "ㄡ", an: "ㄢ", en: "ㄣ", ang: "ㄤ", eng: "ㄥ", ong: "ㄨㄥ", er: "ㄦ", i: "ㄧ", ia: "ㄧㄚ", ie: "ㄧㄝ", iao: "ㄧㄠ", iu: "ㄧㄡ", ian: "ㄧㄢ", in: "ㄧㄣ", iang: "ㄧㄤ", ing: "ㄧㄥ", iong: "ㄩㄥ", u: "ㄨ", ua: "ㄨㄚ", uo: "ㄨㄛ", uai: "ㄨㄞ", ui: "ㄨㄟ", uan: "ㄨㄢ", un: "ㄨㄣ", uang: "ㄨㄤ", "ü": "ㄩ", "üe": "ㄩㄝ", "üan": "ㄩㄢ", "ün": "ㄩㄣ" };
  var Y = { yi: "ㄧ", ya: "ㄧㄚ", ye: "ㄧㄝ", yao: "ㄧㄠ", you: "ㄧㄡ", yan: "ㄧㄢ", yin: "ㄧㄣ", yang: "ㄧㄤ", ying: "ㄧㄥ", yong: "ㄩㄥ", yo: "ㄧㄛ", yai: "ㄧㄞ", yu: "ㄩ", yue: "ㄩㄝ", yuan: "ㄩㄢ", yun: "ㄩㄣ", wu: "ㄨ", wa: "ㄨㄚ", wo: "ㄨㄛ", wai: "ㄨㄞ", wei: "ㄨㄟ", wan: "ㄨㄢ", wen: "ㄨㄣ", wang: "ㄨㄤ", weng: "ㄨㄥ", n: "ㄣ", ng: "ㄣ", m: "ㄇ" };
  var SY = {};
  for (i in Y) SY[i] = Y[i];
  "a o e ai ei ao ou an en ang eng er".split(" ").forEach(function (f) { SY[f] = FIN[f]; });
  Object.keys(INI).forEach(function (c) {
    Object.keys(FIN).forEach(function (f) {
      if (f === "er") return;
      var jq = /^[jqx]$/.test(c), retro = /^(zh|ch|sh|r|z|c|s)$/.test(c);
      if (jq && !/^[iuü]/.test(f)) return;
      if (/^[gkh]$/.test(c) && /^[iü]/.test(f)) return;
      if (retro && /^(i.+|ü.*)$/.test(f)) return;
      if (/^[bpmf]$/.test(c) && /^(u.+|ong|iong|ü.*)$/.test(f)) return;
      if (/^[dtnl]$/.test(c) && /^(iong|ua|uai|ui|uang)$/.test(f) && !(f === "ui" && /[dt]/.test(c))) return;
      if (/^[dt]$/.test(c) && /^ü/.test(f)) return;
      SY[c + f] = INI[c] + (retro && f === "i" ? "" : jq && f[0] === "u" ? { u: "ㄩ", uan: "ㄩㄢ", un: "ㄩㄣ", ue: "ㄩㄝ" }[f] || FIN[f] : FIN[f]);
    });
    if (/^[jqx]$/.test(c)) SY[c + "ue"] = INI[c] + "ㄩㄝ";
  });
  SY.nue = "ㄋㄩㄝ"; SY.lue = "ㄌㄩㄝ";
  function bare(s) { var b = "", t = 5, n = 0; s.split("").forEach(function (c) { if (TM[c]) { b += TM[c][0]; t = TM[c][1]; n++; } else b += c; }); return [b, t, n]; }
  function split(w) {
    if (EX[w]) return EX[w].split(" ");
    var best = null;
    (function rec(p, a) {
      if (best && a.length >= best.length) return;
      if (p === w.length) { best = a; return; }
      for (var n = Math.min(6, w.length - p); n > 0; n--) {
        var s = w.substr(p, n), b = bare(s);
        if (b[2] > 1 || !(b[0] in SY) || (p && /^[aoe]/.test(b[0]))) continue;
        rec(p + n, a.concat(s));
      }
    })(0, []);
    return best;
  }
  function one(s) { var b = bare(s), z = SY[b[0]]; return b[1] === 5 ? "˙" + z : z + ["", "", "ˊ", "ˇ", "ˋ"][b[1]]; }
  function zhuyin(t) {
    return t.normalize("NFC").replace(/[A-Za-zÀ-ɏḿ]+/g, function (w) {
      var l = w.toLowerCase(), er = "", s = split(l);
      if (!s && /r$/.test(l)) { s = split(l.slice(0, -1)); er = " ㄦ"; }
      if (!s || (!/[^a-z]/.test(l) && s.length > 2)) return w;
      return s.map(one).join(" ") + er;
    }).replace(/(\S)'(?=\S)/g, "$1 ");
  }
  window.xgZhuyin = zhuyin;
  /* .py / .vi không kèm chữ Hán bên cạnh thì chính là đề bài hoặc đáp án: không cho ẩn */
  function mark(root) {
    [].forEach.call(root.querySelectorAll(".slide .py:not(.zy),.slide .vi"), function (e) {
      if (e.parentNode.closest(".py,.vi")) return;
      var p = e.parentNode, has = false, n = 0;
      while (p && !p.classList.contains("slide") && n++ < 2) { if (p.querySelector(".zh,ruby")) { has = true; break; } if (p.tagName === "BUTTON" || p.classList.contains("card") || p.classList.contains("ff")) break; p = p.parentNode; }
      if (e.classList.contains("keep") === has) e.classList.toggle("keep", !has);
    });
  }
  function addZy(root) {
    mark(root);
    if (!B.classList.contains("zyon")) return;
    [].forEach.call(root.querySelectorAll(".py:not(.zy):not(.only)"), function (p) {
      if (p.parentNode.closest(".py")) return;
      var src = p.textContent, z = p.previousElementSibling;
      if (!z || !z.classList.contains("zy")) {
        z = document.createElement(p.tagName); z.className = p.className + " zy"; z.style.cssText = p.style.cssText; p.before(z);
      }
      if (z._s !== src) { z._s = src; z.textContent = zhuyin(src); }
    });
    var use = B.classList.contains("nopy");
    [].forEach.call(root.querySelectorAll("rt"), function (r) {
      if (r._p == null) r._p = r.textContent;
      var v = use ? zhuyin(r._p) : r._p;
      if (r.textContent !== v) r.textContent = v;
    });
  }

  /* ảnh từ vựng bị thiếu: thay bằng thẻ tròn có chữ Hán */
  var WI = {}, PAL = [["#ffe3ea", "#c2355f"], ["#dff0ff", "#1f68b0"], ["#e6f4d8", "#3d8130"], ["#ffe9d2", "#c0691c"], ["#eee4fd", "#6a43a8"], ["#fff3c9", "#b8432f"]];
  function data() { var o = null; Object.keys(window).some(function (k) { try { var v = window[k]; if (v && v.words && v.secs) { o = v; return true; } } catch (e) {} }); return o; }
  ((data() || {}).words || []).forEach(function (w, j) { if (w.img) WI[w.img] = [w.zh, PAL[j % 6]]; });
  function broken(m) {
    var k = (/img\/(.+)\.webp/.exec(decodeURI(m.getAttribute("src") || "")) || [])[1], w = WI[k];
    if (!w || m._f) return; m._f = 1;
    var n = w[0].length, f = n < 2 ? 200 : n < 3 ? 150 : n < 4 ? 108 : n < 5 ? 82 : n < 7 ? 60 : 44;
    m.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><circle cx="200" cy="200" r="194" fill="' + w[1][0] + '"/><text x="200" y="200" dy=".36em" text-anchor="middle" font-family="DFKai-SB,BiauKai,KaiTi,Kaiti TC,serif" font-size="' + f + '" fill="' + w[1][1] + '">' + w[0] + "</text></svg>");
  }
  st.addEventListener("error", function (e) { if (e.target.tagName === "IMG") broken(e.target); }, true);
  [].forEach.call(st.querySelectorAll("img"), function (m) { if (m.complete && !m.naturalWidth) broken(m); });

  /* ---------- thu gọn trang cho vừa khung giữa hai thanh ---------- */
  var W = 1528, H = 730, S0 = 0.935;
  function fit() {
    var s = main.firstElementChild;
    if (!s || !s.classList.contains("slide")) return;
    if (s.classList.contains("cover")) {
      var h = s.querySelector("h1"), n = h ? h.textContent.length : 0;
      if (h) {
        h.style.fontSize = (n <= 6 ? 124 : n <= 9 ? 100 : n <= 14 ? 82 : n <= 20 ? 70 : 60) + "px";
        s.classList.toggle("l2", n > 9 && n <= 16); s.classList.toggle("l3", n > 16);
      }
    }
    [].forEach.call(s.querySelectorAll(".grid"), function (g) {
      var a = g.style.gridAutoRows; if (/^\d+px$/.test(a)) g.style.gridAutoRows = "minmax(" + a + ",max-content)";
    });
    s.classList.remove("nz");
    var k = measure(s);
    if (k < 0.82 && B.dataset.fs === "2") { s.classList.add("nz"); measure(s); }
  }
  /* thẻ lật: thu hình rồi thu chữ cho vừa mặt thẻ */
  function face1(f) {
    var kids = [].slice.call(f.children), pic = f.querySelector(".vis"), txt = kids.filter(function (c) { return c !== pic; }), H1 = f.clientHeight - 20;
    if (pic && pic._h == null) pic._h = pic.style.height;
    if (pic) pic.style.height = pic._h;
    txt.forEach(function (c) { c.style.zoom = ""; });
    function over() { return kids.reduce(function (a, c) { return a + c.getBoundingClientRect().height; }, 0) / R1 + (parseFloat(getComputedStyle(f).rowGap) || 0) * (kids.length - 1) - H1; }
    var R1 = f.getBoundingClientRect().height / f.offsetHeight || 1, o = over();
    if (o > 0 && pic) { pic.style.height = Math.max(74, pic.offsetHeight - o) + "px"; o = over(); }
    for (var z = 0.95; o > 0 && z > 0.4; z -= 0.06) { txt.forEach(function (c) { c.style.zoom = z; }); o = over(); }
  }
  function measure(s) {
    [].forEach.call(s.querySelectorAll(".ff"), face1);
    var t = 1e9, b = -1e9, l = 1e9, r = -1e9;
    [].forEach.call(s.children, function (c) {
      if (!(c instanceof HTMLElement) || c.offsetParent !== s || !c.offsetHeight) return;
      var cs = getComputedStyle(c); if (cs.position === "absolute" || cs.position === "fixed") return;
      var ch = c.offsetHeight; if (cs.overflowY === "visible" && c.scrollHeight > ch + 4) ch = c.scrollHeight;
      t = Math.min(t, c.offsetTop); b = Math.max(b, c.offsetTop + ch);
      l = Math.min(l, c.offsetLeft); r = Math.max(r, c.offsetLeft + c.offsetWidth);
    });
    if (b < t) return 1;
    var h2 = b - t, w2 = r - l, k = Math.min(1, (H - 14) / h2, W / w2), dy = 0;
    if (k < 1) dy = (H / 2 - (t + b) / 2) * S0 * k;
    else if (t < 7) dy = (7 - t) * S0;
    else if (b > H - 7) dy = (H - 7 - b) * S0;
    s.style.scale = k < 1 ? (S0 * k).toFixed(4) : "";
    s.style.translate = Math.abs(dy) > 1 ? "0 " + dy.toFixed(1) + "px" : "";
    return k;
  }
  var q = 0;
  function later() { if (!q) q = requestAnimationFrame(function () { q = 0; addZy(st); fit(); }); }
  new MutationObserver(later).observe(main, { childList: true, subtree: true, characterData: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  main.addEventListener("load", later, true);

  /* ---------- thanh công cụ ---------- */
  var SV = {
    toc: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    pen: '<path d="M4 20l1.2-4.6L16.6 4a2 2 0 0 1 2.9 0l.5.5a2 2 0 0 1 0 2.9L8.6 18.8z"/>',
    snd: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18.3 6.5a8.5 8.5 0 0 1 0 11"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
  };
  function face(b, svg, txt, cls, tip) {
    b.innerHTML = (svg ? '<svg viewBox="0 0 24 24">' + SV[svg] + "</svg>" : "") + (txt ? "<span>" + txt + "</span>" : "");
    b.className = "btn nopyin " + (cls || ""); if (tip) { b.title = tip; b.setAttribute("aria-label", tip); }
    return b;
  }
  var bs = [].slice.call(bot.children), toc = bs[0], py = bs[1], vi = bs[2], pen = bs[3], snd = bs[4], prev = bs[5], next = bs[7], full = bs[8];
  function mk() { var b = document.createElement("button"); b.type = "button"; return b; }
  var zy = mk(), gs = mk(), fs = mk();
  face(toc, "toc", "Mục lục"); face(py, "", "Pinyin", "tg", "Bật, tắt pinyin"); face(zy, "", "注音", "tg zt", "Bật, tắt chú âm"); face(vi, "", "Nghĩa", "tg", "Bật, tắt nghĩa tiếng Việt");
  face(pen, "pen", "Bảng viết"); face(snd, "snd", "Giọng", "", "Tốc độ đọc và âm lượng");
  face(prev, "prev", "", "ico", "Trang trước"); face(next, "next", "", "ico nx", "Trang sau"); face(full, "full", "", "ico", "Toàn màn hình");
  py.after(zy); vi.after(gs); gs.after(fs);
  function tg(b, on) { b.classList.toggle("off2", !on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
  function sync() {
    tg(py, !B.classList.contains("nopy")); tg(vi, !B.classList.contains("novi")); tg(zy, B.classList.contains("zyon"));
    set("py", B.classList.contains("nopy") ? 0 : 1); set("vi", B.classList.contains("novi") ? 0 : 1); set("zy", B.classList.contains("zyon") ? 1 : 0);
    addZy(st); later();
  }
  py.addEventListener("click", sync); vi.addEventListener("click", sync);
  zy.onclick = function () { B.classList.toggle("zyon"); sync(); };
  B.classList.toggle("nopy", get("py", "1") === "0"); B.classList.toggle("novi", get("vi", "1") === "0"); B.classList.toggle("zyon", get("zy", "0") === "1");
  function cyc(b, key, name, labs) {
    var k = +get(key, "x"); if (!(k >= 0 && k < 3)) k = 1;
    function lab() { B.dataset[key] = k; face(b, "", name + ": " + labs[k], "", "Bấm để đổi"); set(key, k); later(); }
    b.onclick = function () { k = (k + 1) % 3; lab(); }; lab();
  }
  cyc(gs, "gs", "Giãn chữ", ["hẹp", "vừa", "rộng"]);
  cyc(fs, "fs", "Cỡ chữ", ["nhỏ", "vừa", "to"]);
  sync();
  /* nút tốc độ đọc: chuyển vào bảng "Giọng" */
  function moveRate() {
    var pop = document.querySelector(".volpop"), r = [].filter.call(bot.children, function (b) { return /^Đọc:/.test(b.textContent); })[0];
    if (pop && r) { r.classList.add("nopyin"); pop.insertBefore(r, pop.firstChild); }
  }
  if (document.readyState === "complete") moveRate(); else addEventListener("load", moveRate);
  later();
})();
