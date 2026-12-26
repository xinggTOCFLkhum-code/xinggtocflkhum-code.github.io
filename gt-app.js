(function () {
  "use strict";
  var L = window.LESSON,
    $ = function (s, e) {
      return (e || document).querySelector(s);
    };
  var IMG = "../shared/img/";
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function add(p) {
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) p.appendChild(arguments[i]);
    }
    return p;
  }
  function btn(label, icon, fn, cls) {
    var b = el(
      "button",
      "btn " + (cls || ""),
      (icon ? '<img src="' + XGI(icon) + '" alt="">' : "") +
        (label ? "<span>" + label + "</span>" : ""),
    );
    b.onclick = function (e) {
      e.stopPropagation();
      fn(b);
    };
    return b;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0,
        t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function tri(d, cls) {
    return (
      (d.zh ? '<div class="zh ' + (cls || "") + '">' + d.zh + "</div>" : "") +
      (d.py ? '<div class="py">' + d.py + "</div>" : "") +
      (d.vi ? '<div class="vi">' + d.vi + "</div>" : "")
    );
  }

  /* ---------- hình vẽ bằng mã ---------- */
  function clockSVG(h, m) {
    var s =
      '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="94" fill="#fff" stroke="var(--coral)" stroke-width="10"/>';
    for (var i = 1; i <= 12; i++) {
      var a = (i * Math.PI) / 6;
      s +=
        '<text x="' +
        (100 + 70 * Math.sin(a)) +
        '" y="' +
        (107 - 70 * Math.cos(a)) +
        '" text-anchor="middle" font-size="19" font-weight="800" fill="#4a3b56">' +
        i +
        "</text>";
    }
    var ha = ((h % 12) + m / 60) * 30,
      ma = m * 6;
    s +=
      '<path d="M100 100V58" stroke="#4a3b56" stroke-width="9" stroke-linecap="round" transform="rotate(' +
      ha +
      ' 100 100)"/><path d="M100 100V34" stroke="#5aa9e6" stroke-width="6" stroke-linecap="round" transform="rotate(' +
      ma +
      ' 100 100)"/><circle cx="100" cy="100" r="8" fill="#ffc94d"/></svg>';
    return s;
  }
  function calSVG(top, big) {
    return (
      '<svg viewBox="0 0 200 200"><rect x="14" y="24" width="172" height="162" rx="22" fill="#fff" stroke="#e8d6c0" stroke-width="5"/><path d="M14 74V46q0-22 22-22h128q22 0 22 22v28z" fill="var(--coral)"/><text x="100" y="62" text-anchor="middle" font-size="28" fill="#fff" font-family="Kai,serif">' +
      top +
      '</text><text x="100" y="154" text-anchor="middle" font-size="' +
      (big.length > 2 ? 44 : 76) +
      '" font-weight="900" fill="#4a3b56" font-family="Kid,Kai">' +
      big +
      '</text><g stroke="#8a7a96" stroke-width="9" stroke-linecap="round"><path d="M58 14v26M142 14v26"/></g></svg>'
    );
  }
  function dots(n) {
    var s =
      '<svg viewBox="0 0 200 110"><rect x="4" y="4" width="192" height="102" rx="18" fill="#fff" stroke="#e8d6c0" stroke-width="5"/>';
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / 5),
        c = i % 5,
        row = Math.min(5, n - r * 5);
      s +=
        '<circle cx="' +
        (100 - (row - 1) * 17 + c * 34) +
        '" cy="' +
        (n > 5 ? 36 + r * 38 : 55) +
        '" r="13" fill="var(--coral)"/>';
    }
    return s + "</svg>";
  }
  var ORA = {
    tian: '<path d="M55 62h90M72 40a28 20 0 1 0 56 0a28 20 0 1 0-56 0M100 62v60M100 122l-40 55M100 122l40 55M52 92h96"/>',
    ri: '<circle cx="100" cy="100" r="62"/><path d="M82 100h36"/>',
    yue: '<path d="M70 30C170 40 170 160 70 170C115 135 115 65 70 30M112 72v56"/>',
    sheng: '<path d="M100 30v128M100 78L62 48M100 92h46M40 158h120"/>',
    si: '<path d="M55 50h90M55 83h90M55 116h90M55 149h90"/>',
  };
  function pinwheel() {
    var s =
        '<svg viewBox="0 0 200 200"><path d="M100 95v100" stroke="#b08256" stroke-width="9"/>',
      c = [
        "#ff7d6b",
        "#ffc94d",
        "#5bbd7a",
        "#5aa9e6",
        "#c490e4",
        "#ff9ecb",
        "#ff7d6b",
      ];
    for (var i = 0; i < 7; i++)
      s +=
        '<path d="M100 90L100 14Q145 20 132 58Z" fill="' +
        c[i] +
        '" transform="rotate(' +
        (i * 360) / 7 +
        ' 100 90)"/>';
    return s + '<circle cx="100" cy="90" r="11" fill="#fff"/></svg>';
  }
  function vis(k, cls) {
    var v = el("div", "vis " + (cls || ""));
    if (!k) return v;
    var p = String(k).split(":");
    if (p.length < 2) p = [""];
    if (k.charAt(0) === "@") {
      var t = k.slice(1);
      v.innerHTML =
        '<div class="txtv" style="font-size:' +
        (t.length > 5 ? 40 : 64) +
        'px">' +
        t +
        "</div>";
    } else if (p[0] === "clock") v.innerHTML = clockSVG(+p[1], +p[2]);
    else if (p[0] === "cal") v.innerHTML = calSVG("星期", p[1]);
    else if (p[0] === "date") v.innerHTML = calSVG("号", p[1]);
    else if (p[0] === "num") v.innerHTML = calSVG("", p[1]);
    else if (p[0] === "dot") v.innerHTML = dots(+p[1]);
    else if (p[0] === "oracle")
      v.innerHTML =
        '<svg viewBox="0 0 200 200"><g fill="none" stroke="#8a5a2b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">' +
        ORA[p[1]] +
        "</g></svg>";
    else if (k.charAt(0) === "#") {
      var n = +k.slice(1),
        h =
          '<svg viewBox="0 0 300 300"><text x="150" y="190" text-anchor="middle" font-size="200" font-weight="900" fill="#4a3b56" font-family="Kid">' +
          n +
          "</text>";
      for (var i = 0; i < n; i++) {
        var row = (i / 5) | 0,
          c = i % 5,
          len = Math.min(5, n - row * 5);
        h +=
          '<image href="' +
          XGI("star") + '" width="52" height="52" x="' +
          (150 - len * 28 + c * 56) +
          '" y="' +
          (205 + row * 48) +
          '"/>';
      }
      v.innerHTML = h + "</svg>";
    } else if (k === "pinwheel") v.innerHTML = pinwheel();
    else if (k === "t_cake5" || k === "t_cake9") {
      v.style.position = "relative";
      v.innerHTML =
        '<img src="' +
        XGI("birthday") + '" alt=""><div class="txtv" style="position:absolute;right:8px;top:8px;font-size:60px;background:#fff;border-radius:30px;padding:0 24px;color:var(--coral)">' +
        k.slice(6) +
        "</div>";
    } else v.innerHTML = '<img src="' + XGI(k) + '" alt="">';
    return v;
  }

  /* ---------- âm thanh gốc ---------- */
  var au = new Audio(),
    stopAt = 0,
    onEnd = null,
    raf = 0,
    VOL = 1,
    curBtn = null;
  function stopAudio() {
    if (window.hskHush) window.hskHush();
    au.pause();
    cancelAnimationFrame(raf);
    onEnd = null;
    if (curBtn) {
      curBtn.classList.remove("on");
      curBtn = null;
    }
  }
  function play(track, a, b, done) {
    stopAudio();
    if (!track) return;
    if (track === "tts") {
      var txt = (window.TTS || {})[Math.round(a)];
      if (txt == null) {
        if (done) done();
        return;
      }
      window.hskSpeak(txt, done);
      return;
    }
    var src = "../a/" + track + ".mp3";
    function go() {
      au.volume = VOL;
      au.currentTime = a || 0;
      stopAt = b || 1e9;
      onEnd = done || null;
      au.play().catch(function () {});
      tick();
    }
    function tick() {
      raf = requestAnimationFrame(function () {
        if (au.currentTime >= stopAt || au.ended) {
          au.pause();
          var f = onEnd;
          onEnd = null;
          if (f) f();
          return;
        }
        tick();
      });
    }
    if (au.getAttribute("src") !== src) {
      au.setAttribute("src", src);
      au.onloadedmetadata = go;
      au.load();
    } else go();
  }
  function playClip(c, track, done) {
    if (c) play(track, c[0], c[1], done);
    else if (done) done();
  }
  var AC;
  function tone(f, t, d) {
    if (SILENT) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(),
        g = AC.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.16 * VOL, AC.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t + d);
      o.connect(g);
      g.connect(AC.destination);
      o.start(AC.currentTime + t);
      o.stop(AC.currentTime + t + d);
    } catch (e) {}
  }
  var KEY = "dd3-sao";
  function stars() {
    return +localStorage.getItem(KEY) || 0;
  }
  function confetti(n) {
    var st = $("#stage");
    for (var i = 0; i < (n || 18); i++) {
      var c = el("img", "conf");
      c.src = XGI(["star", "heart", "balloon", "medal"][i % 4]) + "";
      c.style.left = 700 + Math.random() * 200 + "px";
      c.style.top = "380px";
      c.style.setProperty("--x", Math.random() * 1200 - 600 + "px");
      c.style.setProperty("--y", Math.random() * 700 - 350 + "px");
      c.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
      st.appendChild(c);
      setTimeout(
        function (x) {
          x.remove();
        },
        1400,
        c,
      );
    }
  }
  var SILENT = false;
  function good() {
    if (SILENT) return;
    localStorage.setItem(KEY, stars() + 1);
    $("#stars b").textContent = stars();
    confetti();
    tone(660, 0, 0.18);
    tone(880, 0.12, 0.22);
    tone(1180, 0.24, 0.3);
  }
  function bad() {
    if (SILENT) return;
    tone(220, 0, 0.22);
    tone(180, 0.14, 0.25);
  }
  function popup(html, node) {
    var p = $("#pop"),
      b = el("div", "box", html || "");
    var x = el("button", "x", '<img src="' + XGI("no") + '" alt="Đóng">');
    x.onclick = closePop;
    b.appendChild(x);
    if (node) b.appendChild(node);
    p.innerHTML = "";
    p.appendChild(b);
    p.classList.add("on");
    return b;
  }
  function closePop() {
    $("#pop").classList.remove("on");
    $("#pop").innerHTML = "";
    var vq = $(".volpop");
    if (vq) vq.classList.remove("on");
    stopAudio();
  }

  /* ---------- từ mới ---------- */
  var BOX = ["gift", "balloon", "mole", "puzzle"],
    BOXTXT = [
      "Bấm mở hộp quà!",
      "Bấm cho bóng nổ!",
      "Ai đang trốn dưới đất?",
      "Bấm ghép mảnh bí mật!",
    ];
  function wordSlide(w, i) {
    return {
      title: "Từ mới " + (i + 1) + "",
      icon: "sprout",
      render: function (root, ctx) {
        root.classList.add("word");
        var opened = false;
        var m = el(
          "div",
          "mystery",
          '<img src="' +
            XGI(BOX[i % 4]) + '" alt=""><b>' +
            BOXTXT[i % 4] +
            "</b>",
        );
        add(root, m);
        function open() {
          if (opened) return false;
          opened = true;
          root.innerHTML = "";
          var pic = el("div", "wpic card pop");
          add(pic, window.wordPic ? window.wordPic(w, vis) : vis(w.img));
          var info = el("div", "winfo");
          var n = w.zh.length;
          info.innerHTML =
            '<div class="zh hz pop ' +
            (n >= 10 ? "l4 l7 l10" : n >= 7 ? "l4 l7" : n >= 5 ? "l4 l5" : n >= 4 ? "l4" : n === 3 ? "l3" : "") +
            '">' +
            w.zh +
            '</div><div class="py">' +
            w.py +
            '</div><div class="vi">' +
            w.vi +
            "</div>";
          var ex = el("button", window.exClass ? window.exClass(w.ex) : "ex card", tri(w.ex));
          ex.onclick = function () {
            play(L.track, w.c[0], w.c[1]);
          };
          var r = el("div", "row");
          add(
            r,
            btn(
              "Nghe",
              "sound",
              function () {
                play(L.track, w.c[0], w.c[1]);
              },
              "pri",
            ),
            btn("Đọc 3 lần", "talk", function () {
              var k = 0;
              (function again() {
                if (k++ < 3)
                  play(L.track, w.c[0], w.c[1], function () {
                    setTimeout(again, 900);
                  });
              })();
            }),
          );
          if (window.hskStroke && window.hskStroke.has(w.zh))
            add(
              r,
              btn("Cách viết", "pen", function () {
                popup("", window.hskStroke.box(w.zh));
              }),
            );
          else if (w.gifs && w.gifs.length)
            add(
              r,
              btn("Cách viết", "pen", function () {
                var h = '<div class="row">';
                w.gifs.forEach(function (g) {
                  h +=
                    '<img src="' +
                    g +
                    "?" +
                    Date.now() +
                    '" style="width:420px;height:420px;border-radius:30px;background:#fff">';
                });
                popup(h + "</div>");
              }),
            );
          add(info, r, ex);
          add(root, pic, info);
          confetti(14);
          tone(520, 0, 0.12);
          tone(780, 0.1, 0.2);
          setTimeout(function () {
            play(L.track, w.c[0], w.c[1]);
          }, 450);
          return true;
        }
        m.onclick = open;
        ctx.next = open;
      },
    };
  }
  function wordBoard(ws) {
    return {
      title: "Lật thẻ ôn từ mới",
      icon: "cards",
      render: function (root) {
        var g = el("div", "grid fgrid");
        var n = ws.length,
          cols =
            n <= 4
              ? n
              : n <= 8
                ? 4
                : n <= 10
                  ? 5
                  : n <= 12
                    ? 4
                    : n <= 15
                      ? 5
                      : 6;
        if (n === 9 || n === 10) cols = 5;
        var rows = Math.ceil(n / cols);
        var cw = Math.min(330, Math.floor(1500 / cols) - 24),
          ch = Math.min(330, Math.floor(640 / rows) - 18);
        g.style.gridTemplateColumns = "repeat(" + cols + "," + cw + "px)";
        g.style.gridAutoRows = ch + "px";
        ws.forEach(function (w) {
          var c = el("button", "fc");
          var f = el("div", "fci");
          var fr = el("div", "ff front");
          add(fr, vis(w.img));
          fr.firstChild.style.cssText =
            "width:" +
            Math.min(cw - 40, ch - 90) +
            "px;height:" +
            Math.max(60, ch - 100) +
            "px";
          fr.insertAdjacentHTML(
            "beforeend",
            '<div class="vi">' + w.vi + "</div>",
          );
          var bk = el("div", "ff back");
          bk.innerHTML =
            '<div class="zh" style="font-size:' +
            (w.zh.length > 3 ? 64 : w.zh.length > 2 ? 84 : 104) +
            'px">' +
            w.zh +
            '</div><div class="py">' +
            w.py +
            "</div>";
          add(f, fr, bk);
          c.appendChild(f);
          c.onclick = function () {
            var on = c.classList.toggle("on");
            if (on) play(L.track, w.c[0], w.c[1]);
            else stopAudio();
          };
          g.appendChild(c);
        });
        add(root, g);
      },
    };
  }

  /* ---------- các loại trang ---------- */
  var R = {};
  R.dialog = function (root, d) {
    var sc = el("div", "scene"),
      pic = el("div", "pic", '<img src="' + XGI(d.img) + '" alt="">');
    add(sc, pic);
    add(root, sc);
    var bubs = {},
      role = null,
      i = -1,
      timer;
    function show(k, sound, done) {
      var x = d.lines[k];
      if (bubs[x.x + "" + x.y]) bubs[x.x + "" + x.y].remove();
      var b = el(
        "div",
        "bub " + x.x + (x.y ? " low" : "") + (role === x.w ? " turn" : ""),
        '<span class="who">' +
          x.w +
          (role === x.w ? ", đến lượt bạn!" : "") +
          "</span>" +
          tri(x),
      );
      b.onclick = function () {
        play(d.track, x.c[0], x.c[1]);
      };
      bubs[x.x + "" + x.y] = b;
      sc.appendChild(b);
      [].forEach.call(sc.querySelectorAll(".bub"), function (e) {
        e.classList.remove("speaking");
      });
      b.classList.add("speaking");
      if (sound) {
        if (role === x.w) {
          stopAudio();
          timer = setTimeout(
            done || function () {},
            (x.c[1] - x.c[0]) * 1000 + 1400,
          );
        } else play(d.track, x.c[0], x.c[1], done);
      }
    }
    function clear() {
      clearTimeout(timer);
      stopAudio();
      for (var k in bubs) bubs[k].remove();
      bubs = {};
      i = -1;
    }
    function all() {
      clear();
      (function nx() {
        if (++i >= d.lines.length) return;
        show(i, true, function () {
          timer = setTimeout(nx, 500);
        });
      })();
    }
    var c = el("div", "ctr");
    add(
      c,
      btn("Nghe cả đoạn", "play", all, "pri"),
      btn("Từng câu", "talk", step),
    );
    var names = [];
    d.lines.forEach(function (x) {
      if (names.indexOf(x.w) < 0) names.push(x.w);
    });
    names.forEach(function (n) {
      add(
        c,
        btn("Đóng vai " + n, null, function (b) {
          var on = role !== n;
          role = on ? n : null;
          [].forEach.call(c.children, function (e) {
            e.classList.remove("on");
          });
          if (on) {
            b.classList.add("on");
            all();
          } else clear();
        }),
      );
    });
    if (d.q)
      add(
        c,
        btn("Câu hỏi", "target", function () {
          clear();
          var bx = popup(
            '<div style="width:900px">' + tri(d.q, "big") + "</div>",
          );
          bx.querySelector(".zh").style.fontSize = "76px";
        }),
      );
    add(root, c);
    function step() {
      clearTimeout(timer);
      if (i >= d.lines.length - 1) {
        return false;
      }
      show(++i, true);
      return true;
    }
    return { next: step, leave: clear };
  };
  R.story = function (root, d) {
    var k = 0,
      shown = 0,
      sc,
      timer;
    function panel() {
      clearTimeout(timer);
      stopAudio();
      root.innerHTML = "";
      var p = d.panels[k];
      sc = el("div", "scene");
      add(sc, el("div", "pic", '<img src="' + XGI(p.img) + '" alt="">'));
      add(root, sc);
      shown = 0;
      var c = el("div", "ctr"),
        dt = el("div", "dots");
      d.panels.forEach(function (_, j) {
        var b = el("button", "dot" + (j === k ? " on" : ""), j + 1);
        b.onclick = function () {
          k = j;
          panel();
        };
        dt.appendChild(b);
      });
      add(
        c,
        dt,
        btn(
          "Nghe đọc",
          "play",
          function () {
            showAll();
            playClip(p.c, d.track);
          },
          "pri",
        ),
      );
      add(root, c);
    }
    function bubble(j) {
      var p = d.panels[k],
        x = p.b[j],
        m = p.b.length;
      var b = el(
        "div",
        "bub " + (j % 2 ? "r" : "l") + (j > 1 ? " low" : ""),
        tri(x),
      );
      b.onclick = function () {
        playClip(p.c, d.track);
      };
      sc.appendChild(b);
    }
    function showAll() {
      var p = d.panels[k];
      while (shown < p.b.length) bubble(shown++);
    }
    panel();
    return {
      next: function () {
        var p = d.panels[k];
        if (shown < p.b.length) {
          if (!shown) playClip(p.c, d.track);
          bubble(shown++);
          return true;
        }
        if (k < d.panels.length - 1) {
          k++;
          panel();
          return true;
        }
        return false;
      },
      leave: function () {
        stopAudio();
      },
    };
  };
  R.song = function (root, d) {
    var wrap = el("div", "row");
    wrap.style.gap = "50px";
    var img = el("img", "dancer");
    img.src = XGI(d.img) + "";
    var ly = el("div", "lyr"),
      n = d.lines.length,
      fs = n > 5 ? 34 : n > 4 ? 40 : 46;
    d.lines.forEach(function (x) {
      var b = el(
        "button",
        "",
        '<span class="zh" style="font-size:' +
          fs +
          'px">' +
          x.zh +
          '</span><span class="py" style="font-size:' +
          Math.round(fs * 0.5) +
          'px">' +
          x.py +
          "</span>",
      );
      b.onclick = function () {
        [].forEach.call(ly.children, function (e) {
          e.classList.remove("on");
        });
        b.classList.add("on");
      };
      ly.appendChild(b);
    });
    add(wrap, img, ly);
    add(root, wrap);
    var r = el("div", "row");
    add(
      r,
      btn(
        "Hát cùng nhạc",
        "music",
        function () {
          wrap.classList.add("playing");
          play(d.track, 0, 0, function () {
            wrap.classList.remove("playing");
          });
        },
        "pri",
      ),
      btn("Dừng", "no", function () {
        stopAudio();
        wrap.classList.remove("playing");
      }),
    );
    add(root, r);
    return { leave: stopAudio };
  };
  R.video = function (root, d) {
    var v = el("video");
    v.src = d.src;
    v.controls = true;
    v.preload = "metadata";
    v.volume = VOL;
    add(root, v);
    return {
      leave: function () {
        v.pause();
      },
    };
  };
  R.pick = function (root, d) {
    var k = 0,
      solved = {};
    function draw() {
      stopAudio();
      root.innerHTML = "";
      var q = d.qs[k];
      if (d.qs.length > 1) {
        var dt = el("div", "dots");
        d.qs.forEach(function (_, j) {
          var b = el(
            "button",
            "dot" + (solved[j] ? " ok" : "") + (j === k ? " on" : ""),
            j + 1,
          );
          b.onclick = function () {
            k = j;
            draw();
          };
          dt.appendChild(b);
        });
        add(root, dt);
      }
      if (q.clip)
        add(
          root,
          btn(
            "Nghe",
            "sound",
            function () {
              play(d.track, q.clip[0], q.clip[1]);
            },
            "pri",
          ),
        );
      if (q.img) add(root, vis(q.img, "askimg"));
      if (q.text) {
        var h = tri(q.text);
        if (q.text2) h += tri(q.text2);
        add(
          root,
          el("div", "ask card" + (q.text.zh.length > 30 ? " long" : ""), h),
        );
      }
      var o = el("div", "opts");
      var yn = q.opts[0] === "@yes";
      q.opts.forEach(function (v, j) {
        var isT = !yn && v.charAt(0) === "@";
        var b = el("button", "opt" + (isT ? " txt" : "") + (yn ? " yn" : ""));
        if (yn) add(b, vis(j ? "no" : "yes"));
        else if (isT) b.textContent = v.slice(1);
        else {
          var vv = vis(v);
          add(b, vv);
          var big = !q.text && !q.img;
          var w =
              q.opts.length > 4
                ? 240
                : q.opts.length > 3
                  ? 300
                  : big
                    ? 400
                    : 340,
            hh = q.text ? 270 : big ? 380 : 290;
          vv.style.width = w + "px";
          vv.style.height = hh + "px";
        }
        b.onclick = function () {
          if (j === q.a) {
            b.classList.add("right");
            if (!solved[k]) {
              solved[k] = 1;
              good();
            }
            var t = root.querySelector(".dots");
            if (t) t.children[k].classList.add("ok");
          } else {
            b.classList.remove("wrong");
            void b.offsetWidth;
            b.classList.add("wrong");
            bad();
          }
        };
        o.appendChild(b);
      });
      add(root, o);
      if (q.clip) play(d.track, q.clip[0], q.clip[1]);
    }
    var started = false;
    draw();
    return {
      next: function () {
        if (k < d.qs.length - 1) {
          k++;
          draw();
          return true;
        }
        return false;
      },
      leave: stopAudio,
    };
  };
  R.match = function (root, d) {
    var n = d.left.length;
    if (n <= 6) return oneMatch(root, d);
    var k = 0,
      half = Math.ceil(n / 2);
    function show() {
      root.innerHTML = "";
      var from = k * half,
        to = Math.min(n, from + half),
        keep = [];
      for (var i = from; i < to; i++) keep.push(d.pairs[i]);
      keep.sort(function (a, b) {
        return a - b;
      });
      var dt = el("div", "dots");
      [0, 1].forEach(function (j) {
        var b = el("button", "dot" + (j === k ? " on" : ""), j + 1);
        b.onclick = function () {
          k = j;
          show();
        };
        dt.appendChild(b);
      });
      add(root, dt);
      var h = el("div", "");
      h.style.cssText = "flex:1;width:100%;min-height:0";
      add(root, h);
      oneMatch(h, {
        left: d.left.slice(from, to),
        right: keep.map(function (x) {
          return d.right[x];
        }),
        pairs: d.pairs.slice(from, to).map(function (x) {
          return keep.indexOf(x);
        }),
      });
    }
    show();
    return {
      next: function () {
        if (k < 1) {
          k++;
          show();
          return true;
        }
        return false;
      },
    };
  };
  function oneMatch(root, d) {
    var box = el("div", "match"),
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "lines");
    var A = el("div", "col"),
      B = el("div", "col"),
      sel = null,
      left = d.left.length;
    function item(x) {
      var b = el("button", "mi");
      if (typeof x === "string") {
        add(b, vis(x));
        b.style.height = "0";
      } else if (x.img) {
        b.style.flexDirection = "row";
        add(b, vis(x.img));
        b.insertAdjacentHTML(
          "beforeend",
          '<div class="only" style="margin-left:20px">' + x.zh + "</div>",
        );
      } else if (x.vi && !x.zh)
        b.innerHTML = '<div class="vitxt">' + x.vi + "</div>";
      else if (!x.py) b.innerHTML = '<div class="zh">' + x.zh + "</div>";
      else if (!x.zh)
        b.innerHTML =
          '<div class="only py" style="visibility:visible">' + x.py + "</div>";
      else
        b.innerHTML =
          '<div class="zh">' +
          x.zh +
          '</div><div class="py">' +
          x.py +
          "</div>";
      return b;
    }
    d.left.forEach(function (x, i) {
      var b = item(x);
      b.onclick = function () {
        if (b.classList.contains("done")) return;
        if (sel) sel.b.classList.remove("sel");
        sel = { b: b, i: i };
        b.classList.add("sel");
        tone(500, 0, 0.1);
      };
      A.appendChild(b);
    });
    d.right.forEach(function (x, j) {
      var b = item(x);
      b.onclick = function () {
        if (!sel || b.classList.contains("done")) return;
        if (d.pairs[sel.i] === j) {
          link(sel.b, b);
          sel.b.classList.remove("sel");
          sel.b.classList.add("done");
          b.classList.add("done");
          sel = null;
          if (!--left) {
            good();
            confetti(30);
          } else tone(880, 0, 0.2);
        } else {
          b.classList.add("shake");
          bad();
          setTimeout(function () {
            b.classList.remove("shake");
          }, 500);
        }
      };
      B.appendChild(b);
    });
    function link(a, b) {
      var sc = box.getBoundingClientRect().width / box.offsetWidth,
        r = box.getBoundingClientRect(),
        p = a.getBoundingClientRect(),
        q = b.getBoundingClientRect();
      var l = document.createElementNS(svg.namespaceURI, "line");
      l.setAttribute("x1", (p.right - r.left) / sc);
      l.setAttribute("y1", (p.top + p.height / 2 - r.top) / sc);
      l.setAttribute("x2", (q.left - r.left) / sc);
      l.setAttribute("y2", (q.top + q.height / 2 - r.top) / sc);
      l.setAttribute("stroke", "#5bbd7a");
      l.setAttribute("stroke-width", "9");
      l.setAttribute("stroke-linecap", "round");
      svg.appendChild(l);
    }
    add(box, svg, A, B);
    add(root, box);
  }
  R.speak = function (root, d) {
    var g = el("div", "grid");
    var n = d.cards.length,
      cols = n <= 4 ? n : 3;
    g.style.gridTemplateColumns =
      "repeat(" + cols + "," + (n <= 3 ? 440 : n === 4 ? 370 : 420) + "px)";
    g.style.gridAutoRows = (n > cols ? 320 : 440) + "px";
    d.cards.forEach(function (c) {
      var parts = c.py != null && c.zh ? c : { zh: c.zh };
      var b = el("button", "sc card");
      b.style.width = "auto";
      b.style.height = "auto";
      add(b, vis(c.img));
      b.insertAdjacentHTML(
        "beforeend",
        '<div class="zh">' +
          c.zh +
          "</div>" +
          (c.py ? '<div class="py">' + c.py + "</div>" : ""),
      );
      b.onclick = function () {
        var v = vis(c.img);
        v.style.width = "520px";
        v.style.height = "420px";
        var bx = popup("", v);
        bx.insertAdjacentHTML(
          "beforeend",
          '<div class="zh" style="font-size:60px;max-width:1300px">' +
            c.zh +
            "</div>" +
            (c.py
              ? '<div class="py" style="font-size:30px">' + c.py + "</div>"
              : ""),
        );
        bx.appendChild(
          btn(
            "Nói tốt lắm!",
            "star",
            function () {
              closePop();
              good();
            },
            "grn",
          ),
        );
      };
      g.appendChild(b);
    });
    add(root, g);
  };
  R.cards = function (root, d) {
    var g = el("div", "grid");
    var n = d.items.length,
      cols = n > 12 ? 8 : n > 10 ? 6 : 5;
    g.style.gridTemplateColumns =
      "repeat(" + cols + "," + (Math.floor(1500 / cols) - 20) + "px)";
    g.style.gridAutoRows = (n > 12 ? 310 : 340) + "px";
    d.items.forEach(function (w) {
      var c = el("button", "wcard card");
      if (w.img) {
        add(c, vis(w.img));
        c.firstChild.style.height = "170px";
        c.firstChild.style.width = "170px";
      }
      c.insertAdjacentHTML("beforeend", tri(w));
      if (!w.img) c.querySelector(".zh").style.fontSize = "100px";
      c.onclick = function () {
        if (w.c) play(d.track, w.c[0], w.c[1]);
        var bx = popup('<div style="width:620px">' + tri(w) + "</div>");
        bx.querySelector(".zh").style.fontSize = "170px";
        bx.querySelector(".py").style.fontSize = "50px";
        bx.querySelector(".vi").style.fontSize = "36px";
        if (w.img) {
          var v = vis(w.img);
          v.style.width = v.style.height = "320px";
          bx.insertBefore(v, bx.firstChild);
        }
        if (w.c)
          bx.appendChild(
            btn(
              "Nghe lại",
              "sound",
              function () {
                play(d.track, w.c[0], w.c[1]);
              },
              "pri",
            ),
          );
      };
      g.appendChild(c);
    });
    add(root, g);
    return { leave: stopAudio };
  };

  /* ---------- bảng vẽ ---------- */
  function pad(w, h, paint) {
    var c = el("canvas", "draw");
    c.width = w;
    c.height = h;
    var x = c.getContext("2d"),
      color = "#4a3b56",
      down = false,
      size = 10;
    function base() {
      x.fillStyle = "#fff";
      x.fillRect(0, 0, w, h);
      if (paint) paint(x, w, h);
    }
    function pos(e) {
      var r = c.getBoundingClientRect();
      return [
        ((e.clientX - r.left) * w) / r.width,
        ((e.clientY - r.top) * h) / r.height,
      ];
    }
    c.onpointerdown = function (e) {
      down = true;
      c.setPointerCapture(e.pointerId);
      var p = pos(e);
      x.beginPath();
      x.moveTo(p[0], p[1]);
      x.lineTo(p[0] + 0.1, p[1]);
      stroke();
    };
    function stroke() {
      x.strokeStyle = color;
      x.lineWidth = size;
      x.lineCap = x.lineJoin = "round";
      x.stroke();
    }
    c.onpointermove = function (e) {
      if (!down) return;
      var p = pos(e);
      x.lineTo(p[0], p[1]);
      stroke();
    };
    c.onpointerup = c.onpointercancel = function () {
      down = false;
    };
    base();
    setTimeout(base, 300);
    var bar = el("div", "pal");
    [
      "#4a3b56",
      "#ff5d5d",
      "#ff9f1c",
      "#ffd23f",
      "#3cb371",
      "#3d9be9",
      "#a45ee5",
      "#ffffff",
    ].forEach(function (cl, i) {
      var s = el("button", "sw" + (i ? "" : " on"));
      s.style.background = cl;
      s.onclick = function () {
        color = cl;
        size = cl === "#ffffff" ? 40 : 10;
        [].forEach.call(bar.querySelectorAll(".sw"), function (e) {
          e.classList.remove("on");
        });
        s.classList.add("on");
      };
      bar.appendChild(s);
    });
    add(
      bar,
      btn("Xoá hết", "redo", base),
      btn("Xong rồi!", "star", good, "grn"),
    );
    return { canvas: c, bar: bar, reset: base };
  }
  function guides(kind) {
    return function (x, w, h) {
      x.strokeStyle = "#f0ddc8";
      x.lineWidth = 6;
      x.setLineDash([]);
      if (kind === "namecard") {
        x.strokeRect(40, 40, w - 80, h - 80);
        x.strokeRect(80, 80, 330, h - 160);
        x.fillStyle = "#b6a48f";
        x.font = "44px Kid,Kai";
        x.fillText("名字 Tên:", 470, 200);
        x.fillText("国籍 Nước:", 470, 340);
        x.beginPath();
        x.moveTo(690, 215);
        x.lineTo(w - 90, 215);
        x.moveTo(720, 355);
        x.lineTo(w - 90, 355);
        x.stroke();
      }
      if (kind === "frame") {
        x.lineWidth = 22;
        x.strokeStyle = "#ffd9a0";
        x.strokeRect(20, 20, w - 40, h - 40);
      }
      if (kind === "tray") {
        x.strokeRect(60, 50, w - 120, h - 100);
        x.beginPath();
        x.arc(w * 0.32, h * 0.5, 150, 0, 7);
        x.stroke();
        x.beginPath();
        x.arc(w * 0.72, h * 0.5, 110, 0, 7);
        x.stroke();
      }
      if (kind === "rainbow") {
        [
          "#ffb3b3",
          "#ffd9a0",
          "#fff1a8",
          "#c9efc0",
          "#bfe0fb",
          "#dccbf5",
        ].forEach(function (c, i) {
          x.strokeStyle = c;
          x.lineWidth = 34;
          x.beginPath();
          x.arc(w / 2, h * 0.95, h * 0.82 - i * 34, Math.PI, 0);
          x.stroke();
        });
      }
    };
  }
  R.draw = function (root, d) {
    add(root, el("div", "hint", d.hint));
    var p = pad(1200, 500, guides(d.guide));
    add(root, p.canvas, p.bar);
  };
  R.trace = function (root, d) {
    var k = 0;
    function show() {
      root.innerHTML = "";
      var ch = d.chars[k];
      var pyk =
        (d.pys && d.pys[k]) || (window.PINYIN && window.PINYIN[ch]) || "";
      var dt = el("div", "dots");
      d.chars.forEach(function (c, j) {
        var b = el("button", "dot" + (j === k ? " on" : ""), c);
        b.style.fontFamily = "Kai";
        b.onclick = function () {
          k = j;
          show();
        };
        dt.appendChild(b);
      });
      add(
        root,
        dt,
        el("div", "py", '<span style="font-size:60px">' + pyk + "</span>"),
      );
      var p = pad(520, 470, function (x, w, h) {
        x.strokeStyle = "#f3b9ae";
        x.lineWidth = 3;
        x.setLineDash([12, 10]);
        x.strokeRect(25, 0 + 0, 470, 470);
        x.beginPath();
        x.moveTo(260, 0);
        x.lineTo(260, 470);
        x.moveTo(25, 235);
        x.lineTo(495, 235);
        x.stroke();
        x.setLineDash([]);
        x.fillStyle = "#e3d7cc";
        x.font = "400px Kai,serif";
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(ch, 260, 250);
      });
      add(root, p.canvas, p.bar);
    }
    show();
    return {
      next: function () {
        if (k < d.chars.length - 1) {
          k++;
          show();
          return true;
        }
        return false;
      },
    };
  };
  R.color = function (root, d) {
    var C = {
        1: ["#ff6b6b", "đỏ"],
        2: ["#ffd23f", "vàng"],
        3: ["#4caf50", "xanh lá"],
        4: ["#4aa3ff", "xanh dương"],
      },
      cur = 1;
    var shapes = [
      ["M390 230C300 40 60 20 70 190C80 300 250 290 390 250Z", 1, 190, 170],
      [
        "M390 270C260 290 110 320 150 420C200 520 350 440 390 300Z",
        2,
        250,
        385,
      ],
      ["M410 230C500 40 740 20 730 190C720 300 550 290 410 250Z", 1, 600, 170],
      [
        "M410 270C540 290 690 320 650 420C600 520 450 440 410 300Z",
        2,
        540,
        385,
      ],
      ["M150 180a42 42 0 1 0 84 0a42 42 0 1 0-84 0", 3, 192, 240],
      ["M566 180a42 42 0 1 0 84 0a42 42 0 1 0-84 0", 3, 608, 240],
      ["M376 180Q400 150 424 180L418 420Q400 450 382 420Z", 4, 400, 300],
    ];
    var s =
      '<svg viewBox="0 0 800 500" width="900" height="560"><path d="M392 170C380 90 340 70 320 62M408 170C420 90 460 70 480 62" stroke="#4a3b56" stroke-width="8" fill="none" stroke-linecap="round"/>';
    shapes.forEach(function (p, i) {
      s +=
        '<path data-i="' +
        i +
        '" d="' +
        p[0] +
        '" fill="#fff" stroke="#4a3b56" stroke-width="6" style="cursor:pointer"/>';
    });
    shapes.forEach(function (p) {
      s +=
        '<text x="' +
        p[2] +
        '" y="' +
        p[3] +
        '" font-size="38" font-weight="900" text-anchor="middle" pointer-events="none" fill="#4a3b56">' +
        p[1] +
        "</text>";
    });
    var w = el("div", "", s + "</svg>"),
      bar = el("div", "pal");
    [1, 2, 3, 4].forEach(function (n) {
      var b = btn(n + ": " + C[n][1], null, function () {
        cur = n;
        [].forEach.call(bar.children, function (e) {
          e.style.outline = "";
        });
        b.style.outline = "6px solid #4a3b56";
      });
      b.style.background = C[n][0];
      b.style.color = n === 2 ? "#4a3b56" : "#fff";
      if (n === 1) b.style.outline = "6px solid #4a3b56";
      bar.appendChild(b);
    });
    var done = {};
    w.onclick = function (e) {
      var i = e.target.getAttribute("data-i");
      if (i == null) return;
      if (shapes[i][1] === cur) {
        e.target.setAttribute("fill", C[cur][0]);
        done[i] = 1;
        tone(800, 0, 0.15);
        if (Object.keys(done).length === shapes.length) good();
      } else bad();
    };
    add(root, w, bar);
  };

  /* ---------- trò trong sách bài tập ---------- */
  function numRow(n, fn) {
    var r = el("div", "row");
    r.style.gap = "10px";
    for (var i = 1; i <= n; i++) {
      (function (i) {
        var b = el(
          "button",
          "dot nb",
          "<span>" + "一二三四五六七八九十".charAt(i - 1) + "</span>",
        );
        b.onclick = function () {
          fn(i, b);
        };
        r.appendChild(b);
      })(i);
    }
    return r;
  }
  R.count = function (root, d) {
    var k = 0,
      items = shuffle(d.items);
    function show() {
      root.innerHTML = "";
      var it = items[k];
      var h = "";
      for (var i = 0; i < it[1]; i++)
        h +=
          '<img src="' +
          XGI(it[0]) + '" style="width:' +
          (it[1] > 5 ? 200 : 240) +
          "px;height:" +
          (it[1] > 5 ? 200 : 240) +
          'px;object-fit:contain">';
      var box = el("div", "card row", h);
      box.style.cssText = "width:1300px;height:500px;padding:20px";
      add(
        root,
        box,
        numRow(10, function (n, b) {
          if (n === it[1]) {
            b.classList.add("ok");
            good();
            b.innerHTML = "<span>" + NUM[n - 1] + "</span>";
          } else {
            b.classList.add("shake");
            bad();
          }
        }),
      );
    }
    show();
    return {
      next: function () {
        if (k < items.length - 1) {
          k++;
          show();
          return true;
        }
        return false;
      },
    };
  };
  var NUM = "一二三四五六七八九十";
  R.hands = function (root) {
    var n = 0;
    var big = el("div", "card vis");
    big.style.cssText = "width:640px;height:460px";
    function roll() {
      n = (1 + Math.random() * 10) | 0;
      big.innerHTML =
        '<div class="zh" style="font-size:300px">' + NUM[n - 1] + "</div>";
    }
    function show() {
      big.innerHTML =
        '<div class="zh" style="font-size:220px">' +
        NUM[n - 1] +
        '</div><div class="txtv" style="font-size:100px;color:var(--coral)">' +
        n +
        "</div>";
      add(
        big,
        el(
          "div",
          "row",
          new Array(n + 1).join(
            '<img src="' + XGI("star") + '" style="width:52px">',
          ),
        ),
      );
    }
    roll();
    var r = el("div", "row");
    add(
      r,
      btn("Số mới", "redo", roll, "pri"),
      btn("Xem đáp án", "eye", show),
      btn("Làm đúng!", "star", good, "grn"),
    );
    add(
      root,
      el("div", "hint", "Bé làm ký hiệu số bằng tay rồi đọc to"),
      big,
      r,
    );
  };
  R.maze = function (root, d) {
    var step = 0,
      g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(" + d.cols + ",190px)";
    g.style.gridAutoRows = "88px";
    d.rows.forEach(function (row, y) {
      row.forEach(function (ch, x) {
        var c = el("button", "cell", ch);
        c.style.fontSize = "40px";
        if (!x && !y) {
          c.classList.add("ok");
          step = 1;
        }
        c.onclick = function () {
          var p = d.path[step];
          if (p && p[0] === y && p[1] === x) {
            c.classList.add("ok");
            step++;
            tone(600 + step * 60, 0, 0.15);
            if (step === d.path.length) good();
          } else if (!c.classList.contains("ok")) {
            c.classList.add("bad");
            bad();
            setTimeout(function () {
              c.classList.remove("bad");
            }, 400);
          }
        };
        g.appendChild(c);
      });
    });
    add(
      root,
      el(
        "div",
        "hint",
        "Đi từ góc trên bên trái: 很 đến 高兴 đến 很 đến 高兴 …",
      ),
      g,
    );
  };
  R.code = function (root, d) {
    var key = el("div", "row card");
    key.style.padding = "12px 30px";
    var M = {};
    d.keys.forEach(function (k) {
      M[k[0]] = k[1];
      key.insertAdjacentHTML(
        "beforeend",
        '<div style="display:flex;align-items:center;gap:6px;font-size:38px;font-weight:900"><img src="' +
          XGI(k[0]) + '" style="width:58px;height:58px;object-fit:contain">= ' +
          k[1] +
          "</div>",
      );
    });
    add(root, key);
    d.qs.forEach(function (q) {
      var r = el("div", "row");
      var seq = el("div", "row card");
      seq.style.padding = "10px 20px";
      seq.style.gap = "8px";
      q.seq.forEach(function (s) {
        seq.insertAdjacentHTML(
          "beforeend",
          '<img src="' +
            XGI(s) + '" style="width:70px;height:70px;object-fit:contain">',
        );
      });
      add(r, seq);
      q.opts.forEach(function (o, j) {
        var p = o.split("|");
        var b = el("button", "opt txt", '<span class="zh">' + p[1] + "</span>");
        b.style.minHeight = "100px";
        b.style.minWidth = "170px";
        b.onclick = function () {
          if (j === q.a) {
            b.classList.add("right");
            good();
          } else {
            b.classList.add("wrong");
            bad();
          }
        };
        r.appendChild(b);
      });
      add(root, r);
    });
  };
  R.tally = function (root, d) {
    var g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(6,120px)";
    g.style.gridAutoRows = "88px";
    d.rows.forEach(function (s) {
      s.split("").forEach(function (ch) {
        var c = el("button", "cell", ch);
        c.style.fontSize = "52px";
        c.onclick = function () {
          c.classList.toggle("on");
        };
        g.appendChild(c);
      });
    });
    var side = el("div", "");
    side.style.cssText = "display:flex;flex-direction:column;gap:12px";
    d.asks.forEach(function (a) {
      var real = d.rows.join("").split(a[1]).length - 1;
      var v = 0,
        r = el("div", "row card");
      r.style.padding = "2px 20px";
      var out = el("button", "dot", "?");
      r.insertAdjacentHTML(
        "beforeend",
        '<span class="zh" style="font-size:44px;width:190px;white-space:nowrap">' +
          a[0] +
          "</span>",
      );
      add(
        r,
        btn("−", null, function () {
          v = Math.max(0, v - 1);
          out.textContent = v;
        }),
        out,
        btn("+", null, function () {
          v++;
          out.textContent = v;
        }),
        btn("", "yes", function () {
          if (v === real) {
            out.classList.add("ok");
            good();
          } else {
            r.classList.add("shake");
            bad();
            setTimeout(function () {
              r.classList.remove("shake");
            }, 500);
          }
        }),
      );
      side.appendChild(r);
    });
    var w = el("div", "row");
    w.style.gap = "50px";
    add(w, g, side);
    add(
      root,
      el("div", "hint", "Đếm mỗi chữ trong bảng (bấm vào ô để đánh dấu)"),
      w,
    );
  };
  R.survey = function (root, d) {
    var t = el("table"),
      h =
        "<tr>" +
        d.cols
          .map(function (c) {
            var p = c.split("|");
            return (
              '<th><div class="zh">' +
              p[0] +
              '</div><div class="py" style="font-size:20px">' +
              p[1] +
              "</div></th>"
            );
          })
          .join("") +
        "</tr>";
    for (var i = 0; i < d.rows; i++)
      h +=
        "<tr>" +
        d.cols
          .map(function () {
            return "<td></td>";
          })
          .join("") +
        "</tr>";
    t.innerHTML = h;
    t.onclick = function (e) {
      var c = e.target.closest("td");
      if (!c) return;
      if (c.firstChild) c.innerHTML = "";
      else {
        c.innerHTML = '<img src="' + XGI("star") + '">';
        tone(700, 0, 0.12);
      }
    };
    add(
      root,
      el("div", "hint", "Hỏi các bạn trong lớp, bấm ô để thêm một ngôi sao"),
      t,
    );
  };
  R.table = function (root, d) {
    var sel = {},
      t = el("table"),
      head =
        "<tr><th></th>" +
        d.cols
          .map(function (c) {
            var p = c.split("|");
            return '<th><div class="zh">' + p[0] + "</div></th>";
          })
          .join("") +
        "</tr>";
    d.rows.forEach(function (r, i) {
      var p = r.split("|");
      head +=
        '<tr><th><div class="zh">' +
        p[0] +
        '</div><div class="py" style="font-size:20px">' +
        p[1] +
        "</div></th>" +
        d.cols
          .map(function (_, j) {
            return '<td data-r="' + i + '" data-c="' + j + '"></td>';
          })
          .join("") +
        "</tr>";
    });
    t.innerHTML = head;
    t.onclick = function (e) {
      var c = e.target.closest("td");
      if (!c) return;
      var on = !c.firstChild;
      c.innerHTML = on ? '<img src="' + XGI("star") + '">' : "";
      c.style.background = "";
    };
    add(
      root,
      t,
      btn(
        "Kiểm tra",
        "yes",
        function () {
          var ok = true;
          [].forEach.call(t.querySelectorAll("td"), function (c) {
            var a = d.ans[c.dataset.r][c.dataset.c],
              v = c.firstChild ? 1 : 0;
            c.style.background = a === v ? "#e2f6e8" : "#ffe3ea";
            if (a !== v) ok = false;
          });
          ok ? good() : bad();
        },
        "pri",
      ),
    );
  };
  R.monopoly = function (root, d) {
    var W = 7,
      H = 4,
      pos = 0,
      n = d.cells.length,
      xy = [];
    for (var x = 0; x < W; x++) xy.push([x, 0]);
    for (var y = 1; y < H; y++) xy.push([W - 1, y]);
    for (x = W - 2; x >= 0; x--) xy.push([x, H - 1]);
    for (y = H - 2; y > 0; y--) xy.push([0, y]);
    var b = el("div", "");
    b.style.cssText = "position:relative;width:1500px;height:700px";
    var cells = [];
    var all = ["Xuất phát"].concat(d.cells);
    xy.forEach(function (p, i) {
      var c = el("button", "cell", all[i % all.length]);
      c.style.cssText =
        "position:absolute;left:" +
        p[0] * 214 +
        "px;top:" +
        p[1] * 175 +
        "px;width:204px;height:165px;font-size:30px;padding:8px;line-height:1.25";
      b.appendChild(c);
      cells.push(c);
    });
    var tk = el("img");
    tk.src = XGI("panda") + "";
    tk.style.cssText =
      "position:absolute;width:90px;height:90px;object-fit:contain;transition:.3s;pointer-events:none";
    b.appendChild(tk);
    var die = el("div", "dice", "?");
    var mid = el("div", "row");
    mid.style.cssText =
      "position:absolute;left:220px;top:185px;width:1056px;height:320px;flex-direction:column";
    var ask = el("div", "hint", "Đổ xúc xắc để bắt đầu");
    function put() {
      tk.style.left = xy[pos][0] * 214 + 110 + "px";
      tk.style.top = xy[pos][1] * 175 - 6 + "px";
      cells.forEach(function (c, i) {
        c.classList.toggle("on", i === pos);
      });
    }
    var busy = false;
    add(
      mid,
      die,
      btn(
        "Đổ xúc xắc",
        "target",
        function () {
          if (busy) return;
          busy = true;
          var v = (1 + Math.random() * 6) | 0;
          die.textContent = v;
          var k = 0;
          (function mv() {
            if (k++ < v) {
              pos = (pos + 1) % cells.length;
              put();
              tone(500 + k * 40, 0, 0.1);
              setTimeout(mv, 260);
            } else {
              ask.textContent = all[pos % all.length];
              busy = false;
            }
          })();
        },
        "pri",
      ),
      ask,
      btn("Trả lời đúng", "star", good, "grn"),
    );
    b.appendChild(mid);
    put();
    add(root, b);
  };
  function memory(root, pairs, cls) {
    var cards = [];
    pairs.forEach(function (p, i) {
      cards.push({ k: i, h: p[0] }, { k: i, h: p[1] });
    });
    cards = shuffle(cards);
    var g = el("div", "cells");
    var n = cards.length,
      cols = n <= 12 ? 4 : n <= 16 ? 4 : 5;
    g.style.gridTemplateColumns = "repeat(" + cols + ",250px)";
    var rows = Math.ceil(n / cols);
    var h = Math.floor(640 / rows) - 10;
    var open = [],
      left = pairs.length,
      lock = false;
    cards.forEach(function (c) {
      var f = el(
        "button",
        "flip",
        '<div><img src="' + XGI("star") + '" style="width:70px"></div>',
      );
      f.style.width = "250px";
      f.style.height = h + "px";
      var face = f.firstChild,
        back = face.innerHTML;
      f.onclick = function () {
        if (lock || f.classList.contains("on")) return;
        f.classList.add("on");
        face.innerHTML = c.h;
        var v = face.querySelector(".vis");
        if (v) {
          v.style.width = "220px";
          v.style.height = h - 14 + "px";
        }
        open.push({ f: f, c: c, face: face, back: back });
        tone(600, 0, 0.1);
        if (open.length === 2) {
          lock = true;
          var a = open[0],
            b = open[1];
          open = [];
          setTimeout(function () {
            if (a.c.k === b.c.k) {
              a.f.classList.add("ok");
              b.f.classList.add("ok");
              if (!--left) good();
              else tone(900, 0, 0.2);
            } else {
              [a, b].forEach(function (o) {
                o.f.classList.remove("on");
                o.face.innerHTML = o.back;
              });
            }
            lock = false;
          }, 900);
        }
      };
      g.appendChild(f);
    });
    add(root, g);
  }
  R.pairs = function (root, d) {
    var cards = shuffle(d.cards.slice(0, 8).concat(d.cards.slice(0, 8))),
      g = el("div", "cells"),
      sel = null,
      left = 8;
    g.style.gridTemplateColumns = "repeat(4,240px)";
    g.style.gridAutoRows = "140px";
    cards.forEach(function (c) {
      var b = el("button", "flip on", "<div>" + c + "</div>");
      b.style.cssText = "width:240px;height:140px";
      b.onclick = function () {
        if (b.classList.contains("ok")) return;
        if (sel === b) {
          sel = null;
          b.firstChild.style.background = "";
          return;
        }
        if (!sel) {
          sel = b;
          b.firstChild.style.background = "#fff3c9";
          tone(600, 0, 0.1);
          return;
        }
        if (sel.textContent === b.textContent) {
          sel.classList.add("ok");
          b.classList.add("ok");
          sel.firstChild.style.background = "";
          sel = null;
          if (!--left) good();
          else tone(900, 0, 0.2);
        } else {
          b.classList.add("shake");
          bad();
          setTimeout(function () {
            b.classList.remove("shake");
          }, 450);
        }
      };
      g.appendChild(b);
    });
    add(root, g);
  };
  R.pyfind = function (root, d) {
    var k = 0,
      need = [],
      g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(5,180px)";
    g.style.gridAutoRows = "96px";
    var cells = d.grid.map(function (w) {
      var c = el("button", "cell", w);
      c.style.fontSize = "42px";
      g.appendChild(c);
      c.onclick = function () {
        var i = need.indexOf(w);
        if (i >= 0) {
          need.splice(i, 1);
          c.classList.add("ok");
          tone(800, 0, 0.14);
          if (!need.length) {
            good();
            setTimeout(function () {
              if (k < d.qs.length - 1) {
                k++;
                ask();
              }
            }, 1200);
          }
        } else {
          c.classList.add("bad");
          bad();
          setTimeout(function () {
            c.classList.remove("bad");
          }, 400);
        }
      };
      return c;
    });
    var q = el("div", "big");
    function ask() {
      need = d.qs[k][1].slice();
      cells.forEach(function (c) {
        c.classList.remove("ok");
      });
      q.innerHTML =
        'Tìm pinyin của <span class="zh" style="font-size:80px;color:var(--coral)">' +
        d.qs[k][0] +
        "</span>";
    }
    ask();
    add(root, q, g);
  };
  R.tree = function (root, d) {
    var k = 0,
      need = [];
    var tree = el("div", "");
    tree.style.cssText = "position:relative;width:900px;height:560px";
    tree.innerHTML =
      '<svg viewBox="0 0 900 560" width="900" height="560"><path d="M400 560L415 330h70L500 560z" fill="#b08256"/><g fill="#a7dd93"><circle cx="260" cy="220" r="190"/><circle cx="640" cy="220" r="190"/><circle cx="450" cy="170" r="170"/><circle cx="450" cy="290" r="150"/></g></svg>';
    var P = [
      [150, 150],
      [290, 80],
      [440, 50],
      [590, 90],
      [720, 170],
      [220, 260],
      [360, 190],
      [510, 200],
      [640, 290],
      [140, 320],
      [320, 340],
      [500, 330],
    ];
    var apples = d.apples.map(function (a, i) {
      var b = el("button", "", a);
      b.style.cssText =
        "position:absolute;left:" +
        P[i][0] +
        "px;top:" +
        P[i][1] +
        "px;width:110px;height:100px;border-radius:50% 50% 46% 46%;background:#ff6b6b;color:#fff;font-size:34px;font-weight:900;box-shadow:0 6px 0 #c94a4a";
      tree.appendChild(b);
      b.onclick = function () {
        var t = need[0];
        if (t && a === t) {
          need.shift();
          b.style.background = "#5bbd7a";
          tone(800, 0, 0.15);
          if (!need.length) {
            good();
            q.innerHTML = tri({ zh: d.sents[k][0], py: d.sents[k][1] }, "big");
          }
        } else {
          b.classList.add("shake");
          bad();
          setTimeout(function () {
            b.classList.remove("shake");
          }, 450);
        }
      };
      return b;
    });
    var q = el("div", "card ask");
    function start(i) {
      k = i;
      need = d.sents[i][2].slice();
      apples.forEach(function (b) {
        b.style.background = "#ff6b6b";
      });
      q.innerHTML =
        '<div class="hint">Cô đọc câu ' +
        (i + 1) +
        ", bé hái táo theo thứ tự</div>";
    }
    var r = el("div", "row");
    d.sents.forEach(function (_, i) {
      add(
        r,
        btn("Câu " + (i + 1), "sound", function () {
          start(i);
        }),
      );
    });
    add(root, tree, q, r);
    start(0);
  };
  R.bingo = function (root, d) {
    var g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(5,190px)";
    g.style.gridAutoRows = "105px";
    var won = {};
    var marks = d.grid.map(function (w, i) {
      var c = el("button", "cell", w);
      c.style.fontSize = "34px";
      c.onclick = function () {
        c.classList.toggle("on");
        tone(700, 0, 0.1);
        check();
      };
      g.appendChild(c);
      return c;
    });
    function check() {
      var lines = [];
      for (var i = 0; i < 5; i++) {
        lines.push(
          [0, 1, 2, 3, 4].map(function (j) {
            return i * 5 + j;
          }),
          [0, 1, 2, 3, 4].map(function (j) {
            return j * 5 + i;
          }),
        );
      }
      lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
      lines.forEach(function (l, n) {
        if (
          !won[n] &&
          l.every(function (i) {
            return marks[i].classList.contains("on");
          })
        ) {
          won[n] = 1;
          good();
          popup(
            '<div class="txtv" style="font-size:120px;padding:0 60px">BINGO!</div>',
          );
        }
      });
    }
    add(root, g);
  };
  R.bomb = function (root, d) {
    var card = el("button", "card vis");
    card.style.cssText = "width:620px;height:500px";
    var timer, left;
    function idle() {
      card.innerHTML =
        '<img src="' +
        XGI("gift") + '" style="width:300px;height:300px"><div class="big">Bấm để rút thẻ</div>';
    }
    card.onclick = function () {
      clearInterval(timer);
      var bomb = Math.random() < 0.15;
      var w = d.cards[(Math.random() * d.cards.length) | 0];
      if (bomb) {
        card.innerHTML =
          '<div class="txtv" style="font-size:110px;color:#ff5d5d">BÙM!</div><div class="big">Cả đội đứng lên đọc lại</div>';
        bad();
        card.classList.add("shake");
        setTimeout(function () {
          card.classList.remove("shake");
        }, 500);
        return;
      }
      left = 5;
      card.innerHTML =
        '<div class="zh pop" style="font-size:230px">' +
        w +
        '</div><div class="txtv" style="font-size:60px;color:var(--coral)">5</div>';
      timer = setInterval(function () {
        left--;
        var t = card.querySelector(".txtv");
        if (t) t.textContent = left;
        tone(440, 0, 0.08);
        if (left <= 0) {
          clearInterval(timer);
          if (t) t.textContent = "Hết giờ!";
        }
      }, 1000);
    };
    idle();
    add(
      root,
      card,
      btn(
        "Đọc đúng!",
        "star",
        function () {
          clearInterval(timer);
          good();
        },
        "grn",
      ),
    );
    return {
      leave: function () {
        clearInterval(timer);
      },
    };
  };
  R.peek = function (root, d) {
    var k = 0;
    function show() {
      root.innerHTML = "";
      var w = el("div", "row");
      w.style.gap = "60px";
      var t = el("div", "tiles");
      var v = vis(d.imgs[k]);
      add(t, v);
      var cv = el("div", "cover9");
      for (var i = 1; i <= 9; i++) {
        var b = el("button", "", i);
        b.onclick = function () {
          this.classList.add("gone");
          tone(600, 0, 0.1);
        };
        cv.appendChild(b);
      }
      add(t, cv);
      var names = d.names.filter(function (x, i) {
        return d.names.indexOf(x) === i;
      });
      var right = d.names[k];
      var opts = shuffle(
        shuffle(
          names.filter(function (x) {
            return x !== right;
          }),
        )
          .slice(0, 3)
          .concat([right]),
      );
      var o = el("div", "");
      o.style.cssText = "display:flex;flex-direction:column;gap:20px";
      opts.forEach(function (x) {
        var p = x.split("|");
        var b = el(
          "button",
          "opt",
          '<div><div class="zh" style="font-size:60px">' +
            p[0] +
            '</div><div class="py" style="font-size:26px">' +
            p[1] +
            "</div></div>",
        );
        b.style.width = "440px";
        b.onclick = function () {
          if (x === right) {
            b.classList.add("right");
            [].forEach.call(cv.children, function (c) {
              c.classList.add("gone");
            });
            good();
          } else {
            b.classList.add("wrong");
            bad();
          }
        };
        o.appendChild(b);
      });
      add(w, t, o);
      add(
        root,
        el("div", "hint", "Lật vài mảnh rồi đoán: 这是什么？那是什么？"),
        w,
      );
    }
    show();
    return {
      next: function () {
        if (k < d.imgs.length - 1) {
          k++;
          show();
          return true;
        }
        return false;
      },
    };
  };
  R.guess = function (root, d) {
    var deck = shuffle(d.cards),
      k = 0;
    function show() {
      root.innerHTML = "";
      var c = deck[k];
      var box = el("div", "card");
      box.style.cssText =
        "width:600px;height:520px;position:relative;overflow:hidden";
      var v = vis(c[1]);
      v.style.cssText = "width:100%;height:100%";
      add(box, v);
      var mask = el("div", "");
      mask.style.cssText =
        "position:absolute;inset:0;background:#5aa9e6;transition:clip-path .5s;clip-path:inset(0 0 22% 0)";
      box.appendChild(mask);
      var lab = el("div", "zh", "？");
      lab.style.fontSize = "90px";
      var r = el("div", "row");
      add(
        r,
        btn("Hé thêm", "eye", function () {
          mask.style.clipPath = "inset(0 0 55% 0)";
        }),
        btn(
          "Lật thẻ",
          "cards",
          function () {
            mask.style.clipPath = "inset(0 0 100% 0)";
            lab.textContent = "那是" + c[0] + "。";
            good();
          },
          "pri",
        ),
        btn("Thẻ khác", "redo", function () {
          k = (k + 1) % deck.length;
          show();
        }),
      );
      add(root, el("div", "hint", "那是……吗？"), box, lab, r);
    }
    show();
  };
  R.wsearch = function (root, d) {
    var found = 0,
      path = [],
      g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(7,88px)";
    g.style.gridAutoRows = "88px";
    var cells = [];
    d.grid.forEach(function (row, y) {
      row.split("").forEach(function (ch, x) {
        var c = el("button", "cell", ch);
        c.style.fontSize = "44px";
        c.onclick = function () {
          if (c.classList.contains("on")) {
            c.classList.remove("on");
            path.splice(path.indexOf(c), 1);
          } else {
            c.classList.add("on");
            path.push(c);
            tone(600, 0, 0.08);
          }
          check();
        };
        g.appendChild(c);
        cells.push(c);
      });
    });
    var side = el("div", "");
    side.style.cssText = "display:flex;flex-wrap:wrap;gap:16px;width:560px";
    var tags = d.words.map(function (w) {
      var t = el("div", "opt txt", w[0]);
      t.style.cssText = "font-size:44px;min-height:80px;min-width:260px";
      side.appendChild(t);
      return t;
    });
    function check() {
      var s = path
        .map(function (c) {
          return c.textContent;
        })
        .join("");
      d.words.forEach(function (w, i) {
        if (s === w[1] && !tags[i].done) {
          tags[i].done = 1;
          tags[i].classList.add("right");
          path.forEach(function (c) {
            c.classList.remove("on");
            c.classList.add("ok");
          });
          path = [];
          if (++found === d.words.length) confetti(40);
          good();
        }
      });
    }
    var w = el("div", "row");
    w.style.gap = "60px";
    add(w, g, side);
    add(
      root,
      el(
        "div",
        "hint",
        "Bấm lần lượt từng chữ cái của pinyin (không cần dấu thanh)",
      ),
      w,
      btn("Bỏ chọn", "redo", function () {
        path.forEach(function (c) {
          c.classList.remove("on");
        });
        path = [];
      }),
    );
  };
  R.popcorn = function (root, d) {
    var k = 0;
    function show() {
      root.innerHTML = "";
      var q = d.qs[k],
        need = q[1].slice(),
        out = el("div", "card vis");
      out.style.cssText = "width:700px;height:200px";
      out.innerHTML =
        '<div class="zh" style="font-size:100px">' +
        q[0] +
        '</div><div class="py" style="font-size:52px;visibility:visible">&nbsp;</div>';
      var r = el("div", "row");
      var built = "";
      shuffle(
        q[1].map(function (p, i) {
          return [p, i];
        }),
      ).forEach(function (x) {
        var b = el("button", "opt txt", x[0]);
        b.style.cssText =
          "border-radius:50%;width:200px;height:200px;background:#fff3c9;font-size:58px";
        b.onclick = function () {
          if (x[0] === need[0]) {
            need.shift();
            built += x[0];
            out.lastChild.textContent = built;
            b.style.visibility = "hidden";
            tone(700 + built.length * 40, 0, 0.14);
            if (!need.length) {
              out.lastChild.textContent = q[2];
              good();
            }
          } else {
            b.classList.add("wrong");
            bad();
            setTimeout(function () {
              b.classList.remove("wrong");
            }, 450);
          }
        };
        r.appendChild(b);
      });
      add(
        root,
        el("div", "hint", "Chọn hạt bỏng theo đúng thứ tự để thành pinyin"),
        out,
        r,
      );
    }
    show();
    return {
      next: function () {
        if (k < d.qs.length - 1) {
          k++;
          show();
          return true;
        }
        return false;
      },
    };
  };
  R.calendar = function (root) {
    var names = ["一", "二", "三", "四", "五", "六", "天"],
      today = -1,
      tmr = -1,
      YR = new Date().getFullYear(),
      month = new Date().getMonth() + 1;
    var t = el("div", "cells");
    t.style.gridTemplateColumns = "repeat(7,190px)";
    t.style.gridAutoRows = "82px";
    var lab = el("div", "hint");
    var head = el("div", "big");
    function draw() {
      t.innerHTML = "";
      head.innerHTML = '<span class="zh">' + YR + "年" + month + "月</span>";
      names.forEach(function (n) {
        var c = el("div", "cell zh", "星期" + n);
        c.style.cssText = "font-size:32px;background:#fff3c9";
        t.appendChild(c);
      });
      var days = new Date(YR, month, 0).getDate(),
        first = (new Date(YR, month - 1, 1).getDay() + 6) % 7;
      for (var i = 0; i < first; i++) t.appendChild(el("div"));
      for (var d = 1; d <= days; d++)
        (function (d) {
          var c = el("button", "cell", d);
          c.style.fontSize = "34px";
          c.onclick = function () {
            [].forEach.call(t.querySelectorAll(".cell"), function (e) {
              e.classList.remove("on", "ok");
            });
            c.classList.add("on");
            var wd = (first + d - 1) % 7;
            var nx = c.nextSibling;
            if (nx) nx.classList.add("ok");
            lab.innerHTML =
              "今天" +
              month +
              "月" +
              d +
              "号，星期" +
              names[wd] +
              "。明天星期" +
              names[(wd + 1) % 7] +
              "。";
            if (window.hskSpeak) window.hskSpeak(lab.textContent);
          };
          t.appendChild(c);
        })(d);
    }
    var r = el("div", "row");
    add(
      r,
      btn("", "left", function () {
        month = ((month + 10) % 12) + 1;
        draw();
      }),
      head,
      btn("", "right", function () {
        month = (month % 12) + 1;
        draw();
      }),
    );
    lab.textContent = "Bấm vào ngày “hôm nay”";
    draw();
    add(root, r, t, lab);
  };
  var CN = function (n) {
    var u = "零一二三四五六七八九";
    if (n <= 10) return n === 10 ? "十" : u[n];
    if (n === 100) return "一百";
    var a = (n / 10) | 0,
      b = n % 10;
    return (a > 1 ? u[a] : "") + "十" + (b ? u[b] : "");
  };
  var PY = function (n) {
    var u = ["líng", "yī", "èr", "sān", "sì", "wǔ", "liù", "qī", "bā", "jiǔ"];
    if (n === 10) return "shí";
    if (n < 10) return u[n];
    if (n === 100) return "yìbǎi";
    var a = (n / 10) | 0,
      b = n % 10;
    return (a > 1 ? u[a] : "") + "shí" + (b ? u[b] : "");
  };
  R.hundred = function (root) {
    var g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(10,92px)";
    g.style.gridAutoRows = "55px";
    var big = el("div", "card vis");
    big.style.cssText = "width:440px;height:520px";
    function show(n) {
      big.innerHTML =
        '<div class="txtv" style="font-size:130px">' +
        n +
        '</div><div class="zh" style="font-size:' +
        (CN(n).length > 2 ? 100 : 130) +
        'px">' +
        CN(n) +
        '</div><div class="py" style="font-size:44px">' +
        PY(n) +
        "</div>";
      [].forEach.call(g.children, function (c, i) {
        c.classList.toggle("on", i === n - 1);
      });
    }
    for (var i = 1; i <= 100; i++)
      (function (i) {
        var c = el("button", "cell", i);
        c.style.fontSize = "28px";
        c.onclick = function () {
          show(i);
          if (window.hskSpeak) window.hskSpeak(CN(i));
        };
        g.appendChild(c);
      })(i);
    var w = el("div", "row");
    w.style.gap = "40px";
    add(w, g, big);
    add(
      root,
      w,
      btn(
        "Đố số bất kì",
        "target",
        function () {
          var n = (1 + Math.random() * 100) | 0;
          show(n);
          if (window.hskSpeak) window.hskSpeak(CN(n));
        },
        "pri",
      ),
    );
    show(1);
  };
  R.clock = function (root, d) {
    var k = 0;
    function show() {
      root.innerHTML = "";
      var t = d.times[k].split(":"),
        th = +t[0],
        tm = +t[1],
        h = 12,
        m = 0;
      var face = el("div", "vis");
      face.style.cssText = "width:460px;height:460px";
      function read(a, b) {
        return CN(a) + "点" + (b ? (b < 10 ? "零" + CN(b) : CN(b)) + "分" : "");
      }
      var hv = el("div", "cv"),
        mv = el("div", "cv");
      function draw() {
        face.innerHTML = clockSVG(h, m);
        hv.textContent = h;
        mv.textContent = (m < 10 ? "0" : "") + m;
      }
      function col(name, v, ups, downs) {
        var c = el("div", "ccol");
        add(c, el("div", "cname", name));
        var u = el("div", "row"),
          dn = el("div", "row");
        u.style.gap = dn.style.gap = "10px";
        ups.forEach(function (x) {
          add(u, btn("▲ " + x[0], null, x[1]));
        });
        downs.forEach(function (x) {
          add(dn, btn("▼ " + x[0], null, x[1]));
        });
        add(c, u, v, dn);
        return c;
      }
      var side = el("div", "");
      side.style.cssText =
        "display:flex;flex-direction:column;gap:18px;align-items:center";
      var cols = el("div", "row");
      cols.style.cssText = "gap:50px;align-items:center";
      add(
        cols,
        col(
          "Giờ",
          hv,
          [
            [
              "1",
              function () {
                h = (h % 12) + 1;
                draw();
              },
            ],
          ],
          [
            [
              "1",
              function () {
                h = ((h + 10) % 12) + 1;
                draw();
              },
            ],
          ],
        ),
        el("div", "cv", ":"),
        col(
          "Phút",
          mv,
          [
            [
              "5",
              function () {
                m = (m + 5) % 60;
                draw();
              },
            ],
            [
              "1",
              function () {
                m = (m + 1) % 60;
                draw();
              },
            ],
          ],
          [
            [
              "1",
              function () {
                m = (m + 59) % 60;
                draw();
              },
            ],
            [
              "5",
              function () {
                m = (m + 55) % 60;
                draw();
              },
            ],
          ],
        ),
      );
      add(
        side,
        el(
          "div",
          "zh",
          '<span style="font-size:80px">' + read(th, tm) + "</span>",
        ),
        cols,
        btn(
          "Kiểm tra",
          "yes",
          function () {
            if (h === th && m === tm) good();
            else bad();
          },
          "pri",
        ),
      );
      var w = el("div", "row");
      w.style.gap = "70px";
      add(w, face, side);
      var dt = el("div", "dots");
      d.times.forEach(function (_, j) {
        var b = el("button", "dot" + (j === k ? " on" : ""), j + 1);
        b.onclick = function () {
          k = j;
          show();
        };
        dt.appendChild(b);
      });
      add(root, dt, w);
      draw();
    }
    show();
    return {
      next: function () {
        if (k < d.times.length - 1) {
          k++;
          show();
          return true;
        }
        return false;
      },
    };
  };
  R.numhunt = function (root) {
    var g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(10,130px)";
    g.style.gridAutoRows = "78px";
    var target = 0,
      ask = el("div", "zh");
    ask.style.cssText = "font-size:90px;height:120px";
    function next() {
      target = (1 + Math.random() * 60) | 0;
      ask.textContent = CN(target);
      if (window.hskSpeak) window.hskSpeak(CN(target));
    }
    for (var i = 1; i <= 60; i++)
      (function (i) {
        var c = el("button", "cell", i);
        c.style.fontSize = "38px";
        c.onclick = function () {
          if (i === target) {
            c.classList.add("on");
            good();
            next();
          } else {
            c.classList.add("bad");
            bad();
            setTimeout(function () {
              c.classList.remove("bad");
            }, 400);
          }
        };
        g.appendChild(c);
      })(i);
    next();
    ask.style.cursor = "pointer";
    ask.onclick = function () {
      if (window.hskSpeak) window.hskSpeak(CN(target));
    };
    add(root, ask, g, btn("Số khác", "redo", next));
  };
  R.eraser = function (root, d) {
    var g = el("div", "cells");
    g.style.gridTemplateColumns = "repeat(5,260px)";
    g.style.gridAutoRows = "150px";
    var cells = d.cells.map(function (t) {
      var c = el("button", "cell", t);
      c.style.fontSize = "44px";
      g.appendChild(c);
      return c;
    });
    var run = false;
    add(
      root,
      g,
      btn(
        "Ném tẩy!",
        "target",
        function () {
          if (run) return;
          run = true;
          var n = 18 + ((Math.random() * cells.length) | 0),
            k = 0,
            cur = 0;
          (function hop() {
            cells[cur].classList.remove("on");
            cur = (Math.random() * cells.length) | 0;
            cells[cur].classList.add("on");
            tone(400 + cur * 40, 0, 0.07);
            if (++k < n) setTimeout(hop, 60 + k * 7);
            else {
              run = false;
              confetti(10);
            }
          })();
        },
        "pri",
      ),
    );
  };
  R.diary = function (root, d) {
    var g = el("div", "grid");
    g.style.gridTemplateColumns = "repeat(3,470px)";
    g.style.gridAutoRows = "330px";
    d.items.forEach(function (it) {
      var p = it[1].split("|"),
        h = 6;
      var c = el("div", "card vis");
      c.style.padding = "10px";
      var v = vis(it[0]);
      v.style.cssText = "width:300px;height:170px";
      add(c, v);
      var t = el("div", "zh");
      t.style.fontSize = "30px";
      function draw() {
        t.textContent = p[0].replace("__分", CN(h) + "点");
      }
      var r = el("div", "row");
      add(
        r,
        btn("−", null, function () {
          h = ((h + 22) % 24) + 1;
          draw();
        }),
        t,
        btn("+", null, function () {
          h = (h % 24) + 1;
          draw();
        }),
      );
      add(c, r);
      c.insertAdjacentHTML(
        "beforeend",
        '<div class="vi" style="font-size:22px">' + p[1] + "</div>",
      );
      draw();
      g.appendChild(c);
    });
    add(root, g);
  };
  R.shop = function (root, d) {
    var got = {},
      n = 0;
    var list = el("div", "row card");
    list.style.padding = "10px 30px";
    list.innerHTML =
      '<span class="big">Cần mua:</span>' +
      d.list
        .map(function (x) {
          return (
            '<span class="zh" data-x="' +
            x +
            '" style="font-size:52px;padding:0 10px">' +
            x +
            "</span>"
          );
        })
        .join("");
    var g = el("div", "grid");
    g.style.gridTemplateColumns = "repeat(6,230px)";
    g.style.gridAutoRows = "240px";
    shuffle(d.shelf).forEach(function (s) {
      var b = el("button", "wcard card");
      add(b, vis(s[1]));
      b.firstChild.style.cssText = "width:180px;height:180px";
      b.onclick = function () {
        if (d.list.indexOf(s[0]) >= 0) {
          if (got[s[0]]) return;
          got[s[0]] = 1;
          b.style.background = "#e2f6e8";
          var t = list.querySelector('[data-x="' + s[0] + '"]');
          t.style.color = "#5bbd7a";
          t.style.textDecoration = "line-through";
          tone(800, 0, 0.15);
          if (++n === d.list.length) good();
        } else {
          b.classList.add("shake");
          bad();
          setTimeout(function () {
            b.classList.remove("shake");
          }, 450);
        }
      };
      g.appendChild(b);
    });
    add(root, list, g);
  };
  R.sort = function (root, d) {
    var sel = null,
      free = d.items.some(function (x) {
        return x[2] < 0;
      }),
      left = d.items.length;
    var pool = el("div", "row");
    pool.style.cssText =
      "gap:10px;max-width:1520px;min-height:300px;align-content:center";
    var bins = el("div", "row");
    bins.style.cssText = "gap:18px;align-items:stretch;flex-wrap:nowrap";
    shuffle(d.items).forEach(function (it) {
      var b = el("button", "wcard card");
      b.style.cssText =
        "width:" +
        (d.items.length > 10 ? 180 : 200) +
        "px;height:150px;padding:4px";
      add(b, vis(it[0]));
      b.firstChild.style.cssText = "width:110px;height:90px";
      b.insertAdjacentHTML(
        "beforeend",
        '<div class="zh" style="font-size:36px">' + it[1] + "</div>",
      );
      b.onclick = function (e) {
        e.stopPropagation();
        if (sel) sel.b.style.outline = "";
        sel = { b: b, it: it };
        b.style.outline = "7px solid #ffc94d";
        tone(500, 0, 0.1);
      };
      pool.appendChild(b);
    });
    d.bins.forEach(function (name, i) {
      var bn = el("div", "card");
      bn.style.cssText =
        "width:" +
        Math.floor(1500 / d.bins.length - 20) +
        "px;min-height:330px;padding:12px;text-align:center;cursor:pointer";
      bn.innerHTML =
        '<div class="big zh" style="font-size:34px">' + name + "</div>";
      var inn = el("div", "row");
      inn.style.gap = "8px";
      bn.appendChild(inn);
      bn.onclick = function () {
        if (!sel) return;
        if (free || sel.it[2] === i) {
          var b = sel.b;
          b.style.outline = "";
          b.style.width = "120px";
          b.style.height = "116px";
          b.style.boxShadow = "none";
          b.firstChild.style.height = "64px";
          b.lastChild.style.fontSize = "28px";
          inn.appendChild(b);
          sel = null;
          tone(880, 0, 0.18);
          if (!free && !--left) good();
        } else {
          bn.classList.add("shake");
          bad();
          setTimeout(function () {
            bn.classList.remove("shake");
          }, 450);
        }
      };
      bins.appendChild(bn);
    });
    add(root, pool, bins);
  };

  /* ---------- trò chơi ôn từ ---------- */
  function pool() {
    return L.pool || L.words;
  }
  var G = {};
  G.balloon = function (root) {
    var ws = pool(),
      target,
      alive = true,
      timer;
    var top = el("div", "row");
    top.style.cssText = "position:absolute;top:0;left:0;right:0;z-index:5";
    var field = el("div", "");
    field.style.cssText = "position:absolute;inset:0;overflow:hidden";
    function say() {
      if (target) play(target.track || L.track, target.c[0], target.c[1]);
    }
    function next() {
      target = ws[(Math.random() * ws.length) | 0];
      say();
    }
    add(top, btn("Nghe lại", "sound", say, "pri"));
    add(root, field, top);
    var n = 0;
    function spawn() {
      if (!alive || !target) return;
      var w = n % 3 === 0 ? target : ws[(Math.random() * ws.length) | 0];
      var b = el(
        "button",
        "bal",
        '<img src="' + XGI("balloon") + '"><span>' + w.zh + "</span>",
      );
      b.style.left = 40 + ((n * 397) % 1280) + "px";
      b.style.animationDuration = "9s";
      b.firstChild.style.filter = "hue-rotate(" + ((n * 70) % 360) + "deg)";
      n++;
      b.onclick = function () {
        if (w.zh === target.zh) {
          b.remove();
          good();
          next();
        } else {
          b.classList.add("shake");
          bad();
        }
      };
      b.addEventListener("animationend", function () {
        b.remove();
      });
      field.appendChild(b);
    }
    add(
      top,
      btn("Bắt đầu", "play", function (b) {
        if (timer) return;
        b.style.display = "none";
        next();
        spawn();
        timer = setInterval(spawn, 1300);
      }),
    );
    return {
      leave: function () {
        alive = false;
        clearInterval(timer);
        stopAudio();
      },
    };
  };
  var GAMES = [
    ["balloon", "Bắn bóng bay", "balloon", "Nghe và bấm đúng bóng"],
    ["memory", "Lật thẻ tìm cặp", "cards", "Hình và chữ Hán"],
    ["mole", "Đập chuột chũi", "mole", "Nhìn hình, chọn chữ"],
    ["wheel", "Vòng quay may mắn", "wheel", "Quay và đọc to"],
  ];

  /* ---------- khung bài ---------- */
  var slides = [],
    secs = [];
  var Y = {
    el: el,
    add: add,
    btn: btn,
    vis: vis,
    play: play,
    stopAudio: stopAudio,
    popup: popup,
    closePop: closePop,
    good: good,
    bad: bad,
    tone: tone,
    confetti: confetti,
    tri: tri,
    R: R,
    G: G,
    L: L,
    GAMES: GAMES,
    vol: function () {
      return VOL;
    },
    silent: function (v) {
      SILENT = v;
    },
  };
  window.PLUS(Y);
  function sec(name, icon) {
    secs.push({ name: name, icon: icon, at: slides.length });
  }
  function S(title, render, d) {
    slides.push({ title: title, render: render, sec: secs.length - 1, d: d });
  }
  sec("Bìa", "home");
  S(L.vi, function (root) {
    root.classList.add("cover");
    root.innerHTML =
      '<img class="badge" src="' +
      XGI((L.badge || "b" + L.no)) + '" alt=""><div class="txt"><div class="no">高情商表達, Bài ' +
      L.no +
      '</div><h1 class="zh" style="font-size:' +
      (L.zh.length > 6 ? 108 : 128) +
      'px">' +
      L.zh +
      '</h1><div class="py">' +
      L.py +
      '</div><div class="vi">' +
      L.vi +
      "</div></div>";
    root.lastChild.appendChild(
      btn(
        "Bắt đầu học",
        "play",
        function () {
          go(1);
        },
        "pri",
      ),
    );
  });
  sec("Mục tiêu", "flag");
  S("Mục tiêu bài học", function (root) {
    return R.intro(root);
  });
  if (L.words.length) {
    sec("Từ mới", "sprout");
    var parts = L.words;
    parts.forEach(function (w, i) {
      var sl = wordSlide(w, i);
      S(sl.title, function (r) {
        var c = {};
        sl.render(r, c);
        return { next: c.next, leave: stopAudio };
      });
      var ex = L.ex[w.zh];
      if (ex)
        S("Mẫu câu với từ " + w.zh, function (r) {
          return R.example(r, { w: w, ex: ex });
        });
    });
    /* bài có nhiều từ: chia thành nhiều bảng lật thẻ, mỗi bảng tối đa 12 thẻ */
    var nb = Math.ceil(parts.length / 12),
      per = Math.ceil(parts.length / nb);
    for (var bi = 0; bi < nb; bi++)
      (function (chunk, k) {
        var wb = wordBoard(chunk);
        S(wb.title + (nb > 1 ? " (" + k + "/" + nb + ")" : ""), function (r) {
          wb.render(r);
          return { leave: stopAudio };
        });
      })(parts.slice(bi * per, (bi + 1) * per), bi + 1);
    (L.sum || []).forEach(function (d) {
      S(
        d.head,
        function (r) {
          return R[d.t](r, d) || {};
        },
        d,
      );
    });
  }
  var TITLE = {
    dialog: "Xem hoạt cảnh, đóng vai",
    song: "Cùng hát",
    story: "Truyện nhỏ",
    video: "Xem video",
    hands: "Đoán số bằng tay",
    color: "Tô màu theo số",
    trace: "Tập viết",
    calendar: "Tờ lịch của bé",
    hundred: "Đếm từ 1 đến 100",
    numhunt: "Nghe số, bấm nhanh",
    draw: "Vẽ và nói",
  };
  L.secs.forEach(function (sc) {
    sec(sc.name, sc.icon);
    sc.slides.forEach(function (d) {
      var title =
        d.head || (d.title ? d.title.zh + ", " + d.title.vi : TITLE[d.t]);
      S(
        title,
        function (root) {
          return R[d.t](root, d) || {};
        },
        d,
      );
    });
  });
  if (pool().length) {
    sec("Trò chơi", "game");

    S("Chọn một trò chơi", function (root) {
      var g = el("div", "grid");
      g.style.gridTemplateColumns = "repeat(3,440px)";
      GAMES.forEach(function (x) {
        var b = el(
          "button",
          "wcard card",
          '<img src="' +
            XGI(x[2]) + '" style="width:150px;height:150px;object-fit:contain"><div class="big">' +
            x[1] +
            '</div><div class="vi" style="visibility:visible;font-size:22px">' +
            x[3] +
            "</div>",
        );
        b.style.height = "310px";
        b.onclick = function () {
          go(cur + 1 + GAMES.indexOf(x));
        };
        g.appendChild(b);
      });
      add(root, g);
    });
    GAMES.forEach(function (x) {
      S(x[1], function (root) {
        return G[x[0]](root) || {};
      });
    });
  }
  sec("Kết thúc", "trophy");
  S("Giỏi lắm!", function (root) {
    root.innerHTML =
      '<img src="' +
      XGI("trophy") + '" style="width:300px;height:300px;object-fit:contain" class="pop"><div class="zh" style="font-size:110px">太棒了！再見！</div><div class="py" style="font-size:40px">Tài bàng le! Zàijiàn!</div><div class="big">Bạn đã có <span style="color:var(--coral)">' +
      stars() +
      "</span> ngôi sao</div>";
    var r = el("div", "row");
    add(
      r,
      btn("Học lại", "redo", function () {
        go(0);
      }),
      btn("Trang chủ", "home", function () {
        location.href = "gt.html";
      }),
      L.no < (L.total || 15)
        ? btn(
            "Bài " + (L.no + 1),
            "right",
            function () {
              location.href =
                "gt-bai" + (L.no < 9 ? "0" : "") + (L.no + 1) + ".html";
            },
            "pri",
          )
        : null,
    );
    add(root, r);
    confetti(40);
  });

  
  var cur = 0,
    ctx = {};
  function go(i) {
    if (i < 0 || i >= slides.length) return;
    if (ctx.leave) ctx.leave();
    stopAudio();
    closePop();
    cur = i;
    var s = slides[i];
    var m = $("#main");
    m.innerHTML = "";
    var root = el("div", "slide");
    m.appendChild(root);
    $("#title").textContent = s.title;
    st.dataset.bg = secs[s.sec].icon;
    $("#page").textContent = i + 1 + " / " + slides.length;
    [].forEach.call($("#route").children, function (b, j) {
      b.classList.toggle("on", j === s.sec);
    });
    var old = $("#head .ansbtn");
    if (old) old.remove();
    ctx = s.render(root) || {};
    var d = s.d;
    if (d && d.t !== "dialog" && Y.answer[d.t]) {
      var ab = btn(
        "Đáp án",
        "eye",
        function () {
          Y.answer[d.t](root, d);
        },
        "ansbtn",
      );
      $("#head").insertBefore(ab, $("#stars"));
    }
    history.replaceState(null, "", "#" + (i + 1));
  }
  function next() {
    if ($("#pop").classList.contains("on")) {
      closePop();
      return;
    }
    if (ctx.next && ctx.next()) return;
    go(cur + 1);
  }
  function toc() {
    var g = el("div", "toc");
    secs.forEach(function (s, i) {
      var end = (secs[i + 1] || { at: slides.length }).at;
      var b = el(
        "button",
        "",
        '<img src="' +
          XGI(s.icon) + '" alt=""><div>' +
          (i + 1) +
          ". " +
          s.name +
          "<small>Trang " +
          (s.at + 1) +
          (end - s.at > 1 ? "–" + end : "") +
          "</small></div>",
      );
      b.onclick = function () {
        closePop();
        go(s.at);
      };
      g.appendChild(b);
    });
    popup('<div class="big">Mục lục bài ' + L.no + "</div>", g);
  }
  function board() {
    var w = el("div", "");
    w.style.cssText =
      "display:flex;flex-direction:column;gap:12px;align-items:center";
    var area = el("div", "");
    var tabs = el("div", "row");
    var p = pad(1300, 560, null);
    var dr = el("div", "");
    dr.style.cssText =
      "display:flex;flex-direction:column;gap:10px;align-items:center";
    add(dr, p.canvas, p.bar);
    var ty = el("div", "typer");
    var ta = el("textarea", "nopyin");
    ta.placeholder = "Gõ chữ Hán vào đây, pinyin tự hiện bên dưới…";
    ta.value = localStorage.getItem("dd3-note") || "";
    var pv = el("div", "preview zh");
    var size = 64;
    function upd() {
      localStorage.setItem("dd3-note", ta.value);
      pv.textContent = ta.value;
      ta.style.fontSize = size + "px";
      pv.style.fontSize = size + "px";
    }
    ta.oninput = upd;
    var bar = el("div", "row");
    add(
      bar,
      btn("Chữ nhỏ", null, function () {
        size = Math.max(28, size - 10);
        upd();
      }),
      btn("Chữ to", null, function () {
        size = Math.min(150, size + 10);
        upd();
      }),
      btn("Xoá hết", "redo", function () {
        ta.value = "";
        upd();
      }),
    );
    var paper = el("div", "paper");
    add(paper, ta, pv);
    add(ty, paper, bar);
    var b1, b2;
    function tab(t) {
      area.innerHTML = "";
      area.appendChild(t ? ty : dr);
      b1.classList.toggle("on", !t);
      b2.classList.toggle("on", !!t);
      if (t) {
        upd();
        setTimeout(function () {
          ta.focus();
        }, 50);
      }
    }
    b1 = btn("Vẽ tay", "pen", function () {
      tab(0);
    });
    b2 = btn("Gõ chữ", "book", function () {
      tab(1);
    });
    add(tabs, b1, b2);
    add(w, tabs, area);
    popup("", w);
    tab(0);
  }

  var st = el("div");
  st.id = "stage";
  st.innerHTML =
    '<div id="top"><div id="head"></div><div id="route"></div></div><div id="main"></div><div id="bot"></div><div id="pop"></div>';
  document.body.appendChild(st);
  var head = $("#head");
  add(
    head,
    btn("", "home", function () {
      location.href = "gt.html";
    }),
    el("div", "no", "Bài " + L.no),
    el("div", ""),
  );
  head.lastChild.id = "title";
  secs.forEach(function (s) {
    var b = el(
      "button",
      "",
      '<img src="' + XGI(s.icon) + '" alt=""><span>' + s.name + "</span>",
    );
    b.onclick = function () {
      go(s.at);
    };
    $("#route").appendChild(b);
  });
  var sr = el(
    "div",
    "",
    '<img src="' + XGI("star") + '" alt=""><b>' + stars() + "</b>",
  );
  sr.id = "stars";
  head.appendChild(sr);
  var bot = $("#bot"),
    pg = el("div");
  pg.id = "page";
  var BR = { ten: "", logo: "" };
  try {
    BR =
      window.BRAND && (window.BRAND.ten || window.BRAND.logo)
        ? window.BRAND
        : JSON.parse(localStorage.getItem("dd3-brand")) || window.BRAND || BR;
  } catch (e) {
    BR = window.BRAND || BR;
  }
  var brand = el("div", "brand nopyin");
  if (BR.logo) {
    var lg = el("img");
    lg.src = BR.logo.indexOf("data:") === 0 ? BR.logo : BR.logo;
    brand.appendChild(lg);
  }
  if (BR.ten) {
    var bn = el("span");
    bn.textContent = BR.ten;
    var len = BR.ten.length;
    bn.style.fontSize =
      (len > 90 ? 13 : len > 55 ? 15 : len > 30 ? 18 : 22) + "px";
    brand.appendChild(bn);
  }
  var vp = el("div", "volpop card"),
    vr = el("input");
  vr.type = "range";
  vr.min = 0;
  vr.max = 1;
  vr.step = 0.05;
  vr.value = 1;
  vr.oninput = function () {
    VOL = +vr.value;
    au.volume = VOL;
    var v = document.querySelector("video");
    if (v) v.volume = VOL;
  };
  vp.innerHTML = "<b>Âm lượng</b>";
  vp.appendChild(vr);
  st.appendChild(vp);
  var mid = el("div", "tools");
  add(
    mid,
    btn("Mục lục", "toc", toc),
    btn("Pinyin", null, function (b) {
      document.body.classList.toggle("nopy");
      b.classList.toggle("on");
    }),
    btn("Nghĩa", null, function (b) {
      document.body.classList.toggle("novi");
      b.classList.toggle("on");
    }),
    btn("Bảng viết", "pen", board),
    btn("", "sound", function () {
      vp.classList.toggle("on");
    }),
    btn("", "left", function () {
      go(cur - 1);
    }),
    pg,
    btn("", "right", next),
    btn("", "full", function () {
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
    }),
  );
  add(bot, brand, mid);
  function fit() {
    var k = Math.min(innerWidth / 1600, innerHeight / 900);
    st.style.transform = "translate(-50%,-50%) scale(" + k + ")";
  }
  addEventListener("resize", fit);
  fit();
  addEventListener("keydown", function (e) {
    if (/TEXTAREA|INPUT/.test(e.target.tagName) && e.key !== "Escape") return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      if ($("#pop").classList.contains("on")) closePop();
      else go(cur - 1);
    } else if (e.key === "Escape") closePop();
  });
  Y.afterBoot();
  go(
    Math.min(
      slides.length - 1,
      Math.max(0, (+location.hash.slice(1) || 1) - 1),
    ),
  );
  window.__hsk = { go: go, slides: slides, next: next };
})();
