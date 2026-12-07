/* XING.G 幸福夜市: hội chợ đêm Đài Loan bản web, vừa chơi vừa học tiếng Trung.
   6 gian trò chơi (撈字魚, 聲調射氣球, 套字圈, 九宮格, 夾字機, 戳戳樂), 3 quầy làm thêm luyện nghe gọi món,
   ví xu, sổ sưu tầm 50 thẻ Đài Loan. Không cần tài khoản, lưu trên máy (localStorage). */
(function () {
  "use strict";
  var SEC = document.getElementById("yeshi");
  if (!SEC) return;
  var root = SEC.querySelector(".ys-root");
  var D = null, KEY = "xingg-ys", ST, view = "hub", timers = [], raf = 0;

  /* ---------- tiện ích ---------- */
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; if (raf) cancelAnimationFrame(raf); raf = 0; try { speechSynthesis.cancel(); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  ST = load() || { coins: 60, cards: {}, best: {}, served: 0, py: true, rate: 0.9, day: "" };
  if (ST.py == null) ST.py = true;
  if (!ST.rate) ST.rate = 0.9;

  /* ---------- giọng đọc zh-TW ---------- */
  var VOICE = null;
  function pv() { if (!("speechSynthesis" in window)) return; var vs = speechSynthesis.getVoices(); VOICE = vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] || vs.filter(function (v) { return /zh[-_](HK|Hant)/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null; }
  if ("speechSynthesis" in window) { pv(); try { speechSynthesis.addEventListener("voiceschanged", pv); } catch (e) {} }
  function say(t, rate, done) {
    if (!("speechSynthesis" in window)) { if (done) later(done, 800); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; if (VOICE) u.voice = VOICE;
      u.rate = rate || ST.rate;
      if (done) { var fired = false; var f = function () { if (!fired) { fired = true; done(); } }; u.onend = f; u.onerror = f; later(f, 1200 + t.length * 450); }
      speechSynthesis.speak(u);
    } catch (e) { if (done) done(); }
  }

  /* ---------- CSS riêng (gói trong file để luôn khớp phiên bản) ---------- */
  function css() {
    if (document.getElementById("ys-css")) return;
    var s = document.createElement("style"); s.id = "ys-css";
    s.textContent = [
      ".ys-root{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;--ys-night:#14102a;--ys-night2:#2a1b47;--ys-gold:#ffcf4a;--ys-red:#d63a3a;--ys-teal:#1f9e8f}",
      ".ys-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:8px 10px;position:sticky;top:64px;z-index:5}",
      ".ys-chip{display:inline-flex;align-items:center;gap:6px;font-weight:700;padding:6px 10px;border-radius:999px;background:var(--jade-soft);color:var(--ink);font-size:14px}",
      ".ys-chip b{font-variant-numeric:tabular-nums}",
      ".ys-bar .sp{flex:1}",
      ".ys-btn{appearance:none;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:8px 12px;font:inherit;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}",
      ".ys-btn:hover{border-color:var(--brand)}",
      ".ys-btn.pri{background:var(--brand);color:var(--on-brand);border-color:var(--brand)}",
      ".ys-btn.big{padding:12px 20px;font-size:17px;border-radius:12px}",
      ".ys-btn:disabled{opacity:.45;cursor:not-allowed}",
      ".ys-tog{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted);cursor:pointer}",
      /* đường phố đêm */
      ".ys-street{position:relative;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,var(--ys-night) 0%,var(--ys-night2) 60%,#3b2350 100%);padding:58px 14px 18px;color:#fff}",
      ".ys-lights{position:absolute;left:0;right:0;top:14px;height:30px;pointer-events:none}",
      ".ys-lights svg{width:100%;height:30px}",
      ".ys-lights circle{animation:ysTw 1.6s infinite alternate}",
      ".ys-lights circle:nth-child(3n){animation-delay:.5s}.ys-lights circle:nth-child(3n+1){animation-delay:1s}",
      "@keyframes ysTw{from{opacity:.35}to{opacity:1}}",
      ".ys-title{display:flex;align-items:center;gap:12px;margin:0 0 14px}",
      ".ys-title .hz{font-family:var(--f-han);font-size:clamp(28px,6vw,44px);font-weight:900;color:var(--ys-gold);text-shadow:0 0 14px rgba(255,190,60,.55);letter-spacing:2px}",
      ".ys-title small{display:block;color:#d9cdf3;font-size:13px}",
      ".ys-title img{width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,.4))}",
      ".ys-bubble{background:#fff;color:#2a1b47;border-radius:12px;padding:8px 12px;font-size:14px;position:relative;max-width:420px}",
      ".ys-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:12px}",
      ".ys-stall{position:relative;background:#251a3d;border-radius:14px;overflow:hidden;cursor:pointer;border:0;color:#fff;text-align:left;padding:0;font:inherit;transition:transform .15s,box-shadow .15s;box-shadow:0 4px 0 rgba(0,0,0,.35)}",
      ".ys-stall:hover,.ys-stall:focus-visible{transform:translateY(-3px);box-shadow:0 8px 18px rgba(255,190,60,.25)}",
      ".ys-awn{height:22px;background:repeating-linear-gradient(90deg,var(--c1) 0 18px,#fff 18px 36px);position:relative}",
      ".ys-awn:after{content:'';position:absolute;left:0;right:0;bottom:-8px;height:8px;background:radial-gradient(circle at 9px 0,var(--c1) 8px,transparent 8.5px) 0 0/36px 8px repeat-x,radial-gradient(circle at 27px 0,#fff 8px,transparent 8.5px) 0 0/36px 8px repeat-x}",
      ".ys-stall .in{padding:16px 12px 12px;display:grid;gap:4px}",
      ".ys-stall .em{font-size:34px;line-height:1}",
      ".ys-stall .sg{font-family:var(--f-han);font-size:21px;font-weight:800;color:var(--ys-gold)}",
      ".ys-stall .py{font-size:12px;color:#c9bde6}",
      ".ys-stall .vi{font-size:13px;color:#eee}",
      ".ys-stall .pr{position:absolute;top:30px;right:8px;background:var(--ys-gold);color:#3a2400;font-weight:800;font-size:12px;border-radius:999px;padding:2px 8px}",
      ".ys-stall .pr.job{background:#4ade80;color:#06301a}",
      ".ys-sub{font-weight:800;margin:16px 0 8px;color:#ffe9a8;font-size:15px}",
      /* sân chơi */
      ".ys-stage{grid-template-columns:minmax(0,1fr);background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;display:grid;gap:12px}",
      ".ys-head{display:flex;flex-wrap:wrap;align-items:center;gap:10px}",
      ".ys-head h3{margin:0;font-family:var(--f-han);font-size:24px}",
      ".ys-head .vi{color:var(--muted);font-size:14px}",
      ".ys-howto{background:var(--jade-soft);border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.55}",
      ".ys-task{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff7e0;color:#3a2400;border:2px dashed #e7b23a;border-radius:12px;padding:10px 12px;font-size:16px}",
      "[data-theme=dark] .ys-task,html.dark .ys-task{background:#3a2e12;color:#ffe9a8}",
      ".ys-task .tg{font-family:var(--f-han);font-size:26px;font-weight:800}",
      ".ys-task .sp{flex:1}",
      ".ys-say{border:0;background:var(--brand);color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;flex:none}",
      ".ys-hud{display:flex;gap:8px;flex-wrap:wrap;font-weight:700;font-size:14px}",
      ".ys-hud span{background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:4px 10px}",
      ".ys-hz{font-family:var(--f-han)}",
      ".ys-pyl{display:block;font-size:11px;opacity:.85;font-family:var(--f-body)}",
      /* 撈字魚 */
      ".ys-pond{position:relative;height:min(62vh,420px);border-radius:50% / 22%;background:radial-gradient(ellipse at 50% 40%,#5fd0e6,#1d7fa6 70%,#145a7a);overflow:hidden;cursor:crosshair;touch-action:manipulation;border:8px solid #f2f2f2;box-shadow:inset 0 0 40px rgba(0,0,0,.35)}",
      ".ys-fish{position:absolute;left:0;top:0;display:flex;align-items:center;gap:2px;padding:4px 8px 4px 4px;border-radius:999px;background:rgba(255,255,255,.85);color:#1b2a3a;font-weight:800;user-select:none;cursor:pointer;will-change:transform;font-family:var(--f-han);font-size:18px;white-space:nowrap}",
      ".ys-fish .f{font-size:26px;display:inline-block}",
      ".ys-fish.l .f{transform:scaleX(-1)}",
      ".ys-fish.got{transition:opacity .5s,transform .5s;opacity:0}",
      ".ys-fish.no{animation:ysShake .35s}",
      "@keyframes ysShake{25%{margin-left:-6px}75%{margin-left:6px}}",
      ".ys-nets{letter-spacing:2px}",
      /* bóng bay */
      ".ys-wall{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:16px 10px 70px;border-radius:14px;background:repeating-linear-gradient(0deg,#6b3b1f 0 4px,#7d4726 4px 40px);min-height:260px}",
      ".ys-bal{position:relative;border:0;background:none;cursor:pointer;display:grid;place-items:center;padding:0;font:inherit;animation:ysBob 2.4s ease-in-out infinite}",
      ".ys-bal:nth-child(2n){animation-delay:.6s}.ys-bal:nth-child(3n){animation-delay:1.1s}",
      "@keyframes ysBob{50%{transform:translateY(-8px)}}",
      ".ys-bal .b{width:min(78px,19vw);height:min(94px,23vw);border-radius:50% 50% 48% 48%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:clamp(15px,4vw,20px);box-shadow:inset -8px -10px 0 rgba(0,0,0,.15),inset 6px 6px 0 rgba(255,255,255,.25)}",
      ".ys-bal .s{width:2px;height:22px;background:#eee}",
      ".ys-bal.pop .b{animation:ysPop .3s forwards}",
      "@keyframes ysPop{to{transform:scale(1.6);opacity:0}}",
      ".ys-bal.bad .b{filter:grayscale(1);opacity:.5}",
      ".ys-dart{position:absolute;left:50%;bottom:8px;font-size:30px;transition:left .25s ease-out,bottom .25s ease-out,transform .25s;pointer-events:none}",
      /* ném vòng */
      ".ys-board{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px;border-radius:14px;background:#1f5d3a;user-select:none;touch-action:manipulation}",
      ".ys-cell{aspect-ratio:1;border-radius:12px;background:rgba(255,255,255,.12);display:grid;place-items:center;align-content:center;color:#fff;text-align:center;gap:2px}",
      ".ys-cell .em{font-size:clamp(26px,7vw,40px);line-height:1}",
      ".ys-cell .hz{font-family:var(--f-han);font-weight:800;font-size:clamp(13px,3.6vw,18px)}",
      ".ys-cell.won{background:rgba(255,207,74,.55)}",
      ".ys-cell.gone{opacity:.25}",
      ".ys-aimx,.ys-aimy{position:absolute;background:rgba(255,80,80,.85);pointer-events:none;border-radius:3px}",
      ".ys-aimx{top:0;bottom:0;width:4px}",
      ".ys-aimy{left:0;right:0;height:4px}",
      ".ys-ring{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border:6px solid #ffcf4a;border-radius:50%;pointer-events:none;transition:left .45s ease-out,top .45s ease-out,transform .45s;box-shadow:0 0 0 2px #a8740e}",
      /* 九宮格 */
      ".ys-nine{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px;border-radius:16px;background:#0f3b6e;max-width:420px;margin:0 auto;width:100%}",
      ".ys-pan{aspect-ratio:1;border-radius:10px;background:#f5f5f5;display:grid;place-items:center;align-content:center;font-family:var(--f-han);font-weight:800;font-size:clamp(20px,6vw,30px);color:#0f3b6e;position:relative;transition:transform .3s,opacity .3s;text-align:center}",
      ".ys-pan .n{position:absolute;top:4px;left:7px;font-size:12px;color:#d63a3a;font-family:var(--f-body)}",
      ".ys-pan.hot{outline:5px solid #ffcf4a;box-shadow:0 0 18px #ffcf4a}",
      ".ys-pan.down{transform:rotateX(80deg);opacity:.25}",
      ".ys-pan.miss{animation:ysShake .35s}",
      /* máy gắp */
      ".ys-claw{position:relative;height:340px;border-radius:16px;background:linear-gradient(180deg,#ffd9ec,#ffb3d6);border:10px solid #e2558f;overflow:hidden;max-width:520px;width:100%;margin:0 auto;box-sizing:border-box}",
      ".ys-rail{position:absolute;left:0;right:0;top:0;height:10px;background:#8a2650}",
      ".ys-hook{position:absolute;top:10px;width:56px;margin-left:-28px;display:grid;justify-items:center;transition:top .7s ease-in}",
      ".ys-hook .w{width:3px;background:#555;height:var(--len,30px);transition:height .7s ease-in}",
      ".ys-hook .h{font-size:34px;line-height:1;margin-top:-4px}",
      ".ys-plush{position:absolute;bottom:8px;width:64px;margin-left:-32px;text-align:center;transition:bottom .7s ease-out}",
      ".ys-plush .em{font-size:40px;line-height:1}",
      ".ys-plush .hz{font-family:var(--f-han);font-weight:800;font-size:14px;background:#fff;border-radius:6px;padding:0 4px;color:#8a2650}",
      ".ys-ctl{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}",
      ".ys-ctl .ys-btn{min-width:64px;justify-content:center;font-size:20px;user-select:none;touch-action:none}",
      /* 戳戳樂 */
      ".ys-poke{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:12px;border-radius:16px;background:#c0392b;max-width:460px;margin:0 auto;width:100%}",
      ".ys-hole{aspect-ratio:1;border-radius:8px;border:0;background:radial-gradient(circle,#fff6d5 55%,#f3d27a 56%);cursor:pointer;font-size:clamp(16px,5vw,24px);display:grid;place-items:center;padding:0}",
      ".ys-hole:disabled{background:#7a231a;cursor:default}",
      ".ys-hole.r2{background:#5aa9e6}.ys-hole.r3{background:#f5b301}",
      ".ys-quiz{display:grid;gap:8px}",
      ".ys-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}",
      ".ys-opt{border:2px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:10px;font:inherit;cursor:pointer;text-align:center}",
      ".ys-opt .hz{font-family:var(--f-han);font-size:22px;font-weight:800;display:block}",
      ".ys-opt.ok{border-color:var(--ok);background:rgba(28,124,74,.12)}",
      ".ys-opt.no{border-color:var(--bad);background:rgba(179,38,30,.1)}",
      /* thẻ sưu tầm */
      ".ys-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}",
      ".ys-card{border:2px solid var(--line);border-radius:14px;padding:10px 8px;text-align:center;background:var(--surface);cursor:pointer;font:inherit;color:var(--ink);display:grid;gap:2px}",
      ".ys-card .em{font-size:34px}",
      ".ys-card .hz{font-family:var(--f-han);font-weight:800;font-size:17px}",
      ".ys-card .py{font-size:11px;color:var(--muted)}",
      ".ys-card.r2{border-color:#5aa9e6;box-shadow:0 0 0 2px rgba(90,169,230,.25)}",
      ".ys-card.r3{border-color:#f5b301;box-shadow:0 0 0 3px rgba(245,179,1,.3);background:linear-gradient(160deg,var(--surface),rgba(245,179,1,.12))}",
      ".ys-card.lock{filter:grayscale(1);opacity:.4;cursor:default}",
      ".ys-card .n{font-size:11px;color:var(--muted)}",
      ".ys-rar{font-size:11px;font-weight:800;border-radius:999px;padding:1px 8px;justify-self:center}",
      ".ys-rar.r1{background:#eee;color:#555}.ys-rar.r2{background:#d6ebfb;color:#1b5f93}.ys-rar.r3{background:#fff0c2;color:#8a6100}",
      /* làm thêm */
      ".ys-counter{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start;background:linear-gradient(180deg,#fff3e0,#ffe0b2);color:#3a2400;border-radius:14px;padding:12px}",
      "html.dark .ys-counter,[data-theme=dark] .ys-counter{background:linear-gradient(180deg,#3b2a14,#2d200f);color:#ffe9c4}",
      ".ys-cust{font-size:54px;line-height:1;text-align:center}",
      ".ys-cust small{display:block;font-size:12px}",
      ".ys-order{background:#fff;color:#222;border-radius:14px;padding:10px 12px;font-family:var(--f-han);font-size:18px;line-height:1.6;position:relative;min-height:48px}",
      ".ys-order.hide{color:transparent;text-shadow:0 0 9px rgba(0,0,0,.35);user-select:none}",
      ".ys-order .opy{display:block;font-family:var(--f-body);font-size:13px;color:#666}",
      ".ys-time{height:8px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}",
      ".ys-time i{display:block;height:100%;background:linear-gradient(90deg,#4ade80,#facc15,#ef4444);transform-origin:left;transition:transform .25s linear}",
      ".ys-grp{display:grid;gap:6px}",
      ".ys-grp h4{margin:0;font-size:14px;color:var(--muted)}",
      ".ys-ch{display:flex;flex-wrap:wrap;gap:6px}",
      ".ys-pill{border:2px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:6px 10px;font:inherit;cursor:pointer;display:grid;text-align:center;line-height:1.25}",
      ".ys-pill .hz{font-family:var(--f-han);font-weight:800;font-size:17px}",
      ".ys-pill small{font-size:11px;color:var(--muted)}",
      ".ys-pill[aria-pressed=true]{border-color:var(--brand);background:var(--jade-soft)}",
      ".ys-pill.ok{border-color:var(--ok)!important;background:rgba(28,124,74,.14)!important}",
      ".ys-pill.no{border-color:var(--bad)!important;background:rgba(179,38,30,.12)!important}",
      ".ys-pill.miss{border-style:dashed;border-color:var(--ok)!important}",
      /* hộp thoại kết quả */
      ".ys-modal{position:fixed;inset:0;z-index:2147482000;background:rgba(10,6,20,.6);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:16px;box-sizing:border-box}",
      ".ys-box{margin:auto;width:min(520px,100%);background:var(--surface);color:var(--ink);border-radius:18px;padding:18px;display:grid;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,.4)}",
      ".ys-box h3{margin:0;font-size:22px}",
      ".ys-big{font-size:40px;font-weight:900;color:var(--brand);text-align:center}",
      ".ys-learn{display:grid;gap:4px;max-height:260px;overflow:auto}",
      ".ys-learn div{display:flex;align-items:center;gap:8px;border-bottom:1px dashed var(--line);padding:4px 0;font-size:14px}",
      ".ys-learn .hz{font-family:var(--f-han);font-weight:800;font-size:18px;min-width:70px}",
      ".ys-learn button{border:0;background:none;cursor:pointer;font-size:16px}",
      ".ys-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}",
      ".ys-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2a1b47;color:#fff;border-radius:999px;padding:10px 18px;font-weight:700;z-index:2147482500;box-shadow:0 8px 24px rgba(0,0,0,.35);animation:ysUp .25s}",
      "@keyframes ysUp{from{transform:translate(-50%,20px);opacity:0}}",
      ".ys-fly{position:fixed;z-index:2147482600;font-weight:900;color:#e7a400;pointer-events:none;animation:ysFly .9s forwards;font-size:20px}",
      "@keyframes ysFly{to{transform:translateY(-60px);opacity:0}}",
      "@media (max-width:560px){.ys-counter{grid-template-columns:1fr}.ys-cust{display:flex;align-items:center;gap:10px;font-size:40px}.ys-bar{position:static;padding:6px 8px;gap:6px}.ys-bar .ys-btn{padding:6px 10px;font-size:13px}.ys-stage{padding:10px}.ys-board{gap:6px;padding:8px}.ys-wall{gap:6px;padding:12px 6px 64px}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ---------- ví xu ---------- */
  function coinsEl() { return root.querySelector("[data-coins]"); }
  function addCoins(n, at) {
    ST.coins = Math.max(0, ST.coins + n); save();
    var c = coinsEl(); if (c) c.textContent = ST.coins;
    if (at && n) { var r = at.getBoundingClientRect(); var f = document.createElement("div"); f.className = "ys-fly"; f.textContent = (n > 0 ? "+" : "") + n + " 🪙"; f.style.left = (r.left + r.width / 2 - 20) + "px"; f.style.top = (r.top) + "px"; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 950); }
  }
  function toast(t) { var o = document.querySelector(".ys-toast"); if (o) o.remove(); var d = document.createElement("div"); d.className = "ys-toast"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  function pay(n) { if (ST.coins < n) { toast("Chưa đủ xu. Ghé quầy làm thêm để kiếm xu nhé!"); return false; } addCoins(-n); return true; }
  function nCards() { return Object.keys(ST.cards).length; }

  function bar() {
    return '<div class="ys-bar">' +
      '<span class="ys-chip" title="Xu hội chợ">🪙 <b data-coins>' + ST.coins + '</b></span>' +
      '<span class="ys-chip" title="Thẻ sưu tầm">🎴 <b data-ncards>' + nCards() + '</b>/' + D.cards.length + '</span>' +
      '<span class="sp"></span>' +
      '<label class="ys-tog"><input type="checkbox" data-py ' + (ST.py ? "checked" : "") + '> Hiện pinyin</label>' +
      '<label class="ys-tog">Giọng <select data-rate><option value="0.7">chậm</option><option value="0.9">vừa</option><option value="1.15">nhanh</option></select></label>' +
      (view !== "hub" ? '<button class="ys-btn" data-home>← Về chợ đêm</button>' : "") +
      '</div>';
  }
  function wireBar() {
    var p = root.querySelector("[data-py]"); if (p) p.onchange = function () { ST.py = p.checked; save(); root.classList.toggle("ys-nopy", !ST.py); };
    var r = root.querySelector("[data-rate]"); if (r) { r.value = String(ST.rate); if (!r.value) r.value = "0.9"; r.onchange = function () { ST.rate = +r.value; save(); }; }
    var h = root.querySelector("[data-home]"); if (h) h.onclick = function () { go("hub"); };
    root.classList.toggle("ys-nopy", !ST.py);
  }
  function pyl(p) { return ST.py ? '<span class="ys-pyl">' + E(p) + "</span>" : ""; }

  /* ---------- quầy và trò chơi ---------- */
  var STALLS = [
    { id: "fish", hz: "撈字魚", py: "lāo zì yú", vi: "Vớt cá chữ", em: "🐟", c: "#1f9eb8", cost: 10 },
    { id: "balloon", hz: "聲調射氣球", py: "shēng diào shè qì qiú", vi: "Phi tiêu bóng bay thanh điệu", em: "🎈", c: "#e0466b", cost: 10 },
    { id: "ring", hz: "套字圈", py: "tào zì quān", vi: "Ném vòng trúng chữ", em: "⭕", c: "#2e9e5b", cost: 10 },
    { id: "nine", hz: "九宮格", py: "jiǔ gōng gé", vi: "Ném bóng chín ô", em: "⚾", c: "#2563c9", cost: 10 },
    { id: "claw", hz: "夾字機", py: "jiá zì jī", vi: "Máy gắp thú chữ", em: "🧸", c: "#e2558f", cost: 10 },
    { id: "poke", hz: "戳戳樂", py: "chuō chuō lè", vi: "Chọc hộp may mắn, nhận thẻ", em: "🎁", c: "#c0392b", cost: 5 }
  ];
  var JOBK = ["yansu", "congzhua", "baobing"];

  function hub() {
    var lights = '<div class="ys-lights" aria-hidden="true"><svg viewBox="0 0 400 30" preserveAspectRatio="none"><path d="M0 4 Q100 26 200 6 T400 4" stroke="#7d6a9e" stroke-width="1.2" fill="none"/>';
    var cols = ["#ffcf4a", "#ff6b6b", "#7dd3fc", "#a7f3d0", "#f9a8d4"];
    for (var i = 0; i < 20; i++) { var x = 10 + i * 20; var y = Math.abs(Math.sin(Math.PI * x / 200)) * 17 + 5; lights += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="3.2" fill="' + cols[i % 5] + '"/>'; }
    lights += "</svg></div>";
    var h = bar() + '<div class="ys-street">' + lights +
      '<div class="ys-title"><img src="linhvat-vit.webp" alt="" onerror="this.remove()"><div><div class="hz">幸福夜市</div><small>Xìngfú Yèshì, Hội chợ đêm XING.G</small></div></div>' +
      '<div class="ys-bubble">歡迎光臨！Chọn một gian để chơi. Mỗi lượt tốn ít xu, chơi giỏi được thưởng thêm. Hết xu thì ra quầy <b>làm thêm</b> nghe khách gọi món để kiếm xu.</div>' +
      '<div class="ys-sub">🎯 Gian trò chơi</div><div class="ys-grid">';
    STALLS.forEach(function (s) {
      var best = ST.best[s.id];
      h += '<button class="ys-stall" data-go="' + s.id + '" style="--c1:' + s.c + '"><div class="ys-awn"></div><span class="pr">' + s.cost + ' 🪙</span><div class="in"><span class="em">' + s.em + '</span><span class="sg">' + s.hz + '</span><span class="py">' + s.py + '</span><span class="vi">' + s.vi + (best ? ', kỷ lục ' + best : '') + '</span></div></button>';
    });
    h += '</div><div class="ys-sub">🍳 Làm thêm kiếm xu (luyện nghe gọi món)</div><div class="ys-grid">';
    JOBK.forEach(function (k, i) {
      var j = D.jobs[k];
      h += '<button class="ys-stall" data-go="job:' + k + '" style="--c1:' + ["#f08a24", "#16a085", "#7c5cd6"][i] + '"><div class="ys-awn"></div><span class="pr job">+ xu</span><div class="in"><span class="em">' + j.e + '</span><span class="sg">' + E(j.name) + '</span><span class="py">' + E(j.np) + '</span><span class="vi">' + E(j.vi) + '</span></div></button>';
    });
    h += '</div><div class="ys-sub">📖 Khác</div><div class="ys-grid">' +
      '<button class="ys-stall" data-go="book" style="--c1:#b8860b"><div class="ys-awn"></div><div class="in"><span class="em">🎴</span><span class="sg">夜市圖鑑</span><span class="py">yè shì tú jiàn</span><span class="vi">Sổ sưu tầm ' + nCards() + '/' + D.cards.length + ' thẻ Đài Loan</span></div></button>' +
      '</div></div>';
    root.innerHTML = h; wireBar();
    root.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { go(b.getAttribute("data-go")); }; });
    if (ST.day !== today()) { ST.day = today(); addCoins(20); toast("🧧 Lì xì hằng ngày: +20 xu!"); }
  }

  function go(v) {
    clearAll(); view = v;
    if (v === "hub") hub();
    else if (v === "book") book();
    else if (v.indexOf("job:") === 0) job(v.slice(4));
    else {
      var s = STALLS.filter(function (x) { return x.id === v; })[0];
      if (!s) return hub();
      intro(s);
    }
    var top = SEC.getBoundingClientRect().top; if (top < 0 || top > innerHeight * 0.6) SEC.scrollIntoView({ block: "start" });
  }

  var HOW = {
    fish: "Cá trong hồ mang chữ Hán. Nghe từ và xem nghĩa tiếng Việt, rồi chạm đúng con cá có chữ đó. Vớt nhầm thì vợt giấy bị rách, rách 3 vợt là hết lượt. Có 45 giây.",
    balloon: "Mỗi lượt có một chữ Hán và tiếng đọc. Bốn quả bóng ghi cùng một âm với 4 thanh điệu. Bắn trúng quả có thanh đúng. 10 lượt, càng nhanh càng nhiều điểm. Bật “chỉ nghe” để khó hơn: ẩn chữ, chỉ còn tiếng.",
    ring: "Kệ quà có 12 món. Nghe từ cần lấy, rồi canh vạch đỏ: chạm lần 1 để chốt hàng ngang, chạm lần 2 để chốt hàng dọc. Vòng rơi trúng đúng món là thắng. Có 8 vòng.",
    nine: "Ô vàng chạy vòng quanh 9 ô. Đọc pinyin chuẩn Đài Loan (hoặc nghe), bấm 投球 đúng lúc ô vàng nằm trên chữ cần tìm để hạ ô. Hạ đủ một hàng ngang, dọc hoặc chéo được thưởng. Có 12 quả bóng.",
    claw: "Đọc nghĩa tiếng Việt, tìm thú bông mang đúng chữ. Giữ ◀ ▶ để di chuyển móc, bấm 下爪 để thả. Móc càng chính giữa càng dễ gắp. Có 5 lần gắp.",
    poke: "Mỗi lượt 5 xu. Trả lời đúng một câu hỏi từ vựng để được chọc một ô. Trong ô có thẻ sưu tầm Đài Loan (thường, hiếm, huyền thoại) hoặc xu thưởng. Thẻ nằm trong 夜市圖鑑."
  };

  function intro(s) {
    root.innerHTML = bar() + '<div class="ys-stage"><div class="ys-head"><span style="font-size:34px">' + s.em + '</span><div><h3>' + s.hz + '</h3><div class="vi">' + s.py + ', ' + s.vi + '</div></div></div>' +
      '<div class="ys-howto">' + HOW[s.id] + '</div>' +
      (s.id === "balloon" || s.id === "nine" ? '<label class="ys-tog"><input type="checkbox" data-hard> Chế độ khó: chỉ nghe (thưởng x1.5)</label>' : "") +
      (s.id === "fish" || s.id === "ring" || s.id === "claw" ? '<label class="ys-tog"><input type="checkbox" data-hard> Chế độ khó: ẩn nghĩa tiếng Việt, chỉ nghe (thưởng x1.5)</label>' : "") +
      '<div class="ys-row" style="justify-content:flex-start"><button class="ys-btn pri big" data-start>' + (s.id === "poke" ? "Vào gian" : "Chơi (" + s.cost + " 🪙)") + '</button>' + (ST.best[s.id] ? '<span class="ys-chip">🏆 Kỷ lục ' + ST.best[s.id] + '</span>' : '') + '</div></div>';
    wireBar();
    root.querySelector("[data-start]").onclick = function () {
      var hd = root.querySelector("[data-hard]"); var hard = !!(hd && hd.checked);
      if (s.id === "poke") return poke();
      if (!pay(s.cost)) return;
      ({ fish: fish, balloon: balloon, ring: ring, nine: nine, claw: claw })[s.id](hard);
    };
  }

  /* kết thúc lượt: thưởng xu, kỷ lục, ôn từ */
  function finish(id, score, coins, learned, msg) {
    clearAll();
    var s = STALLS.filter(function (x) { return x.id === id; })[0];
    var rec = !ST.best[id] || score > ST.best[id];
    if (rec && score > 0) ST.best[id] = score;
    save(); if (coins) addCoins(coins);
    try { window.XACC && XACC.done && XACC.done("ys-" + id); } catch (e) {}
    var seen = {}, L = [];
    (learned || []).forEach(function (w) { if (w && !seen[w.h]) { seen[w.h] = 1; L.push(w); } });
    var m = document.createElement("div"); m.className = "ys-modal";
    m.innerHTML = '<div class="ys-box" role="dialog" aria-modal="true"><h3>' + (s ? s.em + " " + s.hz : "") + ': hết lượt</h3>' +
      '<div class="ys-big">' + score + ' điểm</div>' +
      '<div style="text-align:center">' + (msg || "") + ' Nhận <b>+' + coins + ' 🪙</b>' + (rec && score > 0 ? ', <b>Kỷ lục mới!</b>' : '') + '</div>' +
      (L.length ? '<b>Từ vừa gặp</b><div class="ys-learn">' + L.map(function (w, i) { return '<div><button data-sw="' + i + '" aria-label="nghe">🔊</button><span class="hz">' + E(w.h) + '</span><span>' + E(w.p) + '</span><span style="color:var(--muted)">' + E(w.v || "") + '</span></div>'; }).join("") + '</div>' : "") +
      '<div class="ys-row"><button class="ys-btn" data-x="hub">Về chợ đêm</button><button class="ys-btn pri" data-x="again">Chơi lại (' + (s ? s.cost : 0) + ' 🪙)</button></div></div>';
    document.body.appendChild(m);
    m.querySelectorAll("[data-sw]").forEach(function (b) { b.onclick = function () { say(L[+b.getAttribute("data-sw")].h); }; });
    function close() { m.remove(); }
    m.querySelector('[data-x="hub"]').onclick = function () { close(); go("hub"); };
    m.querySelector('[data-x="again"]').onclick = function () { close(); go(id); };
  }

  function stage(s, inner, hud) {
    root.innerHTML = bar() + '<div class="ys-stage"><div class="ys-head"><span style="font-size:28px">' + s.em + '</span><h3>' + s.hz + '</h3><span class="vi">' + s.vi + '</span></div><div class="ys-hud">' + hud + '</div>' + inner + '</div>';
    wireBar();
  }
  function S(id) { return STALLS.filter(function (x) { return x.id === id; })[0]; }
  function taskHtml(w, hard, mode) {
    // mode: "vi" (nghĩa), "py" (pinyin), "hz" (chữ)
    var main = mode === "py" ? '<span class="tg">' + E(w.p) + '</span>' : mode === "hz" ? '<span class="tg ys-hz">' + E(w.h) + '</span>' : '<span>Tìm: <b>' + E(w.v) + '</b></span>';
    if (hard) main = '<span>🎧 Nghe và tìm</span>';
    return '<button class="ys-say" data-say aria-label="Nghe lại">🔊</button>' + main + '<span class="sp"></span>';
  }

  /* ===== 1. 撈字魚 ===== */
  function fish(hard) {
    var s = S("fish"), pool = shuf(D.words.filter(function (w) { return w.h.length <= 3; })), score = 0, nets = 3, left = 45, target, learned = [], fishes = [];
    stage(s, '<div class="ys-task" data-task></div><div class="ys-pond" data-pond></div>',
      '<span>⏱ <b data-t>45</b>s</span><span>🐟 <b data-sc>0</b></span><span class="ys-nets" data-nets>🥅🥅🥅</span>');
    var pond = root.querySelector("[data-pond]"), task = root.querySelector("[data-task]");
    var W = pond.clientWidth, H = pond.clientHeight;
    function spawn(w) {
      var el = document.createElement("div"); el.className = "ys-fish";
      var hue = rnd(360);
      el.innerHTML = '<span class="f" style="filter:hue-rotate(' + hue + 'deg)">🐟</span><span>' + E(w.h) + pyl(w.p) + '</span>';
      pond.appendChild(el);
      var f = { el: el, w: w, x: rnd(Math.max(10, W - 120)), y: 20 + rnd(Math.max(10, H - 80)), vx: (Math.random() < .5 ? -1 : 1) * (0.5 + Math.random() * 1.1), vy: (Math.random() - .5) * 0.6 };
      el.onclick = function () { hit(f); };
      fishes.push(f); return f;
    }
    function setTarget() {
      var alive = fishes.filter(function (f) { return !f.dead; });
      target = pick(alive).w;
      task.innerHTML = taskHtml(target, hard, "vi");
      task.querySelector("[data-say]").onclick = function () { say(target.h); };
      say(target.h);
    }
    function refill() {
      while (fishes.filter(function (f) { return !f.dead; }).length < 7) { spawn(pool.length ? pool.pop() : pick(D.words)); }
    }
    function hit(f) {
      if (f.dead || left <= 0 || nets <= 0) return;
      if (f.w.h === target.h) {
        f.dead = true; f.el.classList.add("got"); score++; learned.push(f.w);
        root.querySelector("[data-sc]").textContent = score;
        setTimeout(function () { f.el.remove(); }, 500);
        refill(); setTarget();
      } else {
        nets--; f.el.classList.remove("no"); void f.el.offsetWidth; f.el.classList.add("no"); learned.push(f.w); learned.push(target);
        root.querySelector("[data-nets]").textContent = "🥅".repeat(nets) + "💔".repeat(3 - nets);
        toast("Đó là " + f.w.h + " (" + f.w.v + ")");
        if (nets <= 0) end();
      }
    }
    function end() { left = 0; finish("fish", score, Math.round(score * 4 * (hard ? 1.5 : 1)), learned, nets <= 0 ? "Rách hết vợt rồi." : "Hết giờ."); }
    for (var i = 0; i < 7; i++) spawn(pool.pop());
    setTarget();
    function tick() {
      W = pond.clientWidth; H = pond.clientHeight;
      fishes.forEach(function (f) {
        if (f.dead) return;
        f.x += f.vx; f.y += f.vy;
        var fw = f.el.offsetWidth, fh = f.el.offsetHeight;
        if (f.x < 4 || f.x > W - fw - 4) { f.vx *= -1; f.x = Math.max(4, Math.min(W - fw - 4, f.x)); }
        if (f.y < 6 || f.y > H - fh - 6) { f.vy *= -1; f.y = Math.max(6, Math.min(H - fh - 6, f.y)); }
        if (Math.random() < 0.004) f.vy = (Math.random() - .5) * 0.8;
        f.el.classList.toggle("l", f.vx > 0);
        f.el.style.transform = "translate(" + f.x.toFixed(1) + "px," + f.y.toFixed(1) + "px)";
      });
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    (function clock() { later(function () { if (left <= 0) return; left--; var t = root.querySelector("[data-t]"); if (t) t.textContent = left; if (left <= 0) end(); else clock(); }, 1000); })();
  }

  /* ===== 2. 聲調射氣球 ===== */
  var TM = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", "ü": "ǖǘǚǜ" };
  function toneOf(syl) { for (var k in TM) for (var t = 0; t < 4; t++) if (syl.indexOf(TM[k][t]) >= 0) return t + 1; return 0; }
  function baseOf(syl) { var s = syl; for (var k in TM) for (var t = 0; t < 4; t++) s = s.split(TM[k][t]).join(k); return s; }
  function withTone(base, t) {
    var v = null, idx = -1;
    if (base.indexOf("a") >= 0) v = "a"; else if (base.indexOf("e") >= 0) v = "e"; else if (base.indexOf("ou") >= 0) v = "o";
    if (v) idx = base.indexOf(v);
    else { for (var i = base.length - 1; i >= 0; i--) if ("aeiouü".indexOf(base[i]) >= 0) { v = base[i]; idx = i; break; } }
    if (!v) return base;
    return base.slice(0, idx) + TM[v][t - 1] + base.slice(idx + 1);
  }
  function chars() {
    var seen = {}, out = [];
    D.words.concat(D.cards).forEach(function (w) {
      var hs = Array.from(w.h), ps = w.p.split(" ");
      if (hs.length !== ps.length) return;
      hs.forEach(function (c, i) { var t = toneOf(ps[i]); if (!t || seen[c] || !/[一-鿿]/.test(c)) return; seen[c] = 1; out.push({ h: c, p: ps[i], t: t, b: baseOf(ps[i]), v: w.h.length > 1 ? "trong 「" + w.h + "」" : w.v }); });
    });
    return out;
  }
  function balloon(hard) {
    var s = S("balloon"), Q = shuf(chars()).slice(0, 10), qi = 0, score = 0, ok = 0, learned = [], t0, busy = false;
    var COL = ["#e0466b", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"];
    stage(s, '<div class="ys-task" data-task></div><div class="ys-wall" data-wall></div>', '<span>Lượt <b data-q>1</b>/10</span><span>⭐ <b data-sc>0</b></span>');
    var wall = root.querySelector("[data-wall]"), task = root.querySelector("[data-task]");
    function round() {
      if (qi >= Q.length) return finish("balloon", score, Math.round(score / 25 * (hard ? 1.5 : 1)), learned, "Bắn trúng " + ok + "/10.");
      busy = false;
      var q = Q[qi]; root.querySelector("[data-q]").textContent = qi + 1;
      task.innerHTML = '<button class="ys-say" data-say aria-label="Nghe lại">🔊</button>' + (hard ? '<span>🎧 Nghe và bắn đúng thanh điệu</span>' : '<span class="tg ys-hz">' + E(q.h) + '</span><span style="color:var(--muted)">' + E(q.v) + '</span>') + '<span class="sp"></span>';
      task.querySelector("[data-say]").onclick = function () { say(q.h, 0.75); };
      // 4 quả đúng âm khác thanh + vài quả trang trí
      var cells = [1, 2, 3, 4].map(function (t) { return { t: t, txt: withTone(q.b, t) }; });
      var others = shuf(chars().filter(function (c) { return c.b !== q.b; })).slice(0, 4).map(function (c) { return { t: -1, txt: c.p }; });
      var all = shuf(cells.concat(others));
      wall.innerHTML = all.map(function (c, i) { return '<button class="ys-bal" data-i="' + i + '"><span class="b" style="background:' + COL[i % COL.length] + '">' + E(c.txt) + '</span><span class="s"></span></button>'; }).join("") + '<span class="ys-dart" data-dart>🎯</span>';
      wall.querySelectorAll(".ys-bal").forEach(function (b) {
        b.onclick = function () {
          if (busy) return; busy = true;
          var c = all[+b.getAttribute("data-i")], dart = wall.querySelector("[data-dart]");
          var wr = wall.getBoundingClientRect(), br = b.getBoundingClientRect();
          dart.style.left = (br.left - wr.left + br.width / 2 - 15) + "px"; dart.style.bottom = (wr.bottom - br.bottom + br.height * 0.55) + "px";
          later(function () {
            learned.push({ h: q.h, p: q.p, v: q.v });
            if (c.t === q.t) {
              b.classList.add("pop"); ok++;
              var sec = (Date.now() - t0) / 1000; var pts = 100 + Math.max(0, Math.round(60 - sec * 10)); score += pts;
              root.querySelector("[data-sc]").textContent = score; toast("Trúng! " + q.h + " " + q.p + " +" + pts);
            } else {
              b.classList.add("bad");
              toast("Trượt rồi. " + q.h + " đọc là " + q.p + " (thanh " + q.t + ")");
            }
            say(q.h, 0.75);
            qi++; later(round, 1300);
          }, 260);
        };
      });
      t0 = Date.now(); say(q.h, 0.75);
    }
    round();
  }

  /* ===== 3. 套字圈 ===== */
  function ring(hard) {
    var s = S("ring"), items = shuf(D.words).slice(0, 12), rings = 8, score = 0, learned = [], phase = 0, ax = 0, ay = 0, dx = 1, dy = 1, target, ringing = false;
    stage(s, '<div class="ys-task" data-task></div><div class="ys-board" data-board>' + items.map(function (w, i) { return '<div class="ys-cell" data-i="' + i + '"><span class="em">' + w.e + '</span><span class="hz">' + E(w.h) + pyl(w.p) + '</span></div>'; }).join("") + '<div class="ys-aimx" data-ax></div><div class="ys-aimy" data-ay hidden></div></div>' +
      '<div class="ys-row" style="justify-content:center"><button class="ys-btn pri big" data-throw>Chốt ngang</button></div>',
      '<span>⭕ <b data-r>8</b> vòng</span><span>🎁 <b data-sc>0</b></span>');
    var board = root.querySelector("[data-board]"), task = root.querySelector("[data-task]"), axe = root.querySelector("[data-ax]"), aye = root.querySelector("[data-ay]"), btn = root.querySelector("[data-throw]");
    var won = {};
    function newTarget() {
      var rest = items.filter(function (w, i) { return !won[i]; });
      if (!rest.length || rings <= 0) return end();
      target = pick(rest);
      task.innerHTML = taskHtml(target, hard, "vi");
      task.querySelector("[data-say]").onclick = function () { say(target.h); };
      say(target.h);
    }
    function end() { finish("ring", score, Math.round(score * 6 * (hard ? 1.5 : 1)), learned, "Lấy đúng " + score + " món."); }
    var sp = 0.9;
    function tick() {
      var W = board.clientWidth, H = board.clientHeight;
      if (phase === 0) { ax += dx * sp * W / 100; if (ax > W - 4 || ax < 0) { dx *= -1; ax = Math.max(0, Math.min(W - 4, ax)); } axe.style.left = ax + "px"; }
      if (phase === 1) { ay += dy * sp * H / 100; if (ay > H - 4 || ay < 0) { dy *= -1; ay = Math.max(0, Math.min(H - 4, ay)); } aye.style.top = ay + "px"; }
      raf = requestAnimationFrame(tick);
    }
    function act() {
      if (ringing) return;
      if (phase === 0) { phase = 1; ay = 0; aye.hidden = false; btn.textContent = "Chốt dọc và ném"; return; }
      phase = 2; ringing = true; btn.disabled = true;
      var r = document.createElement("div"); r.className = "ys-ring"; r.style.left = (board.clientWidth / 2) + "px"; r.style.top = (board.clientHeight + 30) + "px"; r.style.transform = "scale(1.8)";
      board.appendChild(r);
      // độ lệch ngẫu nhiên nhỏ
      var tx = ax + 2 + (Math.random() - .5) * 14, ty = ay + 2 + (Math.random() - .5) * 14;
      requestAnimationFrame(function () { requestAnimationFrame(function () { r.style.left = tx + "px"; r.style.top = ty + "px"; r.style.transform = "scale(1)"; }); });
      rings--; root.querySelector("[data-r]").textContent = rings;
      later(function () {
        var br = board.getBoundingClientRect(), got = -1;
        board.querySelectorAll(".ys-cell").forEach(function (c) {
          var cr = c.getBoundingClientRect(), cx = cr.left - br.left + cr.width / 2, cy = cr.top - br.top + cr.height / 2;
          if (Math.hypot(tx - cx, ty - cy) < cr.width * 0.36) got = +c.getAttribute("data-i");
        });
        if (got >= 0 && !won[got]) {
          var w = items[got], cell = board.querySelector('[data-i="' + got + '"]');
          learned.push(w);
          if (w.h === target.h) { won[got] = 1; cell.classList.add("won"); score++; root.querySelector("[data-sc]").textContent = score; toast("套中了！" + w.h + ", " + w.v); say(w.h); }
          else { toast("Vòng trúng " + w.h + " (" + w.v + "), không phải món cần lấy"); learned.push(target); }
        } else toast("Trượt ra ngoài rồi!");
        later(function () { r.remove(); phase = 0; ax = 0; aye.hidden = true; btn.textContent = "Chốt ngang"; btn.disabled = false; ringing = false; if (got >= 0 && won[got]) newTarget(); else if (rings <= 0) end(); }, 700);
      }, 520);
    }
    btn.onclick = act;
    board.onclick = act;
    newTarget(); raf = requestAnimationFrame(tick);
  }

  /* ===== 4. 九宮格 ===== */
  function nine(hard) {
    var s = S("nine"), ws = shuf(D.words.filter(function (w) { return w.h.length <= 3; })).slice(0, 9), balls = 12, down = {}, hot = 0, score = 0, learned = [], target, busy = false;
    var ORD = [0, 1, 2, 5, 8, 7, 6, 3, 4];
    stage(s, '<div class="ys-task" data-task></div><div class="ys-nine" data-nine>' + ws.map(function (w, i) { return '<div class="ys-pan" data-i="' + i + '"><span class="n">' + (i + 1) + '</span>' + E(w.h) + '</div>'; }).join("") + '</div>' +
      '<div class="ys-row" style="justify-content:center"><button class="ys-btn pri big" data-throw>⚾ 投球</button></div>',
      '<span>⚾ <b data-b>12</b> bóng</span><span>⭐ <b data-sc>0</b></span><span>🎯 <b data-l>0</b> hàng</span>');
    var task = root.querySelector("[data-task]"), btn = root.querySelector("[data-throw]");
    var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    function lines() { return LINES.filter(function (l) { return l.every(function (i) { return down[i]; }); }).length; }
    function newTarget() {
      var rest = ws.filter(function (w, i) { return !down[i]; });
      if (!rest.length || balls <= 0) return end();
      target = pick(rest);
      task.innerHTML = '<button class="ys-say" data-say aria-label="Nghe lại">🔊</button>' + (hard ? '<span>🎧 Nghe và ném trúng chữ</span>' : '<span>Tìm chữ đọc là <span class="tg">' + E(target.p) + '</span></span>') + '<span class="sp"></span>';
      task.querySelector("[data-say]").onclick = function () { say(target.h); };
      if (hard) say(target.h);
    }
    function end() { var L = lines(); finish("nine", score + L * 50, Math.round((Object.keys(down).length * 3 + L * 8) * (hard ? 1.5 : 1)), learned, "Hạ " + Object.keys(down).length + "/9 ô, " + L + " hàng."); }
    var k = 0, speed = 520;
    function step() {
      var alive = ORD.filter(function (i) { return !down[i]; });
      if (!alive.length) return;
      k = (k + 1) % ORD.length; while (down[ORD[k]]) k = (k + 1) % ORD.length;
      hot = ORD[k];
      root.querySelectorAll(".ys-pan").forEach(function (p) { p.classList.toggle("hot", +p.getAttribute("data-i") === hot); });
      later(step, busy ? 600 : speed);
    }
    btn.onclick = function () {
      if (busy || balls <= 0) return; busy = true;
      balls--; root.querySelector("[data-b]").textContent = balls;
      var i = hot, p = root.querySelector('.ys-pan[data-i="' + i + '"]'), w = ws[i];
      learned.push(w);
      if (w.h === target.h) {
        down[i] = 1; p.classList.add("down"); score += 100; say(w.h);
        var L = lines(); root.querySelector("[data-l]").textContent = L;
        toast("Hạ ô " + (i + 1) + ": " + w.h + " " + w.p + (L ? ", " + L + " hàng" : ""));
        speed = Math.max(300, speed - 25);
        later(function () { busy = false; newTarget(); }, 650);
      } else {
        p.classList.remove("miss"); void p.offsetWidth; p.classList.add("miss"); learned.push(target);
        toast("Trúng ô " + w.h + " (" + w.p + "), không phải chữ cần tìm");
        later(function () { busy = false; if (balls <= 0) end(); }, 650);
      }
    };
    newTarget(); later(step, speed);
  }

  /* ===== 5. 夾字機 ===== */
  function claw(hard) {
    var s = S("claw"), plush = shuf(D.words.filter(function (w) { return w.c === "ani" || w.c === "obj"; })).slice(0, 6), tries = 5, score = 0, learned = [], x = 50, target, busy = false, mv = 0;
    stage(s, '<div class="ys-task" data-task></div><div class="ys-claw" data-box><div class="ys-rail"></div><div class="ys-hook" data-hook style="left:50%"><div class="w"></div><div class="h">🦾</div></div>' +
      plush.map(function (w, i) { return '<div class="ys-plush" data-i="' + i + '" style="left:' + (10 + i * 16) + '%"><div class="em">' + w.e + '</div><div class="hz">' + E(w.h) + '</div></div>'; }).join("") + '</div>' +
      '<div class="ys-ctl"><button class="ys-btn" data-l aria-label="Trái">◀</button><button class="ys-btn pri" data-drop>下爪</button><button class="ys-btn" data-r aria-label="Phải">▶</button></div>',
      '<span>🦾 <b data-t>5</b> lần</span><span>🧸 <b data-sc>0</b></span>');
    var box = root.querySelector("[data-box]"), hook = root.querySelector("[data-hook]"), task = root.querySelector("[data-task]");
    var got = {};
    function newTarget() {
      var rest = plush.filter(function (w, i) { return !got[i]; });
      if (!rest.length || tries <= 0) return end();
      target = pick(rest);
      task.innerHTML = taskHtml(target, hard, "vi");
      task.querySelector("[data-say]").onclick = function () { say(target.h); };
      if (hard) say(target.h);
    }
    function end() { finish("claw", score, Math.round(score * 8 * (hard ? 1.5 : 1)), learned, "Gắp được " + score + " thú bông."); }
    function tick() { if (mv && !busy) { x = Math.max(6, Math.min(94, x + mv * 0.6)); hook.style.left = x + "%"; } raf = requestAnimationFrame(tick); }
    function hold(b, d) {
      var on = function (e) { e.preventDefault(); mv = d; }, off = function () { mv = 0; };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
    }
    hold(root.querySelector("[data-l]"), -1); hold(root.querySelector("[data-r]"), 1);
    function key(e) { if (view !== "claw" || !document.body.contains(box)) return document.removeEventListener("keydown", key); if (e.key === "ArrowLeft") { x = Math.max(6, x - 2); hook.style.left = x + "%"; e.preventDefault(); } if (e.key === "ArrowRight") { x = Math.min(94, x + 2); hook.style.left = x + "%"; e.preventDefault(); } if (e.key === " " || e.key === "ArrowDown") { e.preventDefault(); drop(); } }
    document.addEventListener("keydown", key);
    function drop() {
      if (busy || tries <= 0) return; busy = true; tries--; root.querySelector("[data-t]").textContent = tries;
      var H = box.clientHeight; var w = hook.querySelector(".w");
      w.style.height = (H - 110) + "px";
      later(function () {
        // tìm thú gần nhất
        var best = -1, bd = 99;
        plush.forEach(function (p, i) { if (got[i]) return; var px = 10 + i * 16 + 3; var d = Math.abs(px - x); if (d < bd) { bd = d; best = i; } });
        var chance = bd < 3 ? 0.95 : bd < 6 ? 0.6 : bd < 8 ? 0.25 : 0;
        var grab = best >= 0 && Math.random() < chance;
        var el = grab ? box.querySelector('.ys-plush[data-i="' + best + '"]') : null;
        if (el) { el.style.bottom = "62%"; el.style.left = x + "%"; }
        w.style.height = "30px";
        later(function () {
          if (grab) {
            var pw = plush[best]; learned.push(pw);
            if (pw.h === target.h) { got[best] = 1; score++; root.querySelector("[data-sc]").textContent = score; el.style.opacity = "0"; toast("夾到了！" + pw.h + " " + pw.p + ", " + pw.v); say(pw.h); later(function () { busy = false; newTarget(); }, 700); return; }
            toast("Gắp nhầm " + pw.h + " (" + pw.v + "), rơi lại rồi"); learned.push(target);
            el.style.bottom = "8px"; el.style.left = (10 + best * 16) + "%";
          } else toast(bd < 8 ? "Tuột tay mất rồi!" : "Gắp trúng chỗ trống.");
          later(function () { busy = false; if (tries <= 0) end(); }, 600);
        }, 750);
      }, 800);
    }
    root.querySelector("[data-drop]").onclick = drop;
    newTarget(); raf = requestAnimationFrame(tick);
  }

  /* ===== 6. 戳戳樂 ===== */
  var POKE_N = 30;
  function poke() {
    var s = S("poke");
    if (!ST.board || ST.board.length !== POKE_N) { ST.board = new Array(POKE_N).fill(0); save(); }
    stage(s, '<div class="ys-howto">Mỗi lượt <b>5 🪙</b>. Trả lời đúng để chọc một ô. Còn <b data-left></b> ô.</div><div class="ys-quiz" data-quiz hidden></div><div class="ys-poke" data-poke></div>' +
      '<div class="ys-row" style="justify-content:center"><button class="ys-btn pri big" data-ask>Mua lượt chọc (5 🪙)</button></div>', '<span>🎴 <b>' + nCards() + '</b>/' + D.cards.length + ' thẻ</span>');
    var pk = root.querySelector("[data-poke]"), quiz = root.querySelector("[data-quiz]"), ask = root.querySelector("[data-ask]"), canPoke = false;
    function draw() {
      var left = ST.board.filter(function (x) { return !x; }).length;
      root.querySelector("[data-left]").textContent = left;
      if (!left) { ST.board = new Array(POKE_N).fill(0); save(); return draw(); }
      pk.innerHTML = ST.board.map(function (v, i) { return '<button class="ys-hole' + (v && v.r ? " r" + v.r : "") + '" data-i="' + i + '" ' + (v ? "disabled" : "") + ' aria-label="ô ' + (i + 1) + '">' + (v ? (v.e || "🪙") : "") + '</button>'; }).join("");
      pk.querySelectorAll(".ys-hole:not([disabled])").forEach(function (b) { b.onclick = function () { open(+b.getAttribute("data-i"), b); }; });
    }
    function open(i, b) {
      if (!canPoke) { toast("Mua lượt và trả lời đúng trước đã nhé!"); return; }
      canPoke = false; ask.disabled = false;
      var r = Math.random();
      if (r < 0.22) { var c = 3 + rnd(10); ST.board[i] = { e: "🪙" }; save(); draw(); addCoins(c, b); toast("Trúng " + c + " xu!"); return; }
      var rr = Math.random(), want = rr < 0.06 ? 3 : rr < 0.32 ? 2 : 1;
      var pool = D.cards.filter(function (c) { return c.r === want; });
      var card = pick(pool);
      ST.cards[card.h] = (ST.cards[card.h] || 0) + 1; ST.board[i] = { e: card.e, r: card.r }; save(); draw();
      var nc = root.querySelector("[data-ncards]"); if (nc) nc.textContent = nCards();
      showCard(card, ST.cards[card.h] === 1);
    }
    ask.onclick = function () {
      if (!pay(5)) return; ask.disabled = true;
      var ws = shuf(D.words).slice(0, 4), w = ws[0], mode = rnd(2);
      quiz.hidden = false;
      quiz.innerHTML = '<div class="ys-task"><button class="ys-say" data-say>🔊</button>' + (mode ? '<span>Chữ nào nghĩa là <b>' + E(w.v) + '</b>?</span>' : '<span>Nghe và chọn chữ đúng</span>') + '</div><div class="ys-opts">' +
        shuf(ws).map(function (o) { return '<button class="ys-opt" data-h="' + E(o.h) + '"><span class="hz">' + E(o.h) + '</span>' + (ST.py ? '<small>' + E(o.p) + '</small>' : '') + '</button>'; }).join("") + '</div>';
      quiz.querySelector("[data-say]").onclick = function () { say(w.h); };
      say(w.h);
      quiz.querySelectorAll(".ys-opt").forEach(function (b) {
        b.onclick = function () {
          var okk = b.getAttribute("data-h") === w.h;
          quiz.querySelectorAll(".ys-opt").forEach(function (x) { x.disabled = true; if (x.getAttribute("data-h") === w.h) x.classList.add("ok"); });
          if (!okk) b.classList.add("no");
          later(function () {
            quiz.hidden = true;
            if (okk) { canPoke = true; toast("Đúng rồi! " + w.h + ", " + w.v + ". Chọc một ô đi!"); }
            else { ask.disabled = false; toast("Chưa đúng: " + w.h + " là " + w.v + ". Thử lượt khác nhé."); }
          }, 1100);
        };
      });
    };
    draw();
  }
  function showCard(c, isNew) {
    var RN = { 1: "普通 thường", 2: "稀有 hiếm", 3: "傳說 huyền thoại" };
    var m = document.createElement("div"); m.className = "ys-modal";
    m.innerHTML = '<div class="ys-box" role="dialog" aria-modal="true" style="text-align:center">' + (isNew ? '<b style="color:var(--brand)">✨ Thẻ mới!</b>' : '<span style="color:var(--muted)">Thẻ trùng (đã có ' + (ST.cards[c.h] || 1) + ' tấm)</span>') +
      '<div style="font-size:64px">' + c.e + '</div><span class="ys-rar r' + c.r + '">' + RN[c.r] + '</span>' +
      '<div class="ys-hz" style="font-size:34px;font-weight:900">' + E(c.h) + '</div><div>' + E(c.p) + ', ' + E(c.v) + '</div>' +
      '<div style="background:var(--jade-soft);border-radius:12px;padding:10px;text-align:left"><div class="ys-hz" style="font-size:18px">' + E(c.s) + '</div><div style="font-size:13px;color:var(--muted)">' + E(c.sp) + '</div><div style="font-size:14px">' + E(c.sv) + '</div></div>' +
      '<div class="ys-row" style="justify-content:center"><button class="ys-btn" data-a>🔊 Nghe câu</button><button class="ys-btn pri" data-c>Đóng</button></div></div>';
    document.body.appendChild(m);
    say(c.h);
    m.querySelector("[data-a]").onclick = function () { say(c.s); };
    m.querySelector("[data-c]").onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
  }

  /* ===== sổ sưu tầm ===== */
  function book() {
    var n = nCards();
    root.innerHTML = bar() + '<div class="ys-stage"><div class="ys-head"><span style="font-size:30px">🎴</span><h3>夜市圖鑑</h3><span class="vi">Sổ sưu tầm, ' + n + '/' + D.cards.length + ' thẻ</span></div>' +
      '<div class="ys-howto">Thẻ có ở gian <b>戳戳樂</b>. Bấm vào thẻ đã mở để nghe và xem câu ví dụ. Thẻ <span class="ys-rar r2">稀有</span> và <span class="ys-rar r3">傳說</span> khó gặp hơn.</div>' +
      '<div class="ys-cards">' + D.cards.map(function (c, i) {
        var has = ST.cards[c.h];
        return '<button class="ys-card r' + c.r + (has ? "" : " lock") + '" data-i="' + i + '" ' + (has ? "" : "disabled") + '><span class="em">' + (has ? c.e : "❔") + '</span><span class="hz">' + (has ? E(c.h) : "？？") + '</span><span class="py">' + (has ? E(c.p) : "&nbsp;") + '</span>' + (has > 1 ? '<span class="n">x' + has + '</span>' : '') + '</button>';
      }).join("") + '</div><div class="ys-row" style="justify-content:flex-start"><button class="ys-btn pri" data-gp>🎁 Đến gian 戳戳樂</button></div></div>';
    wireBar();
    root.querySelectorAll(".ys-card:not(.lock)").forEach(function (b) { b.onclick = function () { showCard(D.cards[+b.getAttribute("data-i")], false); }; });
    root.querySelector("[data-gp]").onclick = function () { go("poke"); };
  }

  /* ===== quầy làm thêm ===== */
  var FACES = ["🧑", "👩", "👨", "👵", "👴", "🧒", "👧", "👦", "👩‍🦱", "🧑‍🦰", "👨‍🦳", "👩‍🎓"];
  var CALL = ["老闆，", "老闆娘，", "你好，", "不好意思，", "哈囉，"];
  function joinZh(a) { if (a.length === 1) return a[0]; if (a.length === 2) return a[0] + "跟" + a[1]; return a.slice(0, -1).join("、") + "跟" + a[a.length - 1]; }
  function makeOrder(k) {
    var j = D.jobs[k], o = { items: [], opts: [] }, its;
    if (k === "yansu") {
      its = shuf(j.items).slice(0, 1 + rnd(3)); o.items = its.map(function (x) { return x.h; });
      var la = pick(j.opts[0].c), jc = pick(j.opts[1].c); o.opts = [la.h, jc.h];
      o.text = pick(CALL) + pick(["我要", "給我", "我想要"]) + joinZh(its.map(function (x) { return x.h; })) + "，" + la.h + "，" + jc.h + "，謝謝！";
    } else if (k === "congzhua") {
      its = shuf(j.items).slice(0, 1 + rnd(2)); o.items = its.map(function (x) { return x.h; });
      var jj = pick(j.opts[0].c), fs = pick(j.opts[1].c); o.opts = [jj.h, fs.h];
      o.text = pick(CALL) + fs.h + "蔥抓餅，" + its.map(function (x) { return x.h; }).join("、") + "，" + (jj.h === "不要醬" ? "不要醬" : "要" + jj.h) + "，謝謝！";
    } else {
      its = shuf(j.items).slice(0, 2 + rnd(2)); o.items = its.map(function (x) { return x.h; });
      var ice = pick(j.opts[0].c), sauce = pick(j.opts[1].c); o.opts = [ice.h, sauce.h];
      o.text = pick(CALL) + "一碗" + ice.h + "，我要" + joinZh(its.map(function (x) { return x.h; })) + "，" + (sauce.h === "什麼都不加" ? "其他什麼都不加" : sauce.h) + "，謝謝！";
    }
    return o;
  }
  function pyOf(k, text) {
    // pinyin gợi ý: ghép từ các mục đã có pinyin
    var j = D.jobs[k], dict = {};
    j.items.forEach(function (x) { dict[x.h] = x.p; }); j.opts.forEach(function (g) { g.c.forEach(function (x) { dict[x.h] = x.p; }); });
    var EX = { "老闆娘": "lǎo bǎn niáng", "老闆": "lǎo bǎn", "你好": "nǐ hǎo", "不好意思": "bù hǎo yì si", "哈囉": "hā luo", "我想要": "wǒ xiǎng yào", "我要": "wǒ yào", "給我": "gěi wǒ", "謝謝": "xiè xie", "跟": "gēn", "蔥抓餅": "cōng zhuā bǐng", "一碗": "yì wǎn", "其他": "qí tā", "什麼都不加": "shén me dōu bù jiā", "要": "yào", "不要醬": "bú yào jiàng" };
    for (var a in EX) dict[a] = EX[a];
    var keys = Object.keys(dict).sort(function (a, b) { return b.length - a.length; }), out = [], i = 0;
    while (i < text.length) {
      var hit = null; for (var n = 0; n < keys.length; n++) if (text.substr(i, keys[n].length) === keys[n]) { hit = keys[n]; break; }
      if (hit) { out.push(dict[hit]); i += hit.length; }
      else { var ch = text[i]; out.push(ch === "，" ? "," : ch === "、" ? "," : ch === "！" ? "!" : ch); i++; }
    }
    return out.join(" ").replace(/ ([,!])/g, "$1");
  }
  function job(k) {
    var j = D.jobs[k]; if (!j) return hub();
    view = "job:" + k;
    var n = 0, total = 5, earned = 0, okc = 0, listen = false, order, tLeft, TMAX = 35, learned = [], sel;
    root.innerHTML = bar() + '<div class="ys-stage"><div class="ys-head"><span style="font-size:30px">' + j.e + '</span><div><h3>' + E(j.name) + '</h3><div class="vi">' + E(j.np) + ', ' + E(j.vi) + '</div></div></div>' +
      '<div class="ys-howto">Khách gọi món bằng tiếng Trung. Nghe rồi chọn đúng món và yêu cầu, bấm <b>出餐</b> để giao. Một ca có 5 khách, đúng đơn được <b>8 xu</b> cộng tiền boa nếu nhanh. Bật <b>chỉ nghe</b> (ẩn chữ) để được thưởng x1.5.</div>' +
      '<label class="ys-tog"><input type="checkbox" data-listen> Chỉ nghe, ẩn lời khách (thưởng x1.5)</label>' +
      '<div class="ys-row" style="justify-content:flex-start"><button class="ys-btn pri big" data-open>Mở quầy, bắt đầu ca</button></div></div>';
    wireBar();
    root.querySelector("[data-open]").onclick = function () { listen = root.querySelector("[data-listen]").checked; shift(); };
    function shift() {
      root.querySelector(".ys-stage").innerHTML = '<div class="ys-head"><span style="font-size:28px">' + j.e + '</span><h3>' + E(j.name) + '</h3><span class="vi">Khách <b data-n>1</b>/5, 🪙 <b data-e>0</b></span></div>' +
        '<div class="ys-counter"><div class="ys-cust" data-face>🧑<small>客人</small></div><div style="display:grid;gap:6px"><div class="ys-order' + (listen ? " hide" : "") + '" data-ord></div><div class="ys-time"><i data-tb></i></div>' +
        '<div class="ys-row" style="justify-content:flex-start"><button class="ys-btn" data-re>🔊 Nghe lại</button>' + (listen ? '<button class="ys-btn" data-peek>👀 Xem chữ (mất thưởng x1.5)</button>' : '') + '</div></div></div>' +
        '<div class="ys-grp"><h4>Món / thêm</h4><div class="ys-ch" data-items>' + j.items.map(function (x) { return '<button class="ys-pill" aria-pressed="false" data-it="' + E(x.h) + '"><span class="hz">' + E(x.h) + '</span>' + (ST.py ? '<small>' + E(x.p) + '</small>' : '') + '<small>' + E(x.v) + '</small></button>'; }).join("") + '</div></div>' +
        j.opts.map(function (g, gi) { return '<div class="ys-grp"><h4>' + E(g.t) + '</h4><div class="ys-ch" data-g="' + gi + '">' + g.c.map(function (x) { return '<button class="ys-pill" aria-pressed="false" data-op="' + E(x.h) + '"><span class="hz">' + E(x.h) + '</span>' + (ST.py ? '<small>' + E(x.p) + '</small>' : '') + '<small>' + E(x.v) + '</small></button>'; }).join("") + '</div></div>'; }).join("") +
        '<div class="ys-row"><button class="ys-btn pri big" data-serve>🍽 出餐 Giao món</button></div>';
      var stg = root.querySelector(".ys-stage");
      stg.querySelectorAll("[data-it]").forEach(function (b) { b.onclick = function () { if (stg.dataset.lock) return; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); }; });
      stg.querySelectorAll("[data-g]").forEach(function (g) { g.querySelectorAll("[data-op]").forEach(function (b) { b.onclick = function () { if (stg.dataset.lock) return; g.querySelectorAll("[data-op]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); }; }); });
      stg.querySelector("[data-re]").onclick = function () { if (order) say(order.text); };
      var pk = stg.querySelector("[data-peek]"); if (pk) pk.onclick = function () { listen = false; stg.querySelector("[data-ord]").classList.remove("hide"); pk.remove(); };
      stg.querySelector("[data-serve]").onclick = serve;
      next();
    }
    function next() {
      var stg = root.querySelector(".ys-stage"); delete stg.dataset.lock;
      if (n >= total) return endShift();
      n++; stg.querySelector("[data-n]").textContent = n;
      order = makeOrder(k);
      stg.querySelectorAll(".ys-pill").forEach(function (b) { b.setAttribute("aria-pressed", "false"); b.classList.remove("ok", "no", "miss"); });
      stg.querySelector("[data-face]").innerHTML = pick(FACES) + "<small>客人 " + n + "</small>";
      var od = stg.querySelector("[data-ord]"); od.innerHTML = E(order.text) + (ST.py ? '<span class="opy">' + E(pyOf(k, order.text)) + '</span>' : "");
      if (listen) od.classList.add("hide");
      tLeft = TMAX; bar2();
      later(function () { say(order.text); }, 350);
      (function clock() { later(function () { if (stg.dataset.lock) return; tLeft--; bar2(); if (tLeft <= 0) serve(); else clock(); }, 1000); })();
    }
    function bar2() { var tb = root.querySelector("[data-tb]"); if (tb) tb.style.transform = "scaleX(" + Math.max(0, tLeft / TMAX) + ")"; }
    function serve() {
      var stg = root.querySelector(".ys-stage"); if (stg.dataset.lock) return; stg.dataset.lock = "1";
      var pickedI = [].map.call(stg.querySelectorAll('[data-it][aria-pressed="true"]'), function (b) { return b.getAttribute("data-it"); });
      var pickedO = j.opts.map(function (g, gi) { var b = stg.querySelector('[data-g="' + gi + '"] [aria-pressed="true"]'); return b ? b.getAttribute("data-op") : null; });
      var good = pickedI.length === order.items.length && order.items.every(function (h) { return pickedI.indexOf(h) >= 0; }) && order.opts.every(function (h, i) { return pickedO[i] === h; });
      stg.querySelectorAll("[data-it]").forEach(function (b) { var h = b.getAttribute("data-it"), want = order.items.indexOf(h) >= 0, on = b.getAttribute("aria-pressed") === "true"; if (want && on) b.classList.add("ok"); else if (on) b.classList.add("no"); else if (want) b.classList.add("miss"); });
      j.opts.forEach(function (g, gi) { stg.querySelectorAll('[data-g="' + gi + '"] [data-op]').forEach(function (b) { var h = b.getAttribute("data-op"), on = b.getAttribute("aria-pressed") === "true"; if (h === order.opts[gi]) b.classList.add(on ? "ok" : "miss"); else if (on) b.classList.add("no"); }); });
      stg.querySelector("[data-ord]").classList.remove("hide");
      order.items.concat(order.opts).forEach(function (h) { var x = j.items.filter(function (i) { return i.h === h; })[0]; if (!x) j.opts.forEach(function (g) { g.c.forEach(function (c) { if (c.h === h) x = c; }); }); if (x) learned.push(x); });
      if (good) { okc++; var tip = Math.round(5 * tLeft / TMAX), c = Math.round((8 + tip) * (listen ? 1.5 : 1)); earned += c; addCoins(c, stg.querySelector("[data-serve]")); toast(pick(["好吃！謝謝老闆！", "太棒了，謝謝！", "就是這個！"]) + " +" + c + " xu"); }
      else toast(tLeft <= 0 ? "Khách chờ lâu quá nên đi mất rồi…" : "Sai đơn rồi. Xem ô viền xanh nét đứt là món bị thiếu.");
      ST.served = (ST.served || 0) + 1; save();
      stg.querySelector("[data-e]").textContent = earned;
      later(next, good ? 1600 : 3200);
    }
    function endShift() {
      clearAll(); try { window.XACC && XACC.done && XACC.done("ys-job-" + k); } catch (e) {}
      var seen = {}, L = learned.filter(function (w) { if (seen[w.h]) return false; seen[w.h] = 1; return true; });
      var m = document.createElement("div"); m.className = "ys-modal";
      m.innerHTML = '<div class="ys-box"><h3>' + j.e + ' Hết ca</h3><div class="ys-big">' + okc + '/5 đơn đúng</div><div style="text-align:center">Kiếm được <b>' + earned + ' 🪙</b></div>' +
        '<b>Từ trong ca</b><div class="ys-learn">' + L.map(function (w, i) { return '<div><button data-sw="' + i + '">🔊</button><span class="hz">' + E(w.h) + '</span><span>' + E(w.p) + '</span><span style="color:var(--muted)">' + E(w.v) + '</span></div>'; }).join("") + '</div>' +
        '<div class="ys-row"><button class="ys-btn" data-x>Về chợ đêm</button><button class="ys-btn pri" data-y>Làm ca nữa</button></div></div>';
      document.body.appendChild(m);
      m.querySelectorAll("[data-sw]").forEach(function (b) { b.onclick = function () { say(L[+b.getAttribute("data-sw")].h); }; });
      m.querySelector("[data-x]").onclick = function () { m.remove(); go("hub"); };
      m.querySelector("[data-y]").onclick = function () { m.remove(); go("job:" + k); };
    }
  }

  /* ---------- khởi động: tải dữ liệu khi người dùng tới mục ---------- */
  function boot() {
    if (D) return;
    css();
    root.innerHTML = '<p style="color:var(--muted)">Đang thắp đèn chợ đêm…</p>';
    var s = document.createElement("script"); s.src = "yeshi-data.js?v=20261207";
    s.onload = function () { D = window.YESHI; hub(); };
    s.onerror = function () { root.innerHTML = '<p>Không tải được dữ liệu trò chơi. Tải lại trang thử nhé.</p>'; };
    document.head.appendChild(s);
  }
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }); io.observe(SEC); } else boot();
  addEventListener("hashchange", function () { if (location.hash !== "#yeshi") { clearAll(); document.querySelectorAll(".ys-modal").forEach(function (m) { m.remove(); }); if (D && view !== "hub") { view = "hub"; hub(); } } });
})();
