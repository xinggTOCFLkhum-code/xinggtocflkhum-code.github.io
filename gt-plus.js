/* phần mở rộng: hiệu ứng, trang tổng hợp, 6 trò chơi, đáp án ẩn, pinyin, âm thanh */
window.PLUS = function (Y) {
  "use strict";
  var el = Y.el,
    add = Y.add,
    btn = Y.btn,
    vis = Y.vis,
    play = Y.play,
    stop = Y.stopAudio,
    popup = Y.popup,
    closePop = Y.closePop,
    good = Y.good,
    bad = Y.bad,
    tone = Y.tone,
    confetti = Y.confetti,
    tri = Y.tri,
    R = Y.R,
    G = Y.G,
    L = Y.L;
  var IMG = "../shared/img/";
  function img(k, cls, style) {
    var i = el("img", cls || "");
    i.src = XGI(k) + "";
    if (style) i.style.cssText = style;
    return i;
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
  function fx(n) {
    if (n === "hit") tone(330, 0, 0.07);
  }

  /* ---------- âm thanh gốc theo câu ---------- */
  var IDX = window.AUDIO || {};
  function norm(s) {
    return String(s)
      .replace(/[^一-鿿0-9]/g, "")
      .replace(/10/g, "十")
      .replace(/[1-9]/g, function (d) {
        return "一二三四五六七八九"[d - 1];
      });
  }
  function find(s) {
    var c = IDX[norm(s)];
    if (c) return c;
    if (!norm(s) || !window.ttsReg) return null;
    var id = window.ttsReg(s);
    return ["tts", id, id + 0.6 + norm(s).length * 0.45];
  }
  function say(s) {
    var c = find(s);
    if (c) play(c[0], c[1], c[2]);
    return !!c;
  }
  function spk(c) {
    var b = el("button", "spk", '<img src="' + XGI("sound") + '" alt="Nghe">');
    b.onclick = function (e) {
      e.stopPropagation();
      play(c[0], c[1], c[2]);
    };
    return b;
  }
  function speakers(root) {
    [].forEach.call(
      root.querySelectorAll(".zh,.opt.txt,.cell,.mi .only"),
      function (e) {
        if (
          e.dataset.s ||
          e.closest(
            ".bub,.lyr,.cells,.lolly,.point,.page,.part,.dot,.brick,.nugget,.car,.thing,.opt,.jumpworld,.mine,.bridgeworld .opt",
          )
        )
          return;
        var c = find(e.getAttribute("data-zh") || plain(e));
        if (!c) return;
        e.dataset.s = 1;
        if (e.classList.contains("cell") || e.classList.contains("opt")) return;
        e.classList.add("clk");
        e.addEventListener("click", function () {
          play(c[0], c[1], c[2]);
        });
      },
    );
  }
  function plain(e) {
    var c = e.cloneNode(true);
    [].forEach.call(c.querySelectorAll("rt,.spk"), function (x) {
      x.remove();
    });
    return c.textContent;
  }

  /* ---------- pinyin tự động cho mọi chữ Hán ---------- */
  var PY = window.PINYIN || {},
    MAX = 8,
    CJK = /[一-鿿]/;
  function annotateNode(t) {
    var s = t.nodeValue;
    if (!CJK.test(s)) return;
    var p = t.parentNode;
    if (!p || p.closest("rt,ruby,.py,svg,textarea,canvas,script,style,.nopyin"))
      return;
    var z = p.closest(".zh");
    if (
      z &&
      z.nextElementSibling &&
      z.nextElementSibling.classList.contains("py")
    )
      return;
    var span = el("span", "rb"),
      i = 0,
      buf = "";
    function flush() {
      if (buf) {
        span.appendChild(document.createTextNode(buf));
        buf = "";
      }
    }
    while (i < s.length) {
      var hit = null;
      if (CJK.test(s[i])) {
        for (var n = Math.min(MAX, s.length - i); n > 0; n--) {
          var w = s.substr(i, n);
          if (PY[w]) {
            hit = w;
            break;
          }
        }
      }
      if (hit) {
        flush();
        var r = document.createElement("ruby");
        r.textContent = hit;
        var rt = document.createElement("rt");
        rt.textContent = PY[hit];
        r.appendChild(rt);
        span.appendChild(r);
        i += hit.length;
      } else {
        buf += s[i];
        i++;
      }
    }
    flush();
    p.replaceChild(span, t);
  }
  function annotate(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
      a = [],
      n;
    while ((n = w.nextNode())) a.push(n);
    a.forEach(annotateNode);
  }
  var pending = false;
  function decorate() {
    pending = false;
    var st = document.getElementById("stage");
    if (!st) return;
    mo.disconnect();
    speakers(st);
    annotate(st);
    mo.observe(st, { childList: true, subtree: true, characterData: true });
  }
  var mo = new MutationObserver(function () {
    if (!pending) {
      pending = true;
      Promise.resolve().then(decorate);
    }
  });
  Y.afterBoot = function () {
    mo.observe(document.getElementById("stage"), {
      childList: true,
      subtree: true,
      characterData: true,
    });
    decorate();
  };

  /* ---------- mục tiêu: xuất hiện lần lượt ---------- */
  R.intro = function (root) {
    var items = L.intro,
      all = [],
      timers = [],
      n = 0;
    var row = el("div", "row");
    row.style.gap = "60px";
    items.forEach(function (it, i) {
      var p = it[1].split("|");
      var c = el("button", "bubble-card off");
      var v = vis(it[0]);
      v.style.cssText = "width:250px;height:250px";
      add(c, v);
      c.insertAdjacentHTML("beforeend", tri({ zh: p[0], py: p[1], vi: p[2] }));
      c.onclick = function () {
        if (!say(p[0])) tone(700, 0, 0.15);
      };
      if (i) {
        row.appendChild(img("right", "arrow off", "width:66px;height:66px"));
        all.push(row.lastChild);
      }
      row.appendChild(c);
      all.push(c);
    });
    var qs = el("div", "row");
    qs.style.gap = "30px";
    L.goals.forEach(function (g) {
      var c = el("button", "goal2 card off", tri(g));
      c.onclick = function () {
        say(g.zh);
      };
      qs.appendChild(c);
      all.push(c);
    });
    add(root, row, qs);
    function step() {
      if (n >= all.length) return false;
      var e = all[n++];
      e.classList.remove("off");
      e.classList.add("pop");
      tone(420 + n * 60, 0, 0.14);
      if (e.tagName === "IMG") {
        step();
      }
      return true;
    }
    all.forEach(function (_, i) {
      timers.push(setTimeout(step, 300 + i * 750));
    });
    return {
      next: function () {
        timers.forEach(clearTimeout);
        return step();
      },
      leave: function () {
        timers.forEach(clearTimeout);
      },
    };
  };

  /* ---------- ví dụ: người nói ---------- */
  R.example = function (root, d) {
    var w = d.w,
      timers = [];
    var head = el(
      "button",
      "wchip card",
      '<span class="zh">' + w.zh + "</span>",
    );
    head.setAttribute("data-zh", w.zh);
    head.onclick = function () {
      say(w.zh);
    };
    add(root, head);
    var row = el("div", "talkers");
    d.ex.forEach(function (x, i) {
      var c = el("div", "talker off");
      var b = el("button", "say card", tri(x));
      var p = img("s_" + x.who, "who");
      c.onclick = function () {
        [].forEach.call(row.children, function (o) {
          o.classList.remove("talking");
        });
        c.classList.add("talking");
        if (!say(x.zh)) tone(660 + i * 120, 0, 0.15);
      };
      add(c, b, p);
      row.appendChild(c);
    });
    add(root, row);
    var n = 0;
    function step() {
      var c = row.children[n];
      if (!c) return false;
      n++;
      c.classList.remove("off");
      c.classList.add("pop");
      [].forEach.call(row.children, function (o) {
        o.classList.remove("talking");
      });
      c.classList.add("talking");
      say(d.ex[n - 1].zh);
      return true;
    }
    timers.push(
      setTimeout(step, 250),
      setTimeout(function () {
        if (n < 2) step();
      }, 2400),
    );
    return {
      next: function () {
        timers.forEach(clearTimeout);
        return step();
      },
      leave: function () {
        timers.forEach(clearTimeout);
        stop();
      },
    };
  };

  /* ---------- bài khoá hoạt hình ---------- */
  R.dialog = function (root, d) {
    var sc = el("div", "scene"),
      pic = el("div", "pic"),
      cam = el("div", "cam"),
      im = img(d.img);
    add(cam, im);
    add(pic, cam);
    add(sc, pic);
    add(root, sc);
    var marks = el("div", "marks");
    cam.appendChild(marks);
    for (var s = 0; s < 9; s++) {
      var sp = img(s % 3 ? "star" : "heart", "float");
      sp.style.cssText =
        "left:" + (5 + s * 11) + "%;animation-delay:" + s * 0.9 + "s";
      cam.appendChild(sp);
    }
    var bubs = {},
      role = null,
      i = -1,
      timer,
      chipT = [];
    function focus(x) {
      marks.innerHTML = "";
      chipT.forEach(clearTimeout);
      chipT = [];
      var f = x.f;
      if (!f) {
        cam.style.transform = "";
        return;
      }
      cam.style.transformOrigin = f[0] + "% " + f[1] + "%";
      cam.style.transform = "scale(1.09)";
      var m = el("div", "talkmark", "<i></i><i></i><i></i>");
      m.style.left = f[0] + "%";
      m.style.top = f[1] + "%";
      marks.appendChild(m);
      (x.pts || []).forEach(function (p, k) {
        chipT.push(
          setTimeout(
            function () {
              var q = p[2].split("|");
              var c = el(
                "button",
                "point pop",
                '<div class="lab"><span class="zh">' +
                  q[0] +
                  '</span><span class="py">' +
                  q[1] +
                  "</span></div><b></b>",
              );
              c.style.left = p[0] + "%";
              c.style.top = p[1] + "%";
              if (p[1] < 30) c.classList.add("under");
              c.onclick = function (e) {
                e.stopPropagation();
                say(q[0]);
              };
              marks.appendChild(c);
              tone(900 + k * 80, 0, 0.1);
            },
            600 + k * 900,
          ),
        );
      });
    }
    function show(k, done) {
      var x = d.lines[k];
      if (bubs[x.x + "" + x.y]) bubs[x.x + "" + x.y].remove();
      var b = el(
        "div",
        "bub " + x.x + (x.y ? " low" : "") + (role === x.w ? " turn" : "") + (x.zh.length > 13 ? " long" : "") + (x.zh.length > 26 ? " xlong" : "") + (x.zh.length > 50 ? " xxlong" : ""),
        '<span class="who">' +
          x.w +
          (role === x.w ? ", đến lượt bạn!" : "") +
          "</span>" +
          tri(x),
      );
      b.onclick = function () {
        focus(x);
        play(d.track, x.c[0], x.c[1]);
      };
      bubs[x.x + "" + x.y] = b;
      sc.appendChild(b);
      [].forEach.call(sc.querySelectorAll(".bub"), function (e) {
        e.classList.remove("speaking");
      });
      b.classList.add("speaking");
      focus(x);
      if (role === x.w) {
        stop();
        timer = setTimeout(
          done || function () {},
          (x.c[1] - x.c[0]) * 1000 + 1600,
        );
      } else play(d.track, x.c[0], x.c[1], done);
    }
    function clear() {
      clearTimeout(timer);
      chipT.forEach(clearTimeout);
      stop();
      for (var k in bubs) bubs[k].remove();
      bubs = {};
      marks.innerHTML = "";
      cam.style.transform = "";
      i = -1;
    }
    function all() {
      clear();
      (function nx() {
        if (++i >= d.lines.length) {
          cam.style.transform = "";
          return;
        }
        show(i, function () {
          timer = setTimeout(nx, 900);
        });
      })();
    }
    var c = el("div", "ctr");
    add(
      c,
      btn("Xem hoạt cảnh", "play", all, "pri"),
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
          var bx = popup('<div class="qa">' + tri(d.q, "big") + "</div>");
          var a = el("div", "qa hide", d.ans ? tri(d.ans) : "");
          var b = btn(
            "Đáp án",
            "eye",
            function () {
              a.classList.remove("hide");
              say(d.ans.zh);
            },
            "pri",
          );
          add(bx, b, a);
        }),
      );
    add(root, c);
    function step() {
      clearTimeout(timer);
      if (i >= d.lines.length - 1) return false;
      show(++i);
      return true;
    }
    return { next: step, leave: clear };
  };

  /* ---------- bài hát: phát, dừng, tua, âm lượng ---------- */
  function mmss(t) {
    t = Math.max(0, t | 0);
    return ((t / 60) | 0) + ":" + ("0" + (t % 60)).slice(-2);
  }
  function player(track, onState) {
    var a = new Audio("../a/" + track + ".mp3");
    a.volume = Y.vol();
    a.preload = "auto";
    var bar = el("div", "player card"),
      pp = el("button", "pp", '<img src="' + XGI("play") + '" alt="Phát">'),
      seek = el("input"),
      time = el("span", "time", "0:00 / 0:00"),
      vol = el("input", "vol");
    seek.type = vol.type = "range";
    seek.min = 0;
    seek.value = 0;
    seek.step = 0.1;
    vol.min = 0;
    vol.max = 1;
    vol.step = 0.05;
    vol.value = a.volume;
    function lab() {
      pp.innerHTML = a.paused
        ? '<img src="' + XGI("play") + '" alt="Phát">'
        : '<span class="pause"><i></i><i></i></span>';
      if (onState) onState(!a.paused);
    }
    a.onloadedmetadata = function () {
      seek.max = a.duration;
      time.textContent = "0:00 / " + mmss(a.duration);
    };
    a.ontimeupdate = function () {
      if (!seek.matches(":active")) seek.value = a.currentTime;
      time.textContent = mmss(a.currentTime) + " / " + mmss(a.duration || 0);
    };
    a.onplay = a.onpause = a.onended = lab;
    pp.onclick = function () {
      stop();
      a.paused ? a.play() : a.pause();
    };
    seek.oninput = function () {
      a.currentTime = +seek.value;
    };
    vol.oninput = function () {
      a.volume = +vol.value;
    };
    add(
      bar,
      pp,
      btn("Từ đầu", "redo", function () {
        a.currentTime = 0;
        a.play();
      }),
      seek,
      time,
      img("sound", "", "width:44px"),
      vol,
    );
    return {
      el: bar,
      leave: function () {
        a.pause();
      },
      audio: a,
    };
  }
  R.song = function (root, d) {
    var wrap = el("div", "row");
    wrap.style.gap = "50px";
    var pic = img(d.img, "dancer");
    var ly = el("div", "lyr"),
      n = d.lines.length,
      fs = n > 5 ? 32 : n > 4 ? 38 : 46;
    d.lines.forEach(function (x) {
      var b = el(
        "button",
        "",
        '<span class="zh" style="font-size:' +
          fs +
          'px">' +
          x.zh +
          '</span><span class="py" style="font-size:' +
          Math.round(fs * 0.55) +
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
    add(wrap, pic);
    if (n) add(wrap, ly);
    add(root, wrap);
    var p = player(d.track, function (on) {
      wrap.classList.toggle("playing", on);
    });
    add(root, p.el);
    return { leave: p.leave };
  };

  /* ---------- trang tổng hợp ---------- */
  function wordPop(zh) {
    var w = L.words.concat(L.pool || []).filter(function (x) {
      return x.zh === zh;
    })[0];
    var p = PY[zh] || "";
    var bx = popup("");
    if (w) {
      var v = vis(w.img);
      v.style.cssText = "width:300px;height:280px";
      bx.appendChild(v);
    }
    bx.insertAdjacentHTML(
      "beforeend",
      '<div class="zh" style="font-size:150px">' +
        zh +
        '</div><div class="py" style="font-size:52px">' +
        (w ? w.py : p) +
        "</div>" +
        (w ? '<div class="vi" style="font-size:36px">' + w.vi + "</div>" : ""),
    );
    if (find(zh)) {
      bx.appendChild(
        btn(
          "Nghe",
          "sound",
          function () {
            say(zh);
          },
          "pri",
        ),
      );
      say(zh);
    }
    tone(780, 0, 0.15);
  }
  R.scene = function (root, d) {
    var st = el("div", "world " + d.bg);
    var hs = [];
    d.items.forEach(function (it) {
      var b = el("button", "thing");
      b.style.cssText =
        "left:" + it[2] + "%;top:" + it[3] + "%;width:" + it[4] + "px";
      add(b, img(it[0], "", ""), el("span", "tag zh", it[1]));
      b.onclick = function () {
        b.classList.remove("jump");
        void b.offsetWidth;
        b.classList.add("jump");
        wordPop(it[1]);
      };
      st.appendChild(b);
      hs.push(b);
    });
    add(root, st);
    var finger = img("t_eye", "finger");
    finger.src = XGI("star") + "";
    st.appendChild(finger);
    var k = -1,
      t;
    function tour() {
      if (++k >= hs.length) {
        k = -1;
        finger.style.opacity = 0;
        return;
      }
      var b = hs[k];
      finger.style.opacity = 1;
      finger.style.left = b.style.left;
      finger.style.top = b.style.top;
      b.classList.remove("jump");
      void b.offsetWidth;
      b.classList.add("jump");
      say(d.items[k][1]);
      t = setTimeout(tour, 1900);
    }
    var c = el("div", "ctr");
    add(
      c,
      btn(
        "Lần lượt chỉ",
        "play",
        function () {
          clearTimeout(t);
          k = -1;
          tour();
        },
        "pri",
      ),
      btn("Đố vui", "target", function () {
        clearTimeout(t);
        var j = (Math.random() * hs.length) | 0,
          q = d.items[j][1];
        var bx = popup(
          '<div class="big">Chỉ vào hình:</div><div class="zh" style="font-size:150px">' +
            q +
            "</div>",
        );
        bx.appendChild(
          btn(
            "Đáp án",
            "eye",
            function () {
              closePop();
              hs[j].classList.add("jump");
              finger.style.opacity = 1;
              finger.style.left = hs[j].style.left;
              finger.style.top = hs[j].style.top;
            },
            "pri",
          ),
        );
        say(q);
      }),
    );
    add(root, c);
    return {
      leave: function () {
        clearTimeout(t);
      },
    };
  };
  var BODY = [
    ["头发", 56, 6],
    ["眼睛", 37, 21],
    ["耳朵", 80, 23],
    ["鼻子", 50, 25],
    ["嘴巴", 50, 30],
    ["肩膀", 27, 40],
    ["手", 7, 58],
    ["膝盖", 62, 77],
    ["脚", 36, 96],
    ["头", 34, 11],
  ];
  R.body = function (root) {
    var st = el("div", "body-stage"),
      fig = el("div", "fig");
    add(fig, img("kid"));
    add(st, fig);
    var left = el("div", "parts"),
      right = el("div", "parts"),
      bs = [],
      k = -1,
      t;
    var mark = el("div", "hotspot", "<i></i>");
    fig.appendChild(mark);
    BODY.forEach(function (p, i) {
      var b = el("button", "card part", '<span class="zh">' + p[0] + "</span>");
      b.onclick = function () {
        go(i, true);
      };
      (i % 2 ? right : left).appendChild(b);
      bs.push(b);
      var dot = el("button", "dotp");
      dot.style.left = p[1] + "%";
      dot.style.top = p[2] + "%";
      dot.onclick = function () {
        go(i, true);
      };
      fig.appendChild(dot);
    });
    function go(i, pop) {
      bs.forEach(function (x) {
        x.classList.remove("on");
      });
      bs[i].classList.add("on");
      mark.style.left = BODY[i][1] + "%";
      mark.style.top = BODY[i][2] + "%";
      mark.style.opacity = 1;
      say(BODY[i][0]);
      if (pop) wordPop(BODY[i][0]);
    }
    st.innerHTML = "";
    add(st, left, fig, right);
    add(root, st);
    function tour() {
      if (++k >= BODY.length) {
        k = -1;
        return;
      }
      go(k);
      t = setTimeout(tour, 1800);
    }
    var c = el("div", "ctr");
    add(
      c,
      btn(
        "Lần lượt chỉ",
        "play",
        function () {
          clearTimeout(t);
          k = -1;
          tour();
        },
        "pri",
      ),
    );
    add(root, c);
    return {
      leave: function () {
        clearTimeout(t);
      },
    };
  };
  R.trees = function (root) {
    var N = "一二三四五六七八九十",
      k = 1,
      got = 0;
    var wrap = el("div", "orchard");
    var dt = el("div", "dots");
    for (var i = 1; i <= 10; i++)
      (function (i) {
        var b = el("button", "dot", N[i - 1]);
        b.style.fontFamily = "Kai";
        b.onclick = function () {
          k = i;
          show();
        };
        dt.appendChild(b);
      })(i);
    function show() {
      wrap.innerHTML = "";
      got = 0;
      [].forEach.call(dt.children, function (b, j) {
        b.classList.toggle("on", j === k - 1);
      });
      var tree = el(
        "div",
        "tree",
        '<svg viewBox="0 0 800 560"><path d="M355 560L372 350h56l20 210z" fill="#b08256"/><g fill="#a5db8c"><circle cx="230" cy="240" r="170"/><circle cx="570" cy="240" r="170"/><circle cx="400" cy="170" r="160"/><circle cx="400" cy="300" r="150"/></g></svg>',
      );
      var P = [
          [24, 30],
          [46, 16],
          [68, 30],
          [34, 48],
          [57, 46],
          [15, 48],
          [78, 48],
          [45, 62],
          [63, 62],
          [28, 64],
        ],
        fruit = ["apple", "mango", "apple"][k % 3];
      var num = el(
        "div",
        "card counter",
        '<div class="zh" style="font-size:150px">零</div>',
      );
      var basket = el("div", "basket");
      shuffle(P)
        .slice(0, k)
        .forEach(function (p) {
          var f = el("button", "fruit");
          add(f, img(fruit));
          f.style.left = p[0] + "%";
          f.style.top = p[1] + "%";
          f.onclick = function () {
            if (f.dataset.g) return;
            f.dataset.g = 1;
            got++;
            f.classList.add("fall");
            setTimeout(function () {
              f.remove();
              add(basket, img(fruit));
            }, 600);
            num.innerHTML =
              '<div class="zh pop" style="font-size:150px">' +
              N[got - 1] +
              "</div>";
            say(N[got - 1]) || tone(500 + got * 40, 0, 0.15);
            if (got === k) setTimeout(good, 900);
          };
          tree.appendChild(f);
        });
      var side = el("div", "side");
      add(side, el("div", "hint", "Bấm hái quả và đếm"), num, basket);
      add(wrap, tree, side);
    }
    add(root, dt, wrap);
    show();
    return {
      next: function () {
        if (k < 10) {
          k++;
          show();
          return true;
        }
        return false;
      },
      leave: stop,
    };
  };
  R.weekbook = function (root) {
    var N = ["一", "二", "三", "四", "五", "六", "天"],
      V = [
        "thứ Hai",
        "thứ Ba",
        "thứ Tư",
        "thứ Năm",
        "thứ Sáu",
        "thứ Bảy",
        "Chủ nhật",
      ],
      C = [
        "#ff8a80",
        "#ffb05c",
        "#ffd54f",
        "#81c784",
        "#4fc3f7",
        "#7986cb",
        "#ba68c8",
      ],
      P = ["yī", "èr", "sān", "sì", "wǔ", "liù", "tiān"];
    var book = el("div", "book");
    var t;
    var ps = [];
    N.forEach(function (n, i) {
      var b = el(
        "button",
        "page",
        '<div class="ring"></div><div class="top" style="background:' +
          C[i] +
          '"><span class="zh">星期</span></div><div class="zh num" style="color:' +
          C[i] +
          '">' +
          n +
          '</div><div class="vi">' +
          V[i] +
          "</div>",
      );
      b.style.animationDelay = i * 0.18 + "s";
      b.onclick = function () {
        ps.forEach(function (x) {
          x.classList.remove("on");
        });
        b.classList.add("on");
        var z = "星期" + n;
        var bx = popup(
          '<div class="zh" style="font-size:190px;color:' +
            C[i] +
            '">' +
            z +
            '</div><div class="py" style="font-size:64px">Xīngqī' +
            (i === 1 ? "’" : "") +
            P[i] +
            '</div><div class="vi" style="font-size:40px">' +
            V[i] +
            '</div><div class="hint">今天' +
            z +
            "。明天星期" +
            N[(i + 1) % 7] +
            "。</div>",
        );
        if (find(z)) {
          bx.appendChild(
            btn(
              "Nghe",
              "sound",
              function () {
                say(z);
              },
              "pri",
            ),
          );
          say(z);
        }
      };
      book.appendChild(b);
      ps.push(b);
    });
    add(
      root,
      el("div", "hint", "Cuốn lịch tuần: bấm vào một ngày"),
      book,
      btn(
        "Đố vui: hôm nay thứ mấy?",
        "target",
        function () {
          var i = (Math.random() * 7) | 0;
          var bx = popup(
            '<div class="big">Ngày được tô là thứ mấy?</div><div class="pickday" style="background:' +
              C[i] +
              '">' +
              V[i] +
              "</div>",
          );
          var a = el("div", "zh hide", "星期" + N[i]);
          a.style.fontSize = "120px";
          add(
            bx,
            btn(
              "Đáp án",
              "eye",
              function () {
                a.classList.remove("hide");
                say("星期" + N[i]);
              },
              "pri",
            ),
            a,
          );
        },
        "pri",
      ),
    );
  };

  /* ---------- 6 trò chơi ---------- */
  function pool() {
    return L.pool || L.words;
  }
  function wsay(w) {
    if (w.c) play(w.track || L.track, w.c[0], w.c[1]);
  }
  function three(ws, t, n) {
    return shuffle(
      shuffle(
        ws.filter(function (w) {
          return w.zh !== t.zh && w.vi !== t.vi;
        }),
      )
        .slice(0, (n || 3) - 1)
        .concat([t]),
    );
  }
  function clue(t) {
    var c = el("button", "clue card");
    var v = vis(t.img);
    v.style.cssText = "width:150px;height:130px";
    add(c, v);
    c.insertAdjacentHTML(
      "beforeend",
      '<div class="vi" style="visibility:visible">' + t.vi + "</div>",
    );
    var s = el("img", "");
    s.src = XGI("sound") + "";
    s.style.width = "54px";
    c.appendChild(s);
    c.onclick = function () {
      wsay(t);
    };
    return c;
  }
  function finish(root, msg, again) {
    var b = popup(
      '<div class="txtv" style="font-size:80px">' +
        msg +
        '</div><img src="' +
        XGI("trophy") + '" style="width:280px">',
    );
    add(
      b,
      btn(
        "Chơi lại",
        "redo",
        function () {
          closePop();
          again();
        },
        "pri",
      ),
    );
    confetti(40);
    fx("excellent");
  }
  /* 1. nhảy đập gạch */
  G.jump = function (root) {
    var ws = shuffle(pool()),
      k = 0,
      N = 6,
      busy = false,
      world,
      hero,
      t;
    function start() {
      k = 0;
      draw();
      fx("ready");
    }
    function draw() {
      root.innerHTML = "";
      busy = false;
      var target = ws[k % ws.length];
      world = el("div", "jumpworld");
      var prog = el("div", "prog");
      for (var i = 0; i < N; i++)
        prog.appendChild(img("star", i < k ? "" : "dim"));
      var blocks = three(pool(), target);
      blocks.forEach(function (w, i) {
        var b = el("button", "brick", '<span class="zh">' + w.zh + "</span>");
        b.style.left = 330 + i * 340 + "px";
        b.onclick = function () {
          if (busy) return;
          busy = true;
          hero.style.left = 330 + i * 340 + 50 + "px";
          setTimeout(function () {
            hero.classList.add("hop");
            tone(520, 0, 0.15);
            setTimeout(function () {
              fx("hit");
              if (w.zh === target.zh) {
                b.classList.add("open");
                var coin = img("star", "coin");
                b.appendChild(coin);
                wsay(w);
                tone(990, 0.05, 0.25);
                setTimeout(function () {
                  k++;
                  if (k >= N) {
                    good();
                    finish(root, "Về đích rồi!", start);
                  } else draw();
                }, 1500);
              } else {
                b.classList.add("shake");
                bad();
                setTimeout(function () {
                  b.classList.remove("shake");
                  hero.classList.remove("hop");
                  busy = false;
                }, 600);
              }
            }, 330);
          }, 450);
        };
        world.appendChild(b);
      });
      hero = img("kid", "hero");
      world.appendChild(hero);
      world.appendChild(img("flag", "goalflag"));
      var cl = clue(target);
      cl.classList.add("wc");
      add(world, cl, prog);
      add(root, world);
      t = setTimeout(function () {
        wsay(target);
      }, 300);
    }
    start();
    return {
      leave: function () {
        clearTimeout(t);
        stop();
      },
    };
  };
  /* 2. đoàn tàu nối toa */
  G.train = function (root) {
    var list = shuffle(L.sents),
      k = 0;
    function draw() {
      root.innerHTML = "";
      var s = list[k % list.length],
        need = s.parts.slice();
      var head = el(
        "div",
        "card ask",
        '<div class="vi" style="visibility:visible;font-size:40px">' +
          s.vi +
          '</div><div class="hint">Nối toa tàu thành câu đúng</div>',
      );
      var track = el("div", "track");
      var loco = img("train", "loco");
      add(track, loco);
      var cars = el("div", "row");
      cars.style.marginTop = "20px";
      shuffle(s.parts).forEach(function (p) {
        var b = el(
          "button",
          "car",
          '<span class="zh">' + p + "</span><i></i><i></i>",
        );
        b.onclick = function () {
          if (b.parentNode !== cars) return;
          if (p === need[0]) {
            need.shift();
            track.appendChild(b);
            b.classList.add("pop");
            tone(400 + track.children.length * 60, 0, 0.18);
            if (!need.length) {
              track.classList.add("go");
              fx("excellent");
              good();
              say(s.parts.join(""));
              setTimeout(function () {
                k++;
                draw();
              }, 3600);
            }
          } else {
            b.classList.add("shake");
            bad();
            setTimeout(function () {
              b.classList.remove("shake");
            }, 450);
          }
        };
        cars.appendChild(b);
      });
      var ans = el("div", "hint hide", s.zh);
      add(
        root,
        head,
        track,
        cars,
        btn("Đáp án", "eye", function () {
          ans.classList.remove("hide");
        }),
        ans,
      );
    }
    draw();
    return { leave: stop };
  };
  /* 3. xe buýt qua cầu */
  G.bridge = function (root) {
    var ws = shuffle(pool()),
      k = 0,
      N = 5,
      t;
    var world, bus, planks, q;
    function start() {
      k = 0;
      root.innerHTML = "";
      world = el(
        "div",
        "bridgeworld",
        '<div class="cliff l"></div><div class="cliff r"></div><div class="water"></div>',
      );
      planks = el("div", "planks");
      for (var i = 0; i < N; i++) planks.appendChild(el("i"));
      bus = el(
        "div",
        "bus",
        '<img src="' + XGI("kid") + '"><div class="body"></div><b></b><b></b>',
      );
      q = el("div", "bq");
      add(world, planks, bus, q);
      add(root, world);
      fx("ready");
      ask();
    }
    function ask() {
      var target = ws[((k + Math.random() * ws.length) | 0) % ws.length];
      q.innerHTML = "";
      var cl = clue(target);
      var row = el("div", "row");
      three(pool(), target).forEach(function (w) {
        var b = el("button", "opt txt", '<span class="zh">' + w.zh + "</span>");
        b.onclick = function () {
          if (w.zh === target.zh) {
            planks.children[k].classList.add("on");
            k++;
            fx("hit");
            tone(500 + k * 80, 0, 0.2);
            wsay(w);
            if (k >= N) {
              q.innerHTML = "";
              bus.classList.add("drive");
              t = setTimeout(function () {
                good();
                finish(root, "Xe đã qua cầu!", start);
              }, 3200);
            } else t = setTimeout(ask, 900);
          } else {
            b.classList.add("wrong");
            bad();
          }
        };
        row.appendChild(b);
      });
      add(q, cl, row);
      t = setTimeout(function () {
        wsay(target);
      }, 250);
    }
    start();
    return {
      leave: function () {
        clearTimeout(t);
        stop();
      },
    };
  };
  /* 4. đào vàng */
  G.gold = function (root) {
    var score, left, target, t;
    function start() {
      score = 0;
      draw();
      fx("ready");
    }
    function draw() {
      root.innerHTML = "";
      var ws = shuffle(pool()).slice(0, 6),
        todo = ws.slice();
      var mine = el("div", "mine");
      var cart = el("div", "cart", '<div class="in"></div>');
      var claw = el("div", "claw", "<i></i>");
      var cl = el("div", "cq");
      var P = [
        [8, 48],
        [25, 70],
        [43, 44],
        [58, 72],
        [74, 48],
        [86, 72],
      ];
      var nug = shuffle(ws).map(function (w, i) {
        var b = el("button", "nugget", '<span class="zh">' + w.zh + "</span>");
        b.style.left = P[i][0] + "%";
        b.style.top = P[i][1] + "%";
        b.onclick = function () {
          claw.style.left = b.style.left;
          claw.style.height = b.style.top;
          t = setTimeout(function () {
            if (w.zh === target.zh) {
              b.classList.add("mined");
              fx("hit");
              wsay(w);
              score++;
              cart.firstChild.appendChild(img("star"));
              todo.splice(todo.indexOf(w), 1);
              claw.style.height = "6%";
              if (!todo.length) {
                good();
                finish(root, "Đào được cả mỏ vàng!", start);
              } else t = setTimeout(next, 1400);
            } else {
              b.classList.add("shake");
              bad();
              claw.style.height = "6%";
              setTimeout(function () {
                b.classList.remove("shake");
              }, 500);
            }
          }, 550);
        };
        mine.appendChild(b);
        return b;
      });
      function next() {
        target = todo[(Math.random() * todo.length) | 0];
        cl.innerHTML = "";
        cl.appendChild(clue(target));
        wsay(target);
      }
      add(mine, claw, cart, cl);
      add(root, mine);
      next();
    }
    start();
    return {
      leave: function () {
        clearTimeout(t);
        stop();
      },
    };
  };
  /* 5. bắn bóng bay: giữ từ app.js */
  /* 6. vòng quay nhiệm vụ */
  G.wheel = function (root) {
    var ws = shuffle(pool()).slice(0, 8),
      n = ws.length,
      cols = ["#ffd1d9", "#fff0b8", "#d3f0dc", "#d6ebfc", "#eaddf8"];
    var TASK = [
      ["Đọc to 3 lần", "talk"],
      ["Đặt một câu", "pen"],
      ["Nói nghĩa tiếng Việt", "book"],
      ["Làm động tác, bạn đoán", "heart"],
      ["Hỏi bạn một câu có từ này", "talk"],
      ["Viết chữ lên bảng", "pen"],
    ];
    var wh = el("div", "wheel");
    wh.style.background =
      "conic-gradient(" +
      ws
        .map(function (w, i) {
          return (
            cols[i % 5] +
            " " +
            (i * 360) / n +
            "deg " +
            ((i + 1) * 360) / n +
            "deg"
          );
        })
        .join(",") +
      ")";
    ws.forEach(function (w, i) {
      var s = el("span", "nopyin", w.zh); if (w.zh.length > 4) s.style.fontSize = (w.zh.length > 8 ? 19 : w.zh.length > 5 ? 26 : 32) + "px";
      s.style.transform =
        "rotate(" +
        (((i + 0.5) * 360) / n - 90) +
        "deg) translate(150px,-28px)";
      wh.appendChild(s);
    });
    var rot = 0,
      out = el("div", "card wout"),
      busy = false,
      t;
    out.innerHTML =
      '<div class="big">Quay để nhận từ và nhiệm vụ</div><div class="vi">Mỗi bạn quay một lần, làm đúng được 1 sao</div>';
    var l = el("div", "");
    l.style.cssText = "display:flex;flex-direction:column;align-items:center";
    add(l, el("div", "pin", ""), wh);
    var r = el("div", "row");
    r.style.gap = "60px";
    add(r, l, out);
    add(
      root,
      r,
      btn(
        "Quay",
        "wheel",
        function () {
          if (busy) return;
          busy = true;
          var k = (Math.random() * n) | 0,
            task = TASK[(Math.random() * TASK.length) | 0];
          rot +=
            1800 + ((360 - ((k + 0.5) * 360) / n - (rot % 360) + 360) % 360);
          wh.style.transform = "rotate(" + rot + "deg)";
          out.innerHTML = '<div class="big">…</div>';
          t = setTimeout(function () {
            var w = ws[k];
            out.innerHTML =
              '<div class="task">' +
              task[0] +
              '</div><div class="zh" style="font-size:120px">' +
              w.zh +
              '</div><div class="py" style="font-size:40px">' +
              w.py +
              "</div>";
            var ex = (L.ex && L.ex[w.zh]) || [];
            var a = el("div", "hide", ex.length ? tri(ex[0]) : tri(w));
            var row = el("div", "row");
            add(
              row,
              btn("Đáp án mẫu", "eye", function () {
                a.classList.remove("hide");
              }),
              btn("Làm được!", "star", good, "grn"),
            );
            add(out, row, a);
            wsay(w);
            busy = false;
          }, 3600);
        },
        "pri",
      ),
    );
    return {
      leave: function () {
        clearTimeout(t);
        stop();
      },
    };
  };
  Y.GAMES.length = 0;
  [
    ["jump", "Nhảy đập gạch", "flag", "Đập đúng viên gạch chữ"],
    ["train", "Đoàn tàu nối toa", "train", "Ghép từ thành câu"],
    ["bridge", "Xe buýt qua cầu", "gift", "Trả lời để bắc cầu"],
    ["gold", "Đi đào vàng", "medal", "Tìm đúng cục vàng"],
    ["balloon", "Bắn bóng bay", "balloon", "Nghe và bấm đúng bóng"],
    ["wheel", "Vòng quay nhiệm vụ", "wheel", "Đọc từ, đặt câu, đố bạn"],
  ].forEach(function (g) {
    Y.GAMES.push(g);
  });

  /* ---------- đáp án ẩn cho bài luyện ---------- */
  function $$(s, r) {
    return [].slice.call((r || document).querySelectorAll(s));
  }
  function T(e) {
    return plain(e).trim();
  }
  function show(zh, py) {
    var bx = popup('<div class="big">Đáp án gợi ý</div>');
    bx.insertAdjacentHTML(
      "beforeend",
      '<div class="zh" style="font-size:66px;max-width:1300px">' +
        zh +
        "</div>" +
        (py ? '<div class="py" style="font-size:34px">' + py + "</div>" : ""),
    );
    if (find(zh))
      bx.appendChild(
        btn(
          "Nghe",
          "sound",
          function () {
            say(zh);
          },
          "pri",
        ),
      );
  }
  function sample(s) {
    var p = (s || "").split("|");
    show(p[0], p[1]);
  }
  var ANSWER = {
    pick: function (root, d) {
      var on = $$(".dots .dot", root).findIndex(function (b) {
        return b.classList.contains("on");
      });
      var q = d.qs[Math.max(0, on)];
      var o = $$(".opts .opt", root)[q.a];
      if (o) o.classList.add("right");
    },
    match: function (root) {
      Y.silent(true);
      var h = root.querySelector(".match");
      if (!h) return;
      var A = $$(".col", h);
      $$(".mi", A[0]).forEach(function (b) {
        if (b.classList.contains("done")) return;
        b.click();
        $$(".mi", A[1]).forEach(function (r) {
          if (b.classList.contains("sel")) r.click();
        });
      });
      Y.silent(false);
      $$(".mi", h).forEach(function (b) {
        b.classList.remove("shake");
      });
    },
    pyfind: function (root, d) {
      var z = T(root.querySelector(".big .zh"));
      var q = d.qs.filter(function (x) {
        return x[0] === z;
      })[0];
      if (q)
        $$(".cell", root).forEach(function (c) {
          if (q[1].indexOf(T(c)) >= 0) c.classList.add("ok");
        });
    },
    maze: function (root, d) {
      var c = $$(".cell", root);
      d.path.forEach(function (p) {
        c[p[0] * d.cols + p[1]].classList.add("ok");
      });
    },
    code: function (root, d) {
      var rows = $$(".row", root).filter(function (r) {
        return r.querySelector(".opt");
      });
      d.qs.forEach(function (q, i) {
        $$(".opt", rows[i])[q.a].classList.add("right");
      });
    },
    tally: function (root, d) {
      var s = d.rows.join("");
      $$(".dot", root).forEach(function (b, i) {
        b.textContent = s.split(d.asks[i][1]).length - 1;
        b.classList.add("ok");
      });
    },
    table: function (root, d) {
      $$("td", root).forEach(function (c) {
        c.innerHTML = d.ans[c.dataset.r][c.dataset.c]
          ? '<img src="' + XGI("star") + '">'
          : "";
        c.style.background = "";
      });
    },
    popcorn: function (root) {
      var w = root.querySelector(".card.vis .zh");
      if (w) {
        var z = T(w);
        show(z, PY[z]);
      }
    },
    sort: function (root, d) {
      if (
        d.items.some(function (x) {
          return x[2] < 0;
        })
      ) {
        sample(
          "我家有米饭和牛奶。我家没有狗。|Wǒ jiā yǒu mǐfàn hé niúnǎi. Wǒ jiā méiyǒu gǒu.",
        );
        return;
      }
      var bins = $$(".card", root).filter(function (c) {
        return !c.classList.contains("wcard");
      });
      Y.silent(true);
      $$(".wcard", root).forEach(function (b) {
        if (b.parentNode.parentNode.classList.contains("card")) return;
        var z = T(b.querySelector(".zh"));
        var it = d.items.filter(function (x) {
          return x[1] === z;
        })[0];
        b.click();
        bins[it[2]].click();
      });
      Y.silent(false);
    },
    shop: function (root) {
      var need = $$("[data-x]", root).map(function (x) {
        return x.getAttribute("data-x");
      });
      var src = {
        鱼: "fish",
        水: "water",
        牛奶: "milk",
        面条: "noodle",
        蛋糕: "cake",
        比萨: "pizza",
      };
      Y.silent(true);
      $$(".grid .wcard", root).forEach(function (b) {
        var s = b.querySelector("img").getAttribute("src");
        if (
          need.some(function (n) {
            return src[n] && s === XGI(src[n]);
          })
        )
          b.click();
      });
      Y.silent(false);
    },
    wsearch: function (root, d) {
      d.words.forEach(function (w, i) {
        var t = $$(".opt", root)[i];
        if (t) t.classList.add("right");
      });
    },
    count: function (root) {
      var n = root.querySelector(".card.row").querySelectorAll("img").length;
      var b = $$(".dot", root)[n - 1];
      b.classList.add("ok");
    },
    tree: function (root, d) {
      show(
        d.sents
          .map(function (s) {
            return s[0];
          })
          .join("　"),
        d.sents
          .map(function (s) {
            return s[1];
          })
          .join(" / "),
      );
    },
    pairs: function (root) {
      Y.silent(true);
      $$(".flip", root).forEach(function (f) {
        f.classList.add("on", "ok");
      });
      Y.silent(false);
    },
    clock: function (root, d) {
      var lab = root.querySelector(".big"),
        on = $$(".dots .dot", root).findIndex(function (b) {
          return b.classList.contains("on");
        });
      var t = d.times[on].split(":");
      var v = root.querySelector(".vis");
      var f = vis("clock:" + d.times[on]);
      v.innerHTML = f.innerHTML;
      lab.textContent = t[0] + " : " + t[1];
    },
    numhunt: function (root) {
      var z = T(root.querySelector(".zh"));
      var N = "一二三四五六七八九";
      var m = z.split("十");
      var n =
        z.indexOf("十") < 0
          ? N.indexOf(z) + 1
          : (m[0] ? N.indexOf(m[0]) + 1 : 1) * 10 +
            (m[1] ? N.indexOf(m[1]) + 1 : 0);
      $$(".cell", root)[n - 1].classList.add("on");
    },
    speak: function (root, d) {
      var h = d.cards
        .map(function (c) {
          var k = Object.keys(L.ans).filter(function (a) {
            return c.zh.indexOf(a) === 0;
          })[0];
          if (!k) return "";
          var p = L.ans[k].split("|");
          return (
            '<div class="ansrow"><img src="' +
            XGI(c.img.replace(/:.*/, "")) + '" onerror="this.remove()"><div><div class="zh">' +
            p[0] +
            '</div><div class="py">' +
            p[1] +
            "</div></div></div>"
          );
        })
        .join("");
      popup(
        '<div class="big">Đáp án gợi ý</div><div class="ansgrid">' +
          h +
          "</div>",
      );
    },
    draw: function () {
      sample(L.drawans);
    },
    survey: function () {
      sample("我有一个哥哥，没有妹妹。|Wǒ yǒu yí ge gēge, méiyǒu mèimei.");
    },
    diary: function () {
      sample(
        "我早上六点起床，七点去学校。|Wǒ zǎoshang liù diǎn qǐchuáng, qī diǎn qù xuéxiào.",
      );
    },
    monopoly: function (root) {
      var z =
        (root.querySelector(".hint") && T(root.querySelector(".hint"))) || "";
      var A = {
        你叫什么: "我叫月月。|Wǒ jiào Yuèyue.",
        认识你很高兴: "认识你很高兴！|Rènshi nǐ hěn gāoxìng!",
        你认识成龙吗: "认识。|Rènshi.",
        成龙是哪国人: "中国人。|Zhōngguó rén.",
        你是哪国人: "我是越南人。|Wǒ shì Yuènán rén.",
        你家有几口人: "我家有四口人。|Wǒ jiā yǒu sì kǒu rén.",
        你有哥哥吗: "没有。|Méiyǒu.",
        你有几个姐姐: "我有一个姐姐。|Wǒ yǒu yí ge jiějie.",
        两个妹妹: "两个妹妹。|Liǎng ge mèimei.",
        两妹: "两个妹妹。|Liǎng ge mèimei.",
        好朋友: "我好朋友叫星星。|Wǒ hǎo péngyou jiào Xīngxing.",
        老师叫什么: "我的老师叫王老师。|Wǒ de lǎoshī jiào Wáng lǎoshī.",
        你好: "你好！|Nǐ hǎo!",
        再见: "再见！|Zàijiàn!",
        十: "一、二、三、四、五、六、七、八、九、十。|yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí.",
      };
      if (z.indexOf("两") >= 0 || z.indexOf("em gái") >= 0) {
        sample("两个妹妹。|Liǎng ge mèimei.");
        return;
      }
      for (var k in A)
        if (z.indexOf(k) >= 0) {
          sample(A[k]);
          return;
        }
      popup('<div class="big">Đổ xúc xắc trước, rồi bấm Đáp án</div>');
    },
    bingo: function () {
      popup(
        '<div class="big">Cô đọc từng pinyin trên bảng theo thứ tự bất kì.<br>Đủ một hàng 5 ô là BINGO.</div>',
      );
    },
    bomb: function (root) {
      var w = root.querySelector(".card .zh");
      if (w) {
        var z = T(w);
        show(z, PY[z]);
      } else popup('<div class="big">Rút thẻ trước, rồi bấm Đáp án</div>');
    },
    eraser: function (root) {
      var c = root.querySelector(".cell.on");
      if (c) {
        var z = T(c);
        show(z, PY[z]);
      } else popup('<div class="big">Ném tẩy trước, rồi bấm Đáp án</div>');
    },
    trace: function (root, d) {
      var on = $$(".dots .dot", root).findIndex(function (b) {
        return b.classList.contains("on");
      });
      var ch = d.chars[on],
        w = (L.words || []).filter(function (x) {
          return x.zh === ch;
        })[0];
      if (w && w.gifs && w.gifs.length) {
        var bx = popup('<div class="big">Cách viết</div>');
        var i = el("img");
        i.src = w.gifs[0] + "?" + Date.now();
        i.style.cssText =
          "width:460px;height:460px;background:#fff;border-radius:30px";
        bx.appendChild(i);
      } else show(ch, PY[ch]);
    },
    hands: function (root) {
      var b = $$(".btn", root).filter(function (x) {
        return /Xem/.test(x.textContent);
      })[0];
      if (b) b.click();
    },
    peek: function (root) {
      $$(".cover9 button", root).forEach(function (b) {
        b.classList.add("gone");
      });
    },
    guess: function (root) {
      var b = $$(".btn", root).filter(function (x) {
        return /Lật/.test(x.textContent);
      })[0];
      if (b) {
        Y.silent(true);
        b.click();
        Y.silent(false);
      }
    },
    color: function (root) {
      $$("path[data-i]", root).forEach(function (p) {
        var i = +p.getAttribute("data-i");
        p.setAttribute(
          "fill",
          [
            "#ff6b6b",
            "#ffd23f",
            "#ff6b6b",
            "#ffd23f",
            "#4caf50",
            "#4caf50",
            "#4aa3ff",
          ][i],
        );
      });
    },
  };
  Y.answer = ANSWER;
};
