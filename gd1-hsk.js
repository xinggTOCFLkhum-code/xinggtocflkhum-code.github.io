/* 當代中文 1: giọng đọc máy (ưu tiên giọng Đài Loan), hoạt hình thứ tự nét, trang ngữ pháp, trang đọc theo */
(function () {
  "use strict";
  /* ---------- giọng đọc tiếng Trung (Đài Loan) ---------- */
  var SS = window.speechSynthesis,
    voice = null,
    VOLF = function () {
      return 1;
    },
    RATE = +localStorage.getItem("dd1-rate") || 0.8,
    endT = 0,
    token = 0;
  window.TTS = window.TTS || {};
  var nextId = 900000,
    byText = {};
  window.ttsReg = function (s) {
    s = String(s).trim();
    if (byText[s]) return byText[s];
    nextId += 100;
    window.TTS[nextId] = s;
    byText[s] = nextId;
    return nextId;
  };
  function pickVoice() {
    if (!SS) return;
    var vs = SS.getVoices(),
      best = null,
      score = -1;
    vs.forEach(function (v) {
      var l = (v.lang || "").toLowerCase().replace("_", "-"),
        n = v.name || "",
        s = -1;
      if (l === "zh-tw" || l === "cmn-tw" || l === "cmn-hant-tw" || l === "zh-hant-tw") s = 10;
      else if (/^zh|^cmn/.test(l) && !/hk|yue/.test(l)) s = 4;
      else if (/^zh/.test(l)) s = 1;
      if (s < 0) return;
      if (/HsiaoChen|HsiaoYu|YunJhe|Natural|Online/i.test(n)) s += 5;
      if (/Google/.test(n)) s += 3;
      if (/Meijia|Mei-Jia|Hanhan|Yating|Zhiwei/i.test(n)) s += 2;
      if (s > score) {
        score = s;
        best = v;
      }
    });
    voice = best;
  }
  if (SS) {
    pickVoice();
    SS.onvoiceschanged = pickVoice;
  }
  function clean(t) {
    return String(t)
      .replace(/_+|＿+|（\s*）|\(\s*\)/g, "，")
      .replace(/[A-Za-z]+\s*[：:]/g, "")
      .replace(/<[^>]+>/g, "");
  }
  window.hskHush = function () {
    token++;
    clearTimeout(endT);
    if (SS && (SS.speaking || SS.pending)) SS.cancel();
  };
  window.hskSpeak = function (text, done, rate) {
    window.hskHush();
    var my = token,
      t = clean(text),
      fin = function () {
        if (my !== token) return;
        token++;
        clearTimeout(endT);
        if (done) done();
      };
    if (!SS) {
      endT = setTimeout(fin, 600 + t.length * 350);
      return;
    }
    if (!voice) pickVoice();
    var u = new SpeechSynthesisUtterance(t);
    u.lang = "zh-TW";
    if (voice) u.voice = voice;
    u.rate = rate || RATE;
    u.volume = Math.max(0, Math.min(1, VOLF()));
    u.onend = fin;
    u.onerror = fin;
    SS.speak(u);
    /* phòng khi trình duyệt không báo kết thúc */
    endT = setTimeout(fin, 2500 + (t.length * 600) / u.rate);
  };

  /* ---------- thứ tự nét (Hanzi Writer, dữ liệu đặt sẵn) ---------- */
  var ST = function () {
    return window.STROKES || {};
  };
  function chars(w) {
    return String(w)
      .split("")
      .filter(function (c, i, a) {
        return /[\u4e00-\u9fff]/.test(c) && a.indexOf(c) === i;
      });
  }
  var GRID =
    '<svg class="mizi" viewBox="0 0 100 100"><rect x="1" y="1" width="98" height="98" fill="#fff" stroke="#e7a7a0" stroke-width="2"/><g stroke="#f1cbc6" stroke-width="1" stroke-dasharray="3 3"><path d="M0 0L100 100M100 0L0 100M50 0V100M0 50H100"/></g></svg>';
  window.hskStroke = {
    has: function (w) {
      var c = chars(w);
      return (
        !!window.HanziWriter &&
        c.length > 0 &&
        c.every(function (x) {
          return ST()[x];
        })
      );
    },
    box: function (w) {
      var cs = chars(w),
        size = cs.length > 3 ? 230 : cs.length > 2 ? 280 : 330;
      var wrap = document.createElement("div");
      wrap.className = "strokebox";
      var row = document.createElement("div");
      row.className = "row";
      row.style.gap = "26px";
      var writers = [];
      cs.forEach(function (c) {
        var cell = document.createElement("div");
        cell.className = "scell";
        cell.style.width = cell.style.height = size + "px";
        cell.innerHTML = GRID;
        var tgt = document.createElement("div");
        tgt.className = "stgt";
        cell.appendChild(tgt);
        var cnt = document.createElement("div");
        cnt.className = "scount";
        cnt.textContent = (ST()[c].strokes || []).length + " nét";
        cell.appendChild(cnt);
        row.appendChild(cell);
        writers.push(
          window.HanziWriter.create(tgt, c, {
            width: size,
            height: size,
            padding: 12,
            strokeColor: "#3b2f45",
            radicalColor: "#e0523f",
            outlineColor: "#e9dfe6",
            highlightColor: "#5aa9e6",
            drawingColor: "#e0523f",
            drawingWidth: 26,
            strokeAnimationSpeed: 1,
            delayBetweenStrokes: 260,
            showCharacter: false,
            charDataLoader: function (ch, onLoad) {
              onLoad(ST()[ch]);
            },
          }),
        );
      });
      function playAll() {
        var k = 0;
        writers.forEach(function (x) {
          x.cancelQuiz && x.cancelQuiz();
          x.hideCharacter();
        });
        (function nx() {
          if (k >= writers.length) return;
          writers[k++].animateCharacter({ onComplete: nx });
        })();
      }
      var bar = document.createElement("div");
      bar.className = "row";
      function b(lab, fn, cls) {
        var x = document.createElement("button");
        x.className = "btn " + (cls || "");
        x.innerHTML = "<span>" + lab + "</span>";
        x.onclick = function (e) {
          e.stopPropagation();
          fn();
        };
        bar.appendChild(x);
      }
      b("Xem lại", playAll, "pri");
      b("Từng nét", function () {
        var x = writers[0];
        writers.forEach(function (y) {
          y.hideCharacter();
        });
        var i = 0,
          n = (ST()[cs[0]].strokes || []).length;
        x.hideCharacter();
        (function nx() {
          if (i < n) x.animateStroke(i++, { onComplete: function () { setTimeout(nx, 500); } });
        })();
      });
      b("Tự viết thử", function () {
        writers.forEach(function (x) {
          x.hideCharacter();
          x.quiz({ showHintAfterMisses: 2 });
        });
      });
      var t = document.createElement("div");
      t.className = "zh";
      t.style.fontSize = "54px";
      t.textContent = w;
      wrap.appendChild(t);
      wrap.appendChild(row);
      wrap.appendChild(bar);
      setTimeout(playAll, 300);
      return wrap;
    },
  };

  /* ---------- trang bổ sung ---------- */
  var prev = window.PLUS;
  window.PLUS = function (Y) {
    prev(Y);
    VOLF = Y.vol;
    var el = Y.el,
      add = Y.add,
      btn = Y.btn,
      tri = Y.tri,
      R = Y.R;
    /* ưu tiên âm thanh gốc của sách (window.AUDIO), không có mới dùng giọng máy */
    function sayTxt(zh, done) {
      var k = String(zh).replace(/[^\u4e00-\u9fff]/g, ""),
        c = (window.AUDIO || {})[k];
      if (c) Y.play(c[0], c[1], c[2], done);
      else Y.play("tts", window.ttsReg(zh), 0, done);
    }
    /* ngữ pháp: công thức + giải thích + ví dụ hiện lần lượt */
    R.grammar = function (root, d) {
      root.classList.add("gram");
      var top = el("div", "gcard card");
      top.innerHTML =
        '<div class="gtitle"><span class="gno">' +
        (d.no || "") +
        '</span><span class="zh">' +
        d.title.zh +
        '</span><span class="gvi">' +
        d.title.vi +
        "</span></div>" +
        (d.rule ? '<div class="grule">' + d.rule + "</div>" : "") +
        (d.note ? '<div class="gnote">' + d.note + "</div>" : "");
      add(root, top);
      var list = el("div", "gex");
      var items = [];
      d.exs.forEach(function (x) {
        var b = el("button", "gx card off", tri(x));
        b.onclick = function () {
          sayTxt(x.zh);
        };
        list.appendChild(b);
        items.push(b);
      });
      add(root, list);
      var n = 0;
      function step() {
        if (n >= items.length) return false;
        var b = items[n++];
        b.classList.remove("off");
        b.classList.add("pop");
        sayTxt(d.exs[n - 1].zh);
        return true;
      }
      return { next: step, leave: Y.stopAudio };
    };
    /* đọc theo / vè luyện âm */
    R.twister = function (root, d) {
      root.classList.add("twist");
      var box = el("div", "tw card");
      var ls = [];
      d.lines.forEach(function (x, i) {
        var b = el("button", "twl", tri(x));
        b.onclick = function () {
          hi(i);
          sayTxt(x.zh);
        };
        box.appendChild(b);
        ls.push(b);
      });
      function hi(i) {
        ls.forEach(function (b, j) {
          b.classList.toggle("on", j === i);
        });
      }
      var k = -1,
        T;
      function all(rate) {
        Y.stopAudio();
        k = -1;
        (function nx() {
          if (++k >= d.lines.length) {
            hi(-1);
            return;
          }
          hi(k);
          window.hskSpeak(d.lines[k].zh, function () {
            T = setTimeout(nx, 400);
          }, rate);
        })();
      }
      var r = el("div", "row");
      add(
        r,
        btn("Nghe cả bài", "play", function () {
          all();
        }, "pri"),
        btn("Đọc chậm", "talk", function () {
          all(0.55);
        }),
        btn("Đọc nhanh", "star", function () {
          all(1.15);
        }),
      );
      if (d.vi) box.insertAdjacentHTML("beforeend", '<div class="twvi">' + d.vi + "</div>");
      add(root, box, r);
      return {
        next: function () {
          if (k >= d.lines.length - 1) return false;
          k++;
          hi(k);
          sayTxt(d.lines[k].zh);
          return true;
        },
        leave: function () {
          clearTimeout(T);
          Y.stopAudio();
        },
      };
    };
    /* thanh chọn tốc độ đọc */
    Y.R.__rate = function () {};
  };

  /* nút tốc độ đọc ở thanh công cụ */
  addEventListener("load", function () {
    var tools = document.querySelector("#bot .tools");
    if (!tools) return;
    var R3 = [
        [0.6, "Chậm"],
        [0.8, "Vừa"],
        [1, "Nhanh"],
      ],
      k = R3.findIndex(function (x) {
        return x[0] === RATE;
      });
    if (k < 0) k = 1;
    var b = document.createElement("button");
    b.className = "btn";
    b.title = "Tốc độ giọng đọc";
    function lab() {
      b.innerHTML = "<span>Đọc: " + R3[k][1] + "</span>";
    }
    lab();
    b.onclick = function () {
      k = (k + 1) % 3;
      RATE = R3[k][0];
      localStorage.setItem("dd1-rate", RATE);
      lab();
      window.hskSpeak("你好嗎？");
    };
    tools.insertBefore(b, tools.children[4] || null);
  });
})();
